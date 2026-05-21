import React, { useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, StatusBar, SafeAreaView,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/types';
import { Colors, Spacing, Radius } from '../theme';
import { useAppState } from '../store/userStore';
import { PREBUILT_ROUTINES } from '../data/routines';

type Nav = StackNavigationProp<RootStackParamList>;

export default function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const { state, refreshState } = useAppState();

  useFocusEffect(useCallback(() => { refreshState(); }, []));

  const profile = state.profile;
  const greeting = getGreeting();
  const firstName = profile.name ? profile.name.split(' ')[0] : 'Athlete';
  const featuredRoutine = PREBUILT_ROUTINES[0];
  const lastSession = state.sessions[0];

  function handleStartGhosting() {
    navigation.navigate('SetupTraining', {});
  }

  function handleLastSession() {
    if (lastSession) {
      navigation.navigate('SetupTraining', {});
    } else {
      navigation.navigate('SetupTraining', {});
    }
  }

  function handleRoutine(routineId: string) {
    const routine = PREBUILT_ROUTINES.find(r => r.id === routineId);
    if (routine) navigation.navigate('SetupTraining', { routine });
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Hero header */}
        <View style={styles.hero}>
          <View style={styles.heroTop}>
            <View>
              <Text style={styles.heroGreeting}>{greeting}</Text>
              <Text style={styles.heroName}>{firstName}</Text>
            </View>
            <TouchableOpacity style={styles.settingsBtn} onPress={() => navigation.navigate('Settings')}>
              <Text style={{ fontSize: 22 }}>⚙️</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.heroCta}>Ready to Dominate the Court?</Text>
          <TouchableOpacity style={styles.startBtn} onPress={handleStartGhosting} activeOpacity={0.85}>
            <Text style={styles.startBtnText}>⚡  START SESSION</Text>
          </TouchableOpacity>
        </View>

        {/* Stats strip */}
        <View style={styles.statsRow}>
          <StatCard icon="🔥" value={String(state.streak)} label="Streak" />
          <StatCard icon="⏱" value={`${state.weeklyMinutes}`} label="This Week" unit="min" />
          <StatCard icon="🏃" value={String(state.totalMoves)} label="Moves" />
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickRow}>
            <TouchableOpacity style={[styles.quickCard, { backgroundColor: Colors.primary }]} onPress={handleStartGhosting}>
              <Text style={styles.quickIcon}>🎾</Text>
              <Text style={styles.quickLabel}>Ghosting</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.quickCard, { backgroundColor: Colors.dark }]} onPress={handleLastSession}>
              <Text style={styles.quickIcon}>🔄</Text>
              <Text style={styles.quickLabel}>Last Session</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.quickCard, { backgroundColor: Colors.green }]}
              onPress={() => navigation.navigate('MainTabs' as any)}
            >
              <Text style={styles.quickIcon}>⭐</Text>
              <Text style={styles.quickLabel}>Routines</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Featured Drill */}
        <View style={styles.section}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Featured Drill</Text>
            <TouchableOpacity>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={styles.featuredCard}
            onPress={() => handleRoutine(featuredRoutine.id)}
            activeOpacity={0.85}
          >
            <View style={styles.featuredBadge}>
              <Text style={styles.featuredBadgeText}>POPULAR</Text>
            </View>
            <View style={styles.featuredContent}>
              <View style={{ flex: 1 }}>
                <Text style={styles.featuredTitle}>{featuredRoutine.title}</Text>
                <Text style={styles.featuredSubtitle}>{featuredRoutine.subtitle}</Text>
              </View>
              <View style={styles.featuredIcon}>
                <Text style={{ fontSize: 28 }}>🎾</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.featuredStart}
              onPress={() => handleRoutine(featuredRoutine.id)}
            >
              <Text style={styles.featuredStartText}>Start</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </View>

        {/* Library preview */}
        <View style={styles.section}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>From the Library</Text>
            <TouchableOpacity><Text style={styles.seeAll}>View all</Text></TouchableOpacity>
          </View>
          <View style={styles.libraryRow}>
            <LibraryCard title="6 Points Ghosting Drill" duration="Guide" color="#3B82F6" />
            <LibraryCard title="Improve T Recovery" duration="Article" color="#22C55E" />
          </View>
        </View>

        {/* Last session */}
        {lastSession && (
          <View style={[styles.section, { marginBottom: 30 }]}>
            <Text style={styles.sectionTitle}>Last Session</Text>
            <View style={styles.lastSessionCard}>
              <View style={styles.lastSessionRow}>
                <Text style={styles.lastStat}>{lastSession.moves}</Text>
                <Text style={styles.lastStatLabel}>Moves</Text>
              </View>
              <View style={styles.lastSessionRow}>
                <Text style={styles.lastStat}>{lastSession.duration}m</Text>
                <Text style={styles.lastStatLabel}>Duration</Text>
              </View>
              <View style={styles.lastSessionRow}>
                <Text style={styles.lastStat}>{lastSession.completionPct}%</Text>
                <Text style={styles.lastStatLabel}>Completion</Text>
              </View>
            </View>
          </View>
        )}

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({ icon, value, label, unit }: { icon: string; value: string; label: string; unit?: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={{ fontSize: 22 }}>{icon}</Text>
      <Text style={styles.statValue}>{value}{unit ? <Text style={styles.statUnit}> {unit}</Text> : null}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function LibraryCard({ title, duration, color }: { title: string; duration: string; color: string }) {
  return (
    <View style={[styles.libraryCard, { backgroundColor: color }]}>
      <Text style={styles.libraryPlay}>▶</Text>
      <Text style={styles.libraryTitle}>{title}</Text>
      <Text style={styles.libraryDuration}>{duration}</Text>
    </View>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning,';
  if (h < 17) return 'Good Afternoon,';
  return 'Good Evening,';
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  hero: { backgroundColor: Colors.primary, padding: Spacing.lg, paddingBottom: 28 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  heroGreeting: { fontSize: 14, color: 'rgba(255,255,255,0.8)', fontWeight: '500' },
  heroName: { fontSize: 22, color: Colors.white, fontWeight: '800' },
  settingsBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  heroCta: { fontSize: 26, fontWeight: '800', color: Colors.white, marginBottom: 20, lineHeight: 32 },
  startBtn: { backgroundColor: Colors.black, borderRadius: Radius.full, padding: 18, alignItems: 'center' },
  startBtnText: { color: Colors.white, fontSize: 17, fontWeight: '800', letterSpacing: 1 },
  statsRow: { flexDirection: 'row', padding: Spacing.md, gap: 12 },
  statCard: { flex: 1, backgroundColor: Colors.white, borderRadius: Radius.md, padding: 14, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  statValue: { fontSize: 22, fontWeight: '800', color: Colors.black, marginTop: 4 },
  statUnit: { fontSize: 13, fontWeight: '500', color: Colors.greyMid },
  statLabel: { fontSize: 11, color: Colors.grey, marginTop: 2, textTransform: 'uppercase', letterSpacing: 0.5 },
  section: { padding: Spacing.md, paddingTop: 8 },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: Colors.black, marginBottom: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  seeAll: { color: Colors.primary, fontSize: 14, fontWeight: '600' },
  quickRow: { flexDirection: 'row', gap: 12 },
  quickCard: { flex: 1, borderRadius: Radius.lg, padding: 16, alignItems: 'center', aspectRatio: 0.9 },
  quickIcon: { fontSize: 28, marginBottom: 8 },
  quickLabel: { color: Colors.white, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  featuredCard: { backgroundColor: Colors.dark, borderRadius: Radius.lg, padding: 20, overflow: 'hidden' },
  featuredBadge: { backgroundColor: Colors.primary, paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.sm, alignSelf: 'flex-start', marginBottom: 12 },
  featuredBadgeText: { color: Colors.white, fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  featuredContent: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  featuredTitle: { fontSize: 20, fontWeight: '800', color: Colors.white, marginBottom: 6 },
  featuredSubtitle: { fontSize: 13, color: Colors.grey },
  featuredIcon: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#3A2A1A', justifyContent: 'center', alignItems: 'center' },
  featuredStart: { backgroundColor: Colors.primary, borderRadius: Radius.full, padding: 14, alignItems: 'center' },
  featuredStartText: { color: Colors.white, fontSize: 16, fontWeight: '700' },
  libraryRow: { flexDirection: 'row', gap: 12 },
  libraryCard: { flex: 1, borderRadius: Radius.lg, padding: 16, minHeight: 110, justifyContent: 'flex-end' },
  libraryPlay: { fontSize: 28, color: 'rgba(255,255,255,0.7)', marginBottom: 6 },
  libraryTitle: { fontSize: 14, fontWeight: '700', color: Colors.white, marginBottom: 4 },
  libraryDuration: { fontSize: 12, color: 'rgba(255,255,255,0.6)' },
  lastSessionCard: { flexDirection: 'row', backgroundColor: Colors.offWhite, borderRadius: Radius.md, padding: 16 },
  lastSessionRow: { flex: 1, alignItems: 'center' },
  lastStat: { fontSize: 22, fontWeight: '800', color: Colors.black },
  lastStatLabel: { fontSize: 12, color: Colors.grey, marginTop: 2 },
});
