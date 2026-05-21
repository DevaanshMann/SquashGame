import { DrillConfig } from '../engine/drillEngine';
import { Routine } from '../data/routines';

export type RootStackParamList = {
  Onboarding: undefined;
  MainTabs: undefined;
  Settings: undefined;
  SetupTraining: { routine?: Routine };
  GetReady: { config: DrillConfig };
  ActiveTraining: { config: DrillConfig };
  SessionSummary: {
    moves: number;
    duration: number;
    completionPct: number;
    config: DrillConfig;
  };
};

export type MainTabParamList = {
  Train: undefined;
  Routines: undefined;
  Progress: undefined;
  Library: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
