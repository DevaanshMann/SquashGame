export interface Routine {
  id: string;
  title: string;
  subtitle: string;
  duration: number;
  difficulty: string;
  pattern: string;
  courtSystem: '6' | '10';
  coverage: string;
  drillType: string;
  shots: string[];
  repsPerRound: number;
  restDuration: number;
  voiceSpeed: string;
  badge: string;
  color: string;
}

export const PREBUILT_ROUTINES: Routine[] = [
  {
    id: 'beginner-6pt',
    title: '6-Point Full Court',
    subtitle: '15 min · Beginner · Random',
    duration: 15,
    difficulty: 'beginner',
    pattern: 'random',
    courtSystem: '6',
    coverage: 'full',
    drillType: 'movement',
    shots: [],
    repsPerRound: 10,
    restDuration: 15,
    voiceSpeed: 'slow',
    badge: 'POPULAR',
    color: '#1A1A1A',
  },
  {
    id: 'intermediate-shot',
    title: 'Shot-Based Intermediate',
    subtitle: '20 min · Intermediate · Weighted',
    duration: 20,
    difficulty: 'intermediate',
    pattern: 'weighted',
    courtSystem: '6',
    coverage: 'full',
    drillType: 'shot',
    shots: ['Drive', 'Drop', 'Cross-Court'],
    repsPerRound: 12,
    restDuration: 15,
    voiceSpeed: 'natural',
    badge: 'RECOMMENDED',
    color: '#1A3A2A',
  },
  {
    id: 'advanced-10pt',
    title: '10-Point Advanced',
    subtitle: '25 min · Advanced · Random',
    duration: 25,
    difficulty: 'advanced',
    pattern: 'random',
    courtSystem: '10',
    coverage: 'full',
    drillType: 'shot',
    shots: ['Drive', 'Drop', 'Cross-Court', 'Volley', 'Boast'],
    repsPerRound: 15,
    restDuration: 10,
    voiceSpeed: 'natural',
    badge: 'ADVANCED',
    color: '#1A1A3A',
  },
  {
    id: 'elite-match-sim',
    title: 'Match Simulation Elite',
    subtitle: '30 min · Elite · Match',
    duration: 30,
    difficulty: 'elite',
    pattern: 'random',
    courtSystem: '10',
    coverage: 'full',
    drillType: 'match',
    shots: ['Drive', 'Drop', 'Cross-Court', 'Volley', 'Boast', 'Lob', 'Kill'],
    repsPerRound: 20,
    restDuration: 8,
    voiceSpeed: 'explosive',
    badge: 'ELITE',
    color: '#3A1A1A',
  },
  {
    id: 'front-court-drops',
    title: 'Front Court Drops',
    subtitle: '15 min · Intermediate · Structured',
    duration: 15,
    difficulty: 'intermediate',
    pattern: 'structured',
    courtSystem: '6',
    coverage: 'front',
    drillType: 'shot',
    shots: ['Drop', 'Kill', 'Lob'],
    repsPerRound: 10,
    restDuration: 15,
    voiceSpeed: 'natural',
    badge: 'FOCUSED',
    color: '#1A2A1A',
  },
  {
    id: 'back-court-drives',
    title: 'Back Court Drives',
    subtitle: '20 min · Advanced · Random',
    duration: 20,
    difficulty: 'advanced',
    pattern: 'random',
    courtSystem: '6',
    coverage: 'back',
    drillType: 'shot',
    shots: ['Drive', 'Cross-Court', 'Boast', 'Lob'],
    repsPerRound: 12,
    restDuration: 12,
    voiceSpeed: 'natural',
    badge: 'POWER',
    color: '#1A1A2A',
  },
];
