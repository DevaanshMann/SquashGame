import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, StatusBar, SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/types';
import { Colors, Spacing, Radius } from '../theme';
import { PREBUILT_ROUTINES } from '../data/routines';

type Nav = StackNavigationProp<RootStackParamList>;

const BADGE_COLORS: Record<string, string> = {
  POPULAR:     Colors.primary,
  RECOMMENDED: Colors.green,
  ADVANCED:    Colors.blue,
  ELITE:       Colors.red,
  FOCUSED:     Colors.amber,
  POWER:       Colors.purple,
};

const DIFFICULTY_COLORS: Record<string, string> = {
  beginner:     Colors.green,
  intermediate: Colors.amber,
  advanced:     Colors.blue,
  elite:        Colors.red,
  pro:          Colors.purple,
};

export default function RoutinesScreen() {
  const navigation = useNavigation<Nav>();

  function startRoutine(routineId: string) {
    const routine = PREBUILT_ROUTINES.find(r => r.id === routineId);
    if (routine) navigation.navigate('SetupTraining', { routine });
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Routines</Text>
        <Text style={styles.headerSubtitle}>Pre-built training programs</Text>
      </View>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        <Text style={styles.sectionTitle}>All Routines</Text>
        {PREBUILT_ROUTINES.map((routine) => (
          <View key={routine.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={[styles.badge, { backgroundColor: BADGE_COLORS[routine.badge] || Colors.grey }]}>
                <Text style={styles.badgeText}>{routine.badge}</Text>
              </View>
              <View style={[styles.diffBadge, { backgroundColor: DIFFICULTY_COLORS[routine.difficulty] + '20' }]}>
                <Text style={[styles.diffText, { color: DIFFICULTY_COLORS[routine.difficulty] }]}>
                  {routine.difficulty.charAt(0).toUpperCase() + routine.difficulty.slice(1)}
                </Text>
              </View>
            </View>

            <Text style={styles.cardTitle}>{routine.title}</Text>
            <Text style={styles.cardSubtitle}>{routine.subtitle}</Text>

            <View style={styles.cardMeta}>
              <MetaChip icon="⏱" label={`${routine.duration} min`} />
              <MetaChip icon="🎯" label={`${routine.courtSystem}-Point`} />
              <MetaChip icon="🎾" label={routine.drillType.charAt(0).toUpperCase() + routine.drillType.slice(1)} />
              <MetaChip icon="🔀" label={routine.pattern.charAt(0).toUpperCase() + routine.pattern.slice(1)} />
            </View>

            {routine.shots.length > 0 && (
              <Text style={styles.shotsPreview}>
                Shots: {routine.shots.slice(0, 4).join(' · ')}{routine.shots.length > 4 ? ' +more' : ''}
              </Text>
            )}

            <TouchableOpacity style={styles.startBtn} onPress={() => startRoutine(routine.id)}>
              <Text style={styles.startBtnText}>⚡  Start Routine</Text>
            </TouchableOpacity>
          </View>
        ))}

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function MetaChip({ icon, label }: { icon: string; label: string }) {
  return (
    <View style={styles.metaChip}>
      <Text style={{ fontSize: 11 }}>{icon}</Text>
      <Text style={styles.metaLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  scrollView: { flex: 1, minHeight: 0 },
  header: { padding: Spacing.lg, paddingBottom: 8 },
  headerTitle: { fontSize: 28, fontWeight: '900', color: Colors.black },
  headerSubtitle: { fontSize: 14, color: Colors.grey, marginTop: 4 },
  scroll: { padding: Spacing.md },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: Colors.black, marginBottom: 14 },
  card: {
    backgroundColor: Colors.white, borderRadius: Radius.lg, padding: 18, marginBottom: 16,
    shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 3,
  },
  cardHeader: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.sm },
  badgeText: { color: Colors.white, fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  diffBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.sm },
  diffText: { fontSize: 11, fontWeight: '700' },
  cardTitle: { fontSize: 18, fontWeight: '800', color: Colors.black, marginBottom: 4 },
  cardSubtitle: { fontSize: 13, color: Colors.grey, marginBottom: 12 },
  cardMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  metaChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: Colors.offWhite, paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.full },
  metaLabel: { fontSize: 12, color: Colors.greyMid, fontWeight: '600' },
  shotsPreview: { fontSize: 12, color: Colors.grey, marginBottom: 14 },
  startBtn: { backgroundColor: Colors.primary, borderRadius: Radius.full, padding: 14, alignItems: 'center' },
  startBtnText: { color: Colors.white, fontSize: 15, fontWeight: '700' },
});
