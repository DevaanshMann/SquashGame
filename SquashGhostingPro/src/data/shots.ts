import { PositionCode } from './positions';

export type ShotType =
  | 'Drive' | 'Cross-Court' | 'Drop' | 'Boast'
  | 'Volley' | 'Lob' | 'Kill' | 'Half-Volley'
  | 'Defensive Lob' | 'Volley Drop';

export interface ShotOption {
  type: ShotType;
  hand: 'forehand' | 'backhand';
  label: string;
}

// Position → available shots mapping (primary first)
export const POSITION_SHOTS: Record<PositionCode, ShotOption[]> = {
  T: [
    { type: 'Volley',      hand: 'forehand', label: 'Forehand Volley' },
    { type: 'Volley',      hand: 'backhand', label: 'Backhand Volley' },
    { type: 'Volley Drop', hand: 'forehand', label: 'Forehand Volley Drop' },
    { type: 'Volley Drop', hand: 'backhand', label: 'Backhand Volley Drop' },
  ],
  FR: [
    { type: 'Drive',       hand: 'forehand', label: 'Forehand Drive' },
    { type: 'Drop',        hand: 'forehand', label: 'Forehand Drop' },
    { type: 'Cross-Court', hand: 'forehand', label: 'Forehand Cross-Court' },
    { type: 'Boast',       hand: 'forehand', label: 'Forehand Boast' },
    { type: 'Lob',         hand: 'forehand', label: 'Forehand Lob' },
    { type: 'Kill',        hand: 'forehand', label: 'Forehand Kill' },
  ],
  FL: [
    { type: 'Drive',       hand: 'backhand', label: 'Backhand Drive' },
    { type: 'Drop',        hand: 'backhand', label: 'Backhand Drop' },
    { type: 'Cross-Court', hand: 'backhand', label: 'Backhand Cross-Court' },
    { type: 'Boast',       hand: 'backhand', label: 'Backhand Boast' },
    { type: 'Lob',         hand: 'backhand', label: 'Backhand Lob' },
    { type: 'Kill',        hand: 'backhand', label: 'Backhand Kill' },
  ],
  MR: [
    { type: 'Drive',       hand: 'forehand', label: 'Forehand Drive' },
    { type: 'Volley',      hand: 'forehand', label: 'Forehand Volley' },
    { type: 'Cross-Court', hand: 'forehand', label: 'Forehand Cross-Court' },
    { type: 'Half-Volley', hand: 'forehand', label: 'Forehand Half-Volley' },
  ],
  ML: [
    { type: 'Drive',       hand: 'backhand', label: 'Backhand Drive' },
    { type: 'Volley',      hand: 'backhand', label: 'Backhand Volley' },
    { type: 'Cross-Court', hand: 'backhand', label: 'Backhand Cross-Court' },
    { type: 'Half-Volley', hand: 'backhand', label: 'Backhand Half-Volley' },
  ],
  BR: [
    { type: 'Drive',       hand: 'forehand', label: 'Forehand Drive' },
    { type: 'Cross-Court', hand: 'forehand', label: 'Forehand Cross-Court' },
    { type: 'Boast',       hand: 'forehand', label: 'Forehand Boast' },
    { type: 'Lob',         hand: 'forehand', label: 'Forehand Lob' },
    { type: 'Drop',        hand: 'forehand', label: 'Forehand Drop' },
  ],
  BL: [
    { type: 'Drive',         hand: 'backhand', label: 'Backhand Drive' },
    { type: 'Cross-Court',   hand: 'backhand', label: 'Backhand Cross-Court' },
    { type: 'Boast',         hand: 'backhand', label: 'Backhand Boast' },
    { type: 'Defensive Lob', hand: 'backhand', label: 'Backhand Defensive Lob' },
    { type: 'Drop',          hand: 'backhand', label: 'Backhand Drop' },
  ],
  FMCR: [
    { type: 'Drop',        hand: 'forehand', label: 'Forehand Drop' },
    { type: 'Volley',      hand: 'forehand', label: 'Forehand Volley' },
    { type: 'Kill',        hand: 'forehand', label: 'Forehand Kill' },
    { type: 'Volley Drop', hand: 'forehand', label: 'Forehand Volley Drop' },
  ],
  FMCL: [
    { type: 'Drop',        hand: 'backhand', label: 'Backhand Drop' },
    { type: 'Volley',      hand: 'backhand', label: 'Backhand Volley' },
    { type: 'Kill',        hand: 'backhand', label: 'Backhand Kill' },
    { type: 'Volley Drop', hand: 'backhand', label: 'Backhand Volley Drop' },
  ],
  BMCR: [
    { type: 'Drive',       hand: 'forehand', label: 'Forehand Drive' },
    { type: 'Lob',         hand: 'forehand', label: 'Forehand Lob' },
    { type: 'Boast',       hand: 'forehand', label: 'Forehand Boast' },
    { type: 'Cross-Court', hand: 'forehand', label: 'Forehand Cross-Court' },
  ],
  BMCL: [
    { type: 'Drive',         hand: 'backhand', label: 'Backhand Drive' },
    { type: 'Lob',           hand: 'backhand', label: 'Backhand Lob' },
    { type: 'Boast',         hand: 'backhand', label: 'Backhand Boast' },
    { type: 'Defensive Lob', hand: 'backhand', label: 'Backhand Defensive Lob' },
  ],
};

// Shots that make sense at each difficulty level
export const DIFFICULTY_SHOT_COUNT: Record<string, number> = {
  beginner:     1,
  intermediate: 2,
  advanced:     4,
  elite:        6,
  pro:          99,
};

export const ALL_SHOT_TYPES: ShotType[] = [
  'Drive', 'Cross-Court', 'Drop', 'Boast', 'Volley', 'Lob', 'Kill', 'Half-Volley', 'Defensive Lob', 'Volley Drop',
];
