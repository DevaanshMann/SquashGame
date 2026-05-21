import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext } from 'react';

export interface UserProfile {
  name: string;
  age: string;
  gender: string;
  dominantHand: 'left' | 'right';
  skillLevel: 'beginner' | 'intermediate' | 'advanced' | 'elite' | 'pro';
  trainingGoal: string;
  voiceGender: 'male' | 'female';
  preferredLanguage: string;
  onboardingComplete: boolean;
}

export interface SessionRecord {
  id: string;
  date: string;
  drillType: string;
  duration: number;
  moves: number;
  completionPct: number;
  intensity: string;
}

export interface AppState {
  profile: UserProfile;
  sessions: SessionRecord[];
  streak: number;
  totalMoves: number;
  weeklyMinutes: number; // computed on load
}

export const DEFAULT_PROFILE: UserProfile = {
  name: '',
  age: '',
  gender: '',
  dominantHand: 'right',
  skillLevel: 'beginner',
  trainingGoal: 'fitness',
  voiceGender: 'female',
  preferredLanguage: 'en-US',
  onboardingComplete: false,
};

export const DEFAULT_STATE: AppState = {
  profile: DEFAULT_PROFILE,
  sessions: [],
  streak: 0,
  totalMoves: 0,
  weeklyMinutes: 0,
};

const STORAGE_KEY = '@squash_ghosting_state';

export async function loadState(): Promise<AppState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      const weekSessions = (parsed.sessions || []).filter(
        (s: SessionRecord) => new Date(s.date).getTime() > weekAgo
      );
      const weeklyMinutes = weekSessions.reduce((a: number, s: SessionRecord) => a + s.duration, 0);
      return { ...DEFAULT_STATE, ...parsed, weeklyMinutes };
    }
  } catch {}
  return DEFAULT_STATE;
}

export async function saveState(state: AppState): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

export async function saveSession(record: SessionRecord): Promise<AppState> {
  const state = await loadState();
  const sessions = [record, ...state.sessions].slice(0, 100);
  const totalMoves = state.totalMoves + record.moves;

  // calculate streak
  const today = new Date().toDateString();
  const lastSession = state.sessions[0];
  let streak = state.streak;
  if (!lastSession || new Date(lastSession.date).toDateString() !== today) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    if (lastSession && new Date(lastSession.date).toDateString() === yesterday.toDateString()) {
      streak += 1;
    } else if (!lastSession) {
      streak = 1;
    } else {
      streak = 1;
    }
  }

  const newState = { ...state, sessions, totalMoves, streak };
  await saveState(newState);
  return newState;
}

export async function updateProfile(profile: Partial<UserProfile>): Promise<void> {
  const state = await loadState();
  await saveState({ ...state, profile: { ...state.profile, ...profile } });
}

export interface AppContextType {
  state: AppState;
  refreshState: () => void;
}

export const AppContext = createContext<AppContextType>({
  state: DEFAULT_STATE,
  refreshState: () => {},
});

export function useAppState() {
  return useContext(AppContext);
}
