import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView,
  ScrollView, StatusBar, Animated,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/types';
import { Colors, Spacing, Radius } from '../theme';
import { speak } from '../engine/voiceEngine';

type Nav = StackNavigationProp<RootStackParamList, 'SessionSummary'>;
type Route = RouteProp<RootStackParamList, 'SessionSummary'>;

export default function SessionSummaryScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { moves, duration, completionPct, config } = route.params;

  const slideAnim = useRef(new Animated.Value(60)).current;
  const fadeAnim  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, tension: 60, friction: 10 }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
    ]).start();
    speak(`Great work! You completed ${moves} moves in ${duration} minutes. Well done!`);
  }, []);

  const intensity = getIntensity(moves, duration);

  function handleRepeat() {
    navigation.replace('GetReady', { config });
  }

  function handleHome() {
    navigation.navigate('MainTabs' as any);
  }

  function handleChangeDrill() {
    navigation.navigate('SetupTraining', {});
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Badge */}
        <Animated.View style={[styles.badgeSection, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <View style={styles.badge}>
            <Text style={styles.badgeIcon}>🏆</Text>
          </View>
          <Text style={styles.badgeTitle}>Session Complete!</Text>
          <Text style={styles.badgeSubtitle}>
            {config.drillType.charAt(0).toUpperCase() + config.drillType.slice(1)} · {config.difficulty.charAt(0).toUpperCase() + config.difficulty.slice(1)}
          </Text>
        </Animated.View>

        {/* Stats grid */}
        <Animated.View style={[styles.statsGrid, { opacity: fadeAnim }]}>
          <StatCard icon="🏃" value={String(moves)} label="Movements" color={Colors.primary} />
          <StatCard icon="⏱" value={`${duration}m`} label="Duration" color={Colors.blue} />
          <StatCard icon="📊" value={`${completionPct}%`} label="Completion" color={Colors.green} />
          <StatCard icon="⚡" value={intensity} label="Intensity" color={Colors.amber} />
        </Animated.View>

        {/* Drill breakdown */}
        <Animated.View style={[styles.breakdown, { opacity: fadeAnim }]}>
          <Text style={styles.breakdownTitle}>Session Details</Text>
          <BreakdownRow label="Drill Type" value={config.drillType.charAt(0).toUpperCase() + config.drillType.slice(1)} />
          <BreakdownRow label="Court System" value={`${config.courtSystem}-Point`} />
          <BreakdownRow label="Coverage" value={config.coverage.charAt(0).toUpperCase() + config.coverage.slice(1)} />
          <BreakdownRow label="Pattern" value={config.pattern.charAt(0).toUpperCase() + config.pattern.slice(1)} />
          <BreakdownRow label="Voice Speed" value={config.voiceSpeed.charAt(0).toUpperCase() + config.voiceSpeed.slice(1)} />
          {config.drillType !== 'movement' && config.selectedShots.length > 0 && (
            <BreakdownRow label="Shots" value={config.selectedShots.slice(0, 3).join(', ') + (config.selectedShots.length > 3 ? '...' : '')} />
          )}
        </Animated.View>

        {/* Motivational message */}
        <Animated.View style={[styles.motivationCard, { opacity: fadeAnim }]}>
          <Text style={styles.motivationText}>{getMotivation(moves, intensity)}</Text>
        </Animated.View>

        {/* Actions */}
        <Animated.View style={[styles.actions, { opacity: fadeAnim }]}>
          <TouchableOpacity style={styles.repeatBtn} onPress={handleRepeat}>
            <Text style={styles.repeatBtnText}>🔄  Repeat Session</Text>
          </TouchableOpacity>
          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.secondaryBtn} onPress={handleChangeDrill}>
              <Text style={styles.secondaryBtnText}>Change Drill</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.homeBtn} onPress={handleHome}>
              <Text style={styles.homeBtnText}>🏠  Home</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({ icon, value, label, color }: { icon: string; value: string; label: string; color: string }) {
  return (
    <View style={[styles.statCard, { borderTopColor: color, borderTopWidth: 3 }]}>
      <Text style={{ fontSize: 24 }}>{icon}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function BreakdownRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.breakdownRow}>
      <Text style={styles.breakdownLabel}>{label}</Text>
      <Text style={styles.breakdownValue}>{value}</Text>
    </View>
  );
}

function getIntensity(moves: number, duration: number): string {
  const ratePerMin = moves / Math.max(1, duration);
  if (ratePerMin >= 12) return 'High';
  if (ratePerMin >= 7) return 'Medium';
  return 'Low';
}

function getMotivation(moves: number, intensity: string): string {
  if (intensity === 'High') return '🔥 Outstanding work! You pushed hard and covered serious ground. Elite performance!';
  if (intensity === 'Medium') return '💪 Solid session! Consistent movement with good intensity. Keep building!';
  return '✅ Good effort today. Every session builds your base. See you on court!';
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  scrollView: { flex: 1, minHeight: 0 },
  scroll: { padding: Spacing.lg },
  badgeSection: { alignItems: 'center', paddingVertical: 24 },
  badge: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: '#FFF7F0',
    borderWidth: 3, borderColor: Colors.primary,
    justifyContent: 'center', alignItems: 'center', marginBottom: 16,
  },
  badgeIcon: { fontSize: 48 },
  badgeTitle: { fontSize: 26, fontWeight: '900', color: Colors.black, marginBottom: 6 },
  badgeSubtitle: { fontSize: 14, color: Colors.grey },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  statCard: {
    width: '47%', backgroundColor: Colors.white,
    borderRadius: Radius.md, padding: 16, alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 8, elevation: 2,
  },
  statValue: { fontSize: 28, fontWeight: '900', marginTop: 6, marginBottom: 4 },
  statLabel: { fontSize: 12, color: Colors.grey, textTransform: 'uppercase', letterSpacing: 0.5 },
  breakdown: { backgroundColor: Colors.offWhite, borderRadius: Radius.md, padding: 16, marginBottom: 16 },
  breakdownTitle: { fontSize: 16, fontWeight: '800', color: Colors.black, marginBottom: 12 },
  breakdownRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.greyLight },
  breakdownLabel: { fontSize: 14, color: Colors.greyMid },
  breakdownValue: { fontSize: 14, fontWeight: '700', color: Colors.black },
  motivationCard: { backgroundColor: Colors.primary, borderRadius: Radius.md, padding: 18, marginBottom: 20 },
  motivationText: { fontSize: 15, color: Colors.white, lineHeight: 22, fontWeight: '500' },
  actions: { gap: 12 },
  repeatBtn: { backgroundColor: Colors.black, borderRadius: Radius.full, padding: 18, alignItems: 'center' },
  repeatBtnText: { color: Colors.white, fontSize: 17, fontWeight: '700' },
  actionRow: { flexDirection: 'row', gap: 12 },
  secondaryBtn: { flex: 1, borderWidth: 1.5, borderColor: Colors.greyLight, borderRadius: Radius.full, padding: 16, alignItems: 'center' },
  secondaryBtnText: { color: Colors.black, fontSize: 15, fontWeight: '600' },
  homeBtn: { flex: 1, backgroundColor: Colors.primary, borderRadius: Radius.full, padding: 16, alignItems: 'center' },
  homeBtnText: { color: Colors.white, fontSize: 15, fontWeight: '700' },
});
