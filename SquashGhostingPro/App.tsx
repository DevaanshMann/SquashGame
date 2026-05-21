import 'react-native-gesture-handler';
import React, { useEffect, useState, useCallback } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import AppNavigator from './src/navigation/AppNavigator';
import { AppContext, AppState, DEFAULT_STATE, loadState } from './src/store/userStore';
import { initVoice } from './src/engine/voiceEngine';
import { Colors } from './src/theme';

export default function App() {
  const [appState, setAppState] = useState<AppState>(DEFAULT_STATE);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function init() {
      const state = await loadState();
      setAppState(state);
      await initVoice('en-US', state.profile.voiceGender || 'female');
      setLoading(false);
    }
    init();
  }, []);

  const refreshState = useCallback(async () => {
    const state = await loadState();
    setAppState(state);
  }, []);

  if (loading) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppContext.Provider value={{ state: appState, refreshState }}>
        <AppNavigator />
      </AppContext.Provider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.white },
});
