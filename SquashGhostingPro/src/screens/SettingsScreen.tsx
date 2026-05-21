import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  Switch, StatusBar, SafeAreaView, Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors, Spacing, Radius } from '../theme';
import { useAppState, updateProfile, DEFAULT_STATE, saveState } from '../store/userStore';
import { setVoiceEnabled } from '../engine/voiceEngine';

const SKILL_LABELS: Record<string, string> = {
  beginner: 'Beginner', intermediate: 'Intermediate',
  advanced: 'Advanced', elite: 'Elite', pro: 'Pro',
};

export default function SettingsScreen() {
  const { state, refreshState } = useAppState();
  const [voiceOn, setVoiceOn] = useState(true);
  const profile = state.profile;

  useEffect(() => {
    setVoiceEnabled(voiceOn);
  }, [voiceOn]);

  async function handleSkillChange(skill: string) {
    await updateProfile({ skillLevel: skill as any });
    refreshState();
  }

  async function handleVoiceGender(gender: 'male' | 'female') {
    await updateProfile({ voiceGender: gender });
    refreshState();
  }

  async function handleHandChange(hand: 'left' | 'right') {
    await updateProfile({ dominantHand: hand });
    refreshState();
  }

  function handleResetProgress() {
    Alert.alert(
      'Reset Progress?',
      'This will delete all session history, streaks, and stats. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            const fresh = { ...DEFAULT_STATE, profile: { ...DEFAULT_STATE.profile, onboardingComplete: true } };
            await saveState(fresh);
            refreshState();
          },
        },
      ]
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Profile */}
        <SectionHeader title="PROFILE" />
        <View style={styles.card}>
          <SettingRow label="Skill Level" value={SKILL_LABELS[profile.skillLevel] || 'Beginner'} />
          <View style={styles.divider} />
          <Text style={styles.rowLabel}>Dominant Hand</Text>
          <View style={styles.toggleRow}>
            {(['right', 'left'] as const).map(h => (
              <TouchableOpacity
                key={h}
                style={[styles.toggleBtn, profile.dominantHand === h && styles.toggleBtnActive]}
                onPress={() => handleHandChange(h)}
              >
                <Text style={[styles.toggleText, profile.dominantHand === h && styles.toggleTextActive]}>
                  {h === 'right' ? '✋ Right' : '🤚 Left'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Training */}
        <SectionHeader title="TRAINING" />
        <View style={styles.card}>
          <Text style={styles.rowLabel}>Skill Level</Text>
          <View style={styles.skillRow}>
            {Object.entries(SKILL_LABELS).map(([k, v]) => (
              <TouchableOpacity
                key={k}
                style={[styles.skillBtn, profile.skillLevel === k && styles.skillBtnActive]}
                onPress={() => handleSkillChange(k)}
              >
                <Text style={[styles.skillBtnText, profile.skillLevel === k && styles.skillBtnTextActive]}>{v}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Voice */}
        <SectionHeader title="VOICE & AUDIO" />
        <View style={styles.card}>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Voice Instructions</Text>
            <Switch
              value={voiceOn}
              onValueChange={setVoiceOn}
              trackColor={{ false: Colors.greyLight, true: Colors.primary }}
              thumbColor={Colors.white}
            />
          </View>
          <View style={styles.divider} />
          <Text style={styles.rowLabel}>Voice Type</Text>
          <View style={styles.toggleRow}>
            {(['female', 'male'] as const).map(v => (
              <TouchableOpacity
                key={v}
                style={[styles.toggleBtn, profile.voiceGender === v && styles.toggleBtnActive]}
                onPress={() => handleVoiceGender(v)}
              >
                <Text style={[styles.toggleText, profile.voiceGender === v && styles.toggleTextActive]}>
                  {v === 'female' ? '👩 Female' : '👨 Male'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Stats */}
        <SectionHeader title="YOUR STATS" />
        <View style={styles.card}>
          <SettingRow label="Total Sessions" value={String(state.sessions.length)} />
          <View style={styles.divider} />
          <SettingRow label="Total Moves" value={String(state.totalMoves)} />
          <View style={styles.divider} />
          <SettingRow label="Day Streak" value={`${state.streak} days`} />
        </View>

        {/* Danger zone */}
        <SectionHeader title="DATA" />
        <View style={styles.card}>
          <TouchableOpacity onPress={handleResetProgress} style={styles.dangerRow}>
            <Text style={styles.dangerText}>🗑  Reset All Progress</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.appInfo}>
          <Text style={styles.appInfoText}>Squash Ghosting Pro</Text>
          <Text style={styles.appInfoVersion}>Version 1.0.0</Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function SectionHeader({ title }: { title: string }) {
  return <Text style={styles.sectionHeader}>{title}</Text>;
}

function SettingRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.settingRow}>
      <Text style={styles.settingLabel}>{label}</Text>
      <Text style={styles.settingValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.offWhite },
  scrollView: { flex: 1, minHeight: 0 },
  header: { padding: Spacing.lg, paddingBottom: 8, backgroundColor: Colors.white },
  headerTitle: { fontSize: 28, fontWeight: '900', color: Colors.black },
  scroll: { padding: Spacing.md },
  sectionHeader: { fontSize: 11, fontWeight: '800', color: Colors.grey, letterSpacing: 1.5, marginTop: 20, marginBottom: 8, marginLeft: 4 },
  card: { backgroundColor: Colors.white, borderRadius: Radius.md, padding: 16, marginBottom: 4, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  divider: { height: 1, backgroundColor: Colors.greyLight, marginVertical: 12 },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  settingLabel: { fontSize: 15, color: Colors.black },
  settingValue: { fontSize: 15, fontWeight: '700', color: Colors.greyMid },
  rowLabel: { fontSize: 12, fontWeight: '600', color: Colors.greyMid, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 } as any,
  toggleRow: { flexDirection: 'row', gap: 10 },
  toggleBtn: { flex: 1, padding: 12, borderRadius: Radius.md, borderWidth: 1.5, borderColor: Colors.greyLight, alignItems: 'center' },
  toggleBtnActive: { borderColor: Colors.primary, backgroundColor: '#FFF7F0' },
  toggleText: { fontSize: 14, fontWeight: '600', color: Colors.greyMid },
  toggleTextActive: { color: Colors.primary },
  skillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  skillBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: Radius.full, backgroundColor: Colors.offWhite },
  skillBtnActive: { backgroundColor: Colors.primary },
  skillBtnText: { fontSize: 13, fontWeight: '700', color: Colors.greyMid },
  skillBtnTextActive: { color: Colors.white },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  switchLabel: { fontSize: 15, color: Colors.black },
  dangerRow: { padding: 4 },
  dangerText: { fontSize: 15, color: Colors.red, fontWeight: '600' },
  appInfo: { alignItems: 'center', paddingTop: 24 },
  appInfoText: { fontSize: 14, fontWeight: '700', color: Colors.greyMid },
  appInfoVersion: { fontSize: 12, color: Colors.grey, marginTop: 4 },
});
