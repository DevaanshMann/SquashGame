import { PositionCode, POSITIONS, SIX_POINT, TEN_POINT, COVERAGE_POSITIONS } from '../data/positions';
import { ShotOption, POSITION_SHOTS, DIFFICULTY_SHOT_COUNT, ShotType } from '../data/shots';

export interface DrillConfig {
  drillType: 'movement' | 'shot' | 'match' | 'custom';
  courtSystem: '6' | '10';
  coverage: string;
  pattern: 'random' | 'structured' | 'weighted';
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'elite' | 'pro';
  selectedShots: ShotType[];
  duration: number;       // minutes
  repsPerRound: number;
  restDuration: number;   // seconds
  voiceSpeed: 'slow' | 'natural' | 'explosive';
}

export interface DrillCall {
  position: PositionCode;
  shot: ShotOption | null;
  voiceText: string;
  displayText: string;
}

export interface TimingConfig {
  callInterval: number;     // ms between calls
  restAfterReps: number;    // ms rest
}

const TIMING: Record<string, number> = {
  slow:      3000,
  natural:   2000,
  explosive: 1200,
};

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getAvailablePositions(config: DrillConfig): PositionCode[] {
  const base = config.courtSystem === '6' ? SIX_POINT : TEN_POINT;
  const coverage = COVERAGE_POSITIONS[config.coverage] || base;
  return base.filter(p => coverage.includes(p));
}

function getAvailableShots(position: PositionCode, config: DrillConfig): ShotOption[] {
  const allShots = POSITION_SHOTS[position] || [];
  const maxShots = DIFFICULTY_SHOT_COUNT[config.difficulty] || 2;

  let filtered = allShots;

  if (config.selectedShots.length > 0) {
    filtered = allShots.filter(s => config.selectedShots.includes(s.type));
    if (filtered.length === 0) filtered = allShots;
  }

  return filtered.slice(0, maxShots);
}

function buildVoiceText(position: PositionCode, shot: ShotOption | null, drillType: string): string {
  const posName = POSITIONS[position].name;

  if (drillType === 'movement' || !shot) {
    return `Move to ${posName}. Recover to the T.`;
  }
  return `${posName}. ${shot.label}. Recover to the T.`;
}

function buildDisplayText(position: PositionCode, shot: ShotOption | null, drillType: string): string {
  const posName = POSITIONS[position].name;
  if (drillType === 'movement' || !shot) {
    return `Move to ${posName}`;
  }
  return `Move to ${posName}, hit a ${shot.label}`;
}

export function generateCall(config: DrillConfig, lastPosition?: PositionCode): DrillCall {
  const positions = getAvailablePositions(config);

  let position: PositionCode;
  if (positions.length <= 1) {
    position = positions[0] || 'FR';
  } else if (config.pattern === 'structured') {
    // cycle through positions in order
    const idx = lastPosition ? (positions.indexOf(lastPosition) + 1) % positions.length : 0;
    position = positions[idx];
  } else {
    // random / weighted — avoid same position twice
    const filtered = positions.filter(p => p !== lastPosition);
    position = pickRandom(filtered.length > 0 ? filtered : positions);
  }

  let shot: ShotOption | null = null;
  if (config.drillType !== 'movement') {
    const shots = getAvailableShots(position, config);
    shot = shots.length > 0 ? pickRandom(shots) : null;
  }

  return {
    position,
    shot,
    voiceText: buildVoiceText(position, shot, config.drillType),
    displayText: buildDisplayText(position, shot, config.drillType),
  };
}

export function getTimingConfig(config: DrillConfig): TimingConfig {
  return {
    callInterval: TIMING[config.voiceSpeed] || 2000,
    restAfterReps: config.restDuration * 1000,
  };
}

export function generateMatchSequence(config: DrillConfig, length: number = 6): DrillCall[] {
  const calls: DrillCall[] = [];
  let last: PositionCode | undefined;
  for (let i = 0; i < length; i++) {
    const call = generateCall(config, last);
    calls.push(call);
    last = call.position;
  }
  return calls;
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
