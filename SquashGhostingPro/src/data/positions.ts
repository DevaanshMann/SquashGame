export type PositionCode =
  | 'T' | 'FR' | 'FL' | 'MR' | 'ML' | 'BR' | 'BL'
  | 'FMCR' | 'FMCL' | 'BMCR' | 'BMCL';

export interface Position {
  code: PositionCode;
  name: string;
  shortName: string;
  hand: 'forehand' | 'backhand' | 'both';
  zone: 'front' | 'mid' | 'back' | 'center';
  // Normalized coords for court display (0-1 range, origin top-left)
  x: number;
  y: number;
}

export const POSITIONS: Record<PositionCode, Position> = {
  T:    { code: 'T',    name: 'T Position',            shortName: 'T',    hand: 'both',      zone: 'center', x: 0.50, y: 0.58 },
  FR:   { code: 'FR',   name: 'Front Right',            shortName: 'FR',   hand: 'forehand',  zone: 'front',  x: 0.78, y: 0.18 },
  FL:   { code: 'FL',   name: 'Front Left',             shortName: 'FL',   hand: 'backhand',  zone: 'front',  x: 0.22, y: 0.18 },
  MR:   { code: 'MR',   name: 'Mid Right',              shortName: 'MR',   hand: 'forehand',  zone: 'mid',    x: 0.82, y: 0.55 },
  ML:   { code: 'ML',   name: 'Mid Left',               shortName: 'ML',   hand: 'backhand',  zone: 'mid',    x: 0.18, y: 0.55 },
  BR:   { code: 'BR',   name: 'Back Right',             shortName: 'BR',   hand: 'forehand',  zone: 'back',   x: 0.78, y: 0.87 },
  BL:   { code: 'BL',   name: 'Back Left',              shortName: 'BL',   hand: 'backhand',  zone: 'back',   x: 0.22, y: 0.87 },
  FMCR: { code: 'FMCR', name: 'Front Mid Court Right',  shortName: 'FMCR', hand: 'forehand',  zone: 'front',  x: 0.68, y: 0.35 },
  FMCL: { code: 'FMCL', name: 'Front Mid Court Left',   shortName: 'FMCL', hand: 'backhand',  zone: 'front',  x: 0.32, y: 0.35 },
  BMCR: { code: 'BMCR', name: 'Back Mid Court Right',   shortName: 'BMCR', hand: 'forehand',  zone: 'back',   x: 0.68, y: 0.72 },
  BMCL: { code: 'BMCL', name: 'Back Mid Court Left',    shortName: 'BMCL', hand: 'backhand',  zone: 'back',   x: 0.32, y: 0.72 },
};

export const SIX_POINT: PositionCode[] = ['FR', 'FL', 'MR', 'ML', 'BR', 'BL'];
export const TEN_POINT: PositionCode[] = ['FR', 'FL', 'MR', 'ML', 'BR', 'BL', 'FMCR', 'FMCL', 'BMCR', 'BMCL'];

export const COVERAGE_POSITIONS: Record<string, PositionCode[]> = {
  full:      TEN_POINT,
  front:     ['FR', 'FL', 'FMCR', 'FMCL'],
  back:      ['BR', 'BL', 'BMCR', 'BMCL'],
  forehand:  ['FR', 'MR', 'BR', 'FMCR', 'BMCR'],
  backhand:  ['FL', 'ML', 'BL', 'FMCL', 'BMCL'],
};
