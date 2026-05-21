import React, { useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  StatusBar, SafeAreaView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Colors, Spacing, Radius } from '../theme';
import { useAppState } from '../store/userStore';

export default function ProgressScreen() {
  const { state, refreshState } = useAppState();
  useFocusEffect(useCallback(() => { refreshState(); }, []));

  const sessions = state.sessions;
  const totalSessions = sessions.length;
  const totalMoves = state.totalMoves;
  const streak = state.streak;

  // Weekly sessions (last 7 days)
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const weekSessions = sessions.filter(s => new Date(s.date).getTime() > weekAgo);
  const weeklyMoves = weekSessions.reduce((a, s) => a + s.moves, 0);
  const weeklyMinutes = weekSessions.reduce((a, s) => a + s.duration, 0);

  // Day-of-week activity
  const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const dayActivity: number[] = new Array(7).fill(0);
  weekSessions.forEach(s => {
    const d = new Date(s.date).getDay();
    const idx = d === 0 ? 6 : d - 1;
    dayActivity[idx] += s.moves;
  });
  const maxDay = Math.max(...dayActivity, 1);

  const personalBests = {
    moves: sessions.length > 0 ? Math.max(...sessions.map(s => s.moves)) : 0,
    duration: sessions.length > 0 ? Math.max(...sessions.map(s => s.duration)) : 0,
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Progress</Text>
        <Text style={styles.headerSubtitle}>Your training history</Text>
      </View>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Key stats */}
        <View style={styles.statsGrid}>
          <BigStat icon="🔥" value={String(streak)} label="Day Streak" color={Colors.primary} />
          <BigStat icon="🏃" value={String(totalMoves)} label="Total Moves" color={Colors.blue} />
          <BigStat icon="📅" value={String(totalSessions)} label="Sessions" color={Colors.green} />
          <BigStat icon="⏱" value={`${weeklyMinutes}m`} label="This Week" color={Colors.amber} />
        </View>

        {/* Weekly bar chart */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>This Week's Activity</Text>
          <Text style={styles.cardSubtitle}>{weeklyMoves} moves · {weeklyMinutes} min</Text>
          <View style={styles.barChart}>
            {dayLabels.map((day, i) => {
              const pct = dayActivity[i] / maxDay;
              return (
                <View key={day} style={styles.barCol}>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { height: `${Math.max(pct * 100, pct > 0 ? 10 : 0)}%`, backgroundColor: pct > 0 ? Colors.primary : Colors.greyLight }]} />
                  </View>
                  <Text style={styles.barLabel}>{day}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Personal bests */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Personal Bests</Text>
          <View style={styles.pbRow}>
            <PBCard icon="🏃" value={String(personalBests.moves)} label="Most Moves" color={Colors.primary} />
            <PBCard icon="⏱" value={`${personalBests.duration}m`} label="Longest Session" color={Colors.blue} />
          </View>
        </View>

        {/* Session history */}
        {sessions.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Recent Sessions</Text>
            {sessions.slice(0, 10).map((s, i) => (
              <View key={s.id} style={[styles.sessionRow, i < Math.min(9, sessions.length - 1) && styles.sessionRowBorder]}>
                <View style={styles.sessionLeft}>
                  <Text style={styles.sessionDate}>{formatDate(s.date)}</Text>
                  <Text style={styles.sessionType}>{s.drillType} · {s.intensity}</Text>
                </View>
                <View style={styles.sessionRight}>
                  <Text style={styles.sessionMoves}>{s.moves} moves</Text>
                  <Text style={styles.sessionDur}>{s.duration} min</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {sessions.length === 0 && (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>🎾</Text>
            <Text style={styles.emptyTitle}>No sessions yet</Text>
            <Text style={styles.emptyDesc}>Complete your first ghosting session to see your stats here.</Text>
          </View>
        )}

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function BigStat({ icon, value, label, color }: { icon: string; value: string; label: string; color: string }) {
  return (
    <View style={[styles.bigStat, { borderTopColor: color, borderTopWidth: 3 }]}>
      <Text style={{ fontSize: 22 }}>{icon}</Text>
      <Text style={[styles.bigStatValue, { color }]}>{value}</Text>
      <Text style={styles.bigStatLabel}>{label}</Text>
    </View>
  );
}

function PBCard({ icon, value, label, color }: { icon: string; value: string; label: string; color: string }) {
  return (
    <View style={[styles.pbCard, { backgroundColor: color + '10' }]}>
      <Text style={{ fontSize: 28 }}>{icon}</Text>
      <Text style={[styles.pbValue, { color }]}>{value}</Text>
      <Text style={styles.pbLabel}>{label}</Text>
    </View>
  );
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  scrollView: { flex: 1, minHeight: 0 },
  header: { padding: Spacing.lg, paddingBottom: 8 },
  headerTitle: { fontSize: 28, fontWeight: '900', color: Colors.black },
  headerSubtitle: { fontSize: 14, color: Colors.grey, marginTop: 4 },
  scroll: { padding: Spacing.md },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  bigStat: {
    width: '47%', backgroundColor: Colors.white, borderRadius: Radius.md, padding: 14,
    alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  bigStatValue: { fontSize: 26, fontWeight: '900', marginTop: 4, marginBottom: 2 },
  bigStatLabel: { fontSize: 11, color: Colors.grey, textTransform: 'uppercase', letterSpacing: 0.5 },
  card: {
    backgroundColor: Colors.white, borderRadius: Radius.lg, padding: 18, marginBottom: 16,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 10, elevation: 2,
  },
  cardTitle: { fontSize: 17, fontWeight: '800', color: Colors.black, marginBottom: 4 },
  cardSubtitle: { fontSize: 13, color: Colors.grey, marginBottom: 16 },
  barChart: { flexDirection: 'row', alignItems: 'flex-end', height: 80, gap: 6 },
  barCol: { flex: 1, alignItems: 'center' },
  barTrack: { width: '100%', height: 64, backgroundColor: Colors.offWhite, borderRadius: 4, overflow: 'hidden', justifyContent: 'flex-end' },
  barFill: { width: '100%', borderRadius: 4 },
  barLabel: { fontSize: 10, color: Colors.grey, marginTop: 4 },
  pbRow: { flexDirection: 'row', gap: 12 },
  pbCard: { flex: 1, borderRadius: Radius.md, padding: 16, alignItems: 'center' },
  pbValue: { fontSize: 24, fontWeight: '900', marginTop: 6, marginBottom: 2 },
  pbLabel: { fontSize: 12, color: Colors.grey },
  sessionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 },
  sessionRowBorder: { borderBottomWidth: 1, borderBottomColor: Colors.greyLight },
  sessionLeft: {},
  sessionDate: { fontSize: 14, fontWeight: '700', color: Colors.black },
  sessionType: { fontSize: 12, color: Colors.grey, marginTop: 2, textTransform: 'capitalize' },
  sessionRight: { alignItems: 'flex-end' },
  sessionMoves: { fontSize: 14, fontWeight: '700', color: Colors.primary },
  sessionDur: { fontSize: 12, color: Colors.grey, marginTop: 2 },
  emptyCard: { alignItems: 'center', padding: 40, backgroundColor: Colors.offWhite, borderRadius: Radius.lg },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: Colors.black, marginBottom: 8 },
  emptyDesc: { fontSize: 14, color: Colors.grey, textAlign: 'center', lineHeight: 20 },
});
