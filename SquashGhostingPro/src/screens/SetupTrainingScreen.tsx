import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, StatusBar, SafeAreaView,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/types';
import { Colors, Spacing, Radius } from '../theme';
import { DrillConfig } from '../engine/drillEngine';
import { ShotType, ALL_SHOT_TYPES } from '../data/shots';
import { Routine } from '../data/routines';

type Nav = StackNavigationProp<RootStackParamList, 'SetupTraining'>;
type Route = RouteProp<RootStackParamList, 'SetupTraining'>;

const TOTAL_STEPS = 6;

const DRILL_TYPES = [
  { key: 'shot',     icon: '🎾', title: 'Shot-Based Training',  desc: 'Movement + shot voice calls e.g. "Move to Front Left, hit a Drive"' },
  { key: 'match',    icon: '🏆', title: 'Match Simulation',     desc: 'Predefined match sequences. Realistic point-play flows.' },
  { key: 'movement', icon: '🏃', title: 'Movement Only',        desc: 'Pure ghosting footwork. No shot calls.' },
  { key: 'custom',   icon: '⚙️',  title: 'Custom Drill',        desc: 'Build your own routine. Pick positions & shots.' },
];

const DIFFICULTIES = [
  { key: 'beginner',     icon: '🎓', title: 'Beginner',     desc: 'Simple patterns, 6-point court, one shot per position.' },
  { key: 'intermediate', icon: '📈', title: 'Intermediate', desc: '2–3 shot options, semi-random patterns.' },
  { key: 'advanced',     icon: '⚡', title: 'Advanced',     desc: 'Full shot variety, 10-point court recommended.' },
  { key: 'elite',        icon: '🥇', title: 'Elite',        desc: 'Fully random, all shots, fastest timing.' },
];

const COVERAGES = [
  { key: 'full',     icon: '⬛', title: 'Full Court',      desc: 'All 6/10 corners and the T' },
  { key: 'front',    icon: '⬆️',  title: 'Front Court',    desc: 'Focus on front corners & drops' },
  { key: 'back',     icon: '⬇️',  title: 'Back Court',     desc: 'Deep drives, lobs & boasts' },
  { key: 'forehand', icon: '➡️',  title: 'Forehand Focus', desc: 'Right-side positions (FR, MR, BR)' },
  { key: 'backhand', icon: '⬅️',  title: 'Backhand Focus', desc: 'Left-side positions (FL, ML, BL)' },
];

const PATTERNS = [
  { key: 'random',     icon: '🔀', title: 'Random',             desc: 'Completely random calls based on coverage.' },
  { key: 'structured', icon: '📋', title: 'Structured Sequence', desc: 'Fixed sequence of movements you repeat.' },
  { key: 'weighted',   icon: '⚖️',  title: 'Weighted Random',    desc: 'Prioritize certain areas over others.' },
];

const SHOT_COLORS: Record<ShotType, string> = {
  'Drive':         Colors.primary,
  'Cross-Court':   Colors.blue,
  'Drop':          Colors.green,
  'Boast':         Colors.purple,
  'Lob':           Colors.amber,
  'Volley':        '#EF4444',
  'Kill':          '#EC4899',
  'Half-Volley':   '#14B8A6',
  'Defensive Lob': '#8B5CF6',
  'Volley Drop':   '#F97316',
};

const SHOT_ICONS: Record<ShotType, string> = {
  'Drive':         '→',
  'Cross-Court':   '↔',
  'Drop':          '↓',
  'Boast':         '↗',
  'Lob':           '↑',
  'Volley':        '⚡',
  'Kill':          '💥',
  'Half-Volley':   '〰',
  'Defensive Lob': '🛡',
  'Volley Drop':   '↘',
};

function buildConfigFromRoutine(routine: Routine): DrillConfig {
  return {
    drillType: routine.drillType as any,
    courtSystem: routine.courtSystem,
    coverage: routine.coverage,
    pattern: routine.pattern as any,
    difficulty: routine.difficulty as any,
    selectedShots: routine.shots as ShotType[],
    duration: routine.duration,
    repsPerRound: routine.repsPerRound,
    restDuration: routine.restDuration,
    voiceSpeed: routine.voiceSpeed as any,
  };
}

export default function SetupTrainingScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const routine = route.params?.routine;

  const [step, setStep] = useState(0);
  const [drillType, setDrillType] = useState<DrillConfig['drillType']>('shot');
  const [difficulty, setDifficulty] = useState<DrillConfig['difficulty']>('intermediate');
  const [coverage, setCoverage] = useState('full');
  const [courtSystem, setCourtSystem] = useState<'6' | '10'>('6');
  const [pattern, setPattern] = useState<DrillConfig['pattern']>('random');
  const [selectedShots, setSelectedShots] = useState<ShotType[]>(['Drive', 'Cross-Court', 'Drop', 'Boast', 'Lob', 'Volley']);
  const [duration, setDuration] = useState(10);
  const [repsPerRound, setRepsPerRound] = useState(10);
  const [restDuration, setRestDuration] = useState(15);
  const [voiceSpeed, setVoiceSpeed] = useState<DrillConfig['voiceSpeed']>('natural');

  // pre-fill from routine if provided
  useEffect(() => {
    if (routine) {
      setDrillType(routine.drillType as any);
      setDifficulty(routine.difficulty as any);
      setCoverage(routine.coverage);
      setCourtSystem(routine.courtSystem);
      setPattern(routine.pattern as any);
      setSelectedShots(routine.shots as ShotType[]);
      setDuration(routine.duration);
      setRepsPerRound(routine.repsPerRound);
      setRestDuration(routine.restDuration);
      setVoiceSpeed(routine.voiceSpeed as any);
      // jump to final step for review
      setStep(5);
    }
  }, [routine]);

  const stepTitles = ['How do you want\nto train today?', 'Which areas of\nthe court?', 'Choose your\ncourt system', 'How should calls\nbe generated?', 'Which shots\nto include?', 'Configure\nYour Session'];

  function toggleShot(shot: ShotType) {
    setSelectedShots(prev =>
      prev.includes(shot) ? prev.filter(s => s !== shot) : [...prev, shot]
    );
  }

  function handleStart() {
    const config: DrillConfig = {
      drillType,
      courtSystem,
      coverage,
      pattern,
      difficulty,
      selectedShots: drillType === 'movement' ? [] : selectedShots,
      duration,
      repsPerRound,
      restDuration,
      voiceSpeed,
    };
    navigation.navigate('GetReady', { config });
  }

  function canProceed(): boolean {
    if (step === 4 && drillType !== 'movement' && selectedShots.length === 0) return false;
    return true;
  }

  const isLastStep = step === TOTAL_STEPS - 1;
  // skip shot step for movement-only
  const skipShotStep = drillType === 'movement';

  function handleNext() {
    if (isLastStep) { handleStart(); return; }
    let next = step + 1;
    if (next === 4 && skipShotStep) next = 5;
    setStep(next);
  }

  function handleBack() {
    if (step === 0) { navigation.goBack(); return; }
    let prev = step - 1;
    if (prev === 4 && skipShotStep) prev = 3;
    setStep(prev);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{step < 5 ? 'Setup Training' : 'Session Setup'}</Text>
      </View>

      {/* Progress bar */}
      <View style={styles.progressRow}>
        {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
          <View key={i} style={[styles.progressSeg, i <= step && styles.progressSegActive]} />
        ))}
      </View>
      <Text style={styles.stepLabel}>Step {step + 1} of {TOTAL_STEPS}</Text>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>{stepTitles[step]}</Text>

        {/* Step 0: Drill type */}
        {step === 0 && DRILL_TYPES.map(d => (
          <SelectCard
            key={d.key}
            icon={d.icon}
            title={d.title}
            desc={d.desc}
            selected={drillType === d.key}
            onPress={() => setDrillType(d.key as any)}
          />
        ))}

        {/* Step 1: Coverage */}
        {step === 1 && COVERAGES.map(c => (
          <SelectCard
            key={c.key}
            icon={c.icon}
            title={c.title}
            desc={c.desc}
            selected={coverage === c.key}
            onPress={() => setCoverage(c.key)}
          />
        ))}

        {/* Step 2: Court system */}
        {step === 2 && (
          <>
            <TouchableOpacity
              style={[styles.courtCard, courtSystem === '6' && styles.courtCardSelected6]}
              onPress={() => setCourtSystem('6')}
            >
              <View style={[styles.courtNum, courtSystem === '6' && { backgroundColor: Colors.primaryLight }]}>
                <Text style={[styles.courtNumText, courtSystem === '6' && { color: Colors.primary }]}>6</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.courtTitle, courtSystem === '6' && { color: Colors.white }]}>6-Point System</Text>
                <Text style={[styles.courtDesc, courtSystem === '6' && { color: 'rgba(255,255,255,0.7)' }]}>Front, middle, and back corners. Ideal for beginners & warm-ups.</Text>
              </View>
              {courtSystem === '6' && <Text style={styles.courtCheck}>✓</Text>}
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.courtCard, courtSystem === '10' && styles.courtCardSelected10]}
              onPress={() => setCourtSystem('10')}
            >
              <View style={[styles.courtNum, courtSystem === '10' && { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                <Text style={[styles.courtNumText, courtSystem === '10' && { color: Colors.white }]}>10</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.courtTitle, courtSystem === '10' && { color: Colors.white }]}>10-Point System</Text>
                <Text style={[styles.courtDesc, courtSystem === '10' && { color: 'rgba(255,255,255,0.7)' }]}>Advanced system with mid-court and short attacking positions.</Text>
              </View>
              {courtSystem === '10' && <Text style={styles.courtCheck}>✓</Text>}
            </TouchableOpacity>
          </>
        )}

        {/* Step 3: Pattern */}
        {step === 3 && PATTERNS.map(p => (
          <SelectCard
            key={p.key}
            icon={p.icon}
            title={p.title}
            desc={p.desc}
            selected={pattern === p.key}
            onPress={() => setPattern(p.key as any)}
          />
        ))}

        {/* Step 4: Shot selection */}
        {step === 4 && (
          <>
            <Text style={styles.selectedCount}>{selectedShots.length} selected</Text>
            <View style={styles.shotsGrid}>
              {ALL_SHOT_TYPES.map(shot => {
                const sel = selectedShots.includes(shot);
                const color = SHOT_COLORS[shot];
                return (
                  <TouchableOpacity
                    key={shot}
                    style={[styles.shotCard, { backgroundColor: sel ? color : Colors.greyLight }]}
                    onPress={() => toggleShot(shot)}
                  >
                    <View style={[styles.shotIconBox, { backgroundColor: sel ? 'rgba(255,255,255,0.25)' : Colors.white }]}>
                      <Text style={[styles.shotIconText, { color: sel ? Colors.white : color }]}>{SHOT_ICONS[shot]}</Text>
                    </View>
                    {sel && <Text style={styles.shotCheck}>✓</Text>}
                    <Text style={[styles.shotLabel, { color: sel ? Colors.white : Colors.greyMid }]}>{shot}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        )}

        {/* Step 5: Session config */}
        {step === 5 && (
          <>
            <ConfigSlider
              icon="⏱"
              label="Duration"
              value={`${duration} min`}
              color={Colors.blue}
              onIncrease={() => setDuration(d => Math.min(45, d + 5))}
              onDecrease={() => setDuration(d => Math.max(5, d - 5))}
            />
            <ConfigSlider
              icon="🔄"
              label="Reps per Round"
              value={`${repsPerRound} reps`}
              color={Colors.green}
              onIncrease={() => setRepsPerRound(r => Math.min(30, r + 2))}
              onDecrease={() => setRepsPerRound(r => Math.max(4, r - 2))}
            />
            <ConfigSlider
              icon="⏳"
              label="Rest Duration"
              value={`${restDuration} sec`}
              color={Colors.purple}
              onIncrease={() => setRestDuration(r => Math.min(60, r + 5))}
              onDecrease={() => setRestDuration(r => Math.max(5, r - 5))}
            />
            <View style={styles.voiceRow}>
              <Text style={styles.configLabel}>🎙 Voice Speed</Text>
              <Text style={styles.configValue}>{voiceSpeed.charAt(0).toUpperCase() + voiceSpeed.slice(1)}</Text>
            </View>
            <View style={styles.voiceBtns}>
              {(['slow', 'natural', 'explosive'] as const).map(v => (
                <TouchableOpacity
                  key={v}
                  style={[styles.voiceBtn, voiceSpeed === v && styles.voiceBtnActive]}
                  onPress={() => setVoiceSpeed(v)}
                >
                  <Text style={[styles.voiceBtnText, voiceSpeed === v && styles.voiceBtnTextActive]}>
                    {v.charAt(0).toUpperCase() + v.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Summary */}
            <View style={styles.summary}>
              <SummaryRow label="Drill Type" value={drillType.charAt(0).toUpperCase() + drillType.slice(1)} />
              <SummaryRow label="Difficulty" value={difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} />
              <SummaryRow label="Court" value={`${courtSystem}-Point`} />
              <SummaryRow label="Pattern" value={pattern.charAt(0).toUpperCase() + pattern.slice(1)} />
              {drillType !== 'movement' && <SummaryRow label="Shots" value={selectedShots.length > 0 ? `${selectedShots.length} selected` : 'All shots'} />}
            </View>
          </>
        )}

      </ScrollView>

      {/* Bottom CTA */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.nextBtn, !canProceed() && styles.nextBtnDisabled]}
          onPress={handleNext}
          disabled={!canProceed()}
        >
          <Text style={styles.nextBtnText}>
            {isLastStep ? '⚡  START TRAINING' : 'Next  →'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

function SelectCard({ icon, title, desc, selected, onPress }: {
  icon: string; title: string; desc: string; selected: boolean; onPress: () => void;
}) {
  return (
    <TouchableOpacity style={[styles.selectCard, selected && styles.selectCardSelected]} onPress={onPress}>
      <View style={[styles.selectIcon, selected && styles.selectIconSelected]}>
        <Text style={{ fontSize: 22 }}>{icon}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.selectTitle, selected && styles.selectTitleSelected]}>{title}</Text>
        <Text style={[styles.selectDesc, selected && styles.selectDescSelected]}>{desc}</Text>
      </View>
      {selected && <Text style={styles.selectCheck}>✓</Text>}
    </TouchableOpacity>
  );
}

function ConfigSlider({ icon, label, value, color, onIncrease, onDecrease }: {
  icon: string; label: string; value: string; color: string;
  onIncrease: () => void; onDecrease: () => void;
}) {
  return (
    <View style={styles.configCard}>
      <View style={styles.configTop}>
        <View style={[styles.configIcon, { backgroundColor: color + '20' }]}>
          <Text style={{ fontSize: 18 }}>{icon}</Text>
        </View>
        <Text style={styles.configLabel}>{label}</Text>
        <View style={[styles.configBadge, { backgroundColor: color + '20' }]}>
          <Text style={[styles.configValue, { color }]}>{value}</Text>
        </View>
      </View>
      <View style={styles.configBtns}>
        <TouchableOpacity style={styles.configBtn} onPress={onDecrease}>
          <Text style={styles.configBtnText}>−</Text>
        </TouchableOpacity>
        <View style={[styles.configBar, { backgroundColor: color + '30' }]}>
          <View style={[styles.configFill, { backgroundColor: color, width: '60%' }]} />
        </View>
        <TouchableOpacity style={styles.configBtn} onPress={onIncrease}>
          <Text style={styles.configBtnText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={styles.summaryValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  scrollView: { flex: 1, minHeight: 0 },
  header: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.primary, padding: Spacing.md, paddingTop: 8 },
  backBtn: { marginRight: 12, padding: 4 },
  backArrow: { fontSize: 22, color: Colors.white, fontWeight: '700' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: Colors.white },
  progressRow: { flexDirection: 'row', padding: Spacing.md, paddingBottom: 4, gap: 4 },
  progressSeg: { flex: 1, height: 4, borderRadius: 2, backgroundColor: Colors.greyLight },
  progressSegActive: { backgroundColor: Colors.primary },
  stepLabel: { fontSize: 12, color: Colors.grey, paddingHorizontal: Spacing.lg, marginBottom: 4 },
  scroll: { padding: Spacing.lg },
  title: { fontSize: 26, fontWeight: '800', color: Colors.black, marginBottom: 20, lineHeight: 34 },
  selectCard: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: Colors.greyLight, borderRadius: Radius.md, padding: 16, marginBottom: 12, backgroundColor: Colors.white },
  selectCardSelected: { borderColor: Colors.primary, backgroundColor: '#FFF7F0' },
  selectIcon: { width: 48, height: 48, borderRadius: Radius.sm, backgroundColor: Colors.offWhite, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  selectIconSelected: { backgroundColor: Colors.primaryLight + '40' },
  selectTitle: { fontSize: 16, fontWeight: '700', color: Colors.black, marginBottom: 3 },
  selectTitleSelected: { color: Colors.primary },
  selectDesc: { fontSize: 13, color: Colors.grey, lineHeight: 18 },
  selectDescSelected: { color: Colors.primaryDark },
  selectCheck: { fontSize: 20, color: Colors.primary, fontWeight: '700', marginLeft: 8 },
  courtCard: { flexDirection: 'row', alignItems: 'center', borderRadius: Radius.lg, padding: 18, marginBottom: 12, borderWidth: 1.5, borderColor: Colors.greyLight, backgroundColor: Colors.white },
  courtCardSelected6: { backgroundColor: '#FFF7F0', borderColor: Colors.primary },
  courtCardSelected10: { backgroundColor: Colors.blue, borderColor: Colors.blue },
  courtNum: { width: 52, height: 52, borderRadius: Radius.md, backgroundColor: Colors.offWhite, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  courtNumText: { fontSize: 22, fontWeight: '900', color: Colors.primary },
  courtTitle: { fontSize: 17, fontWeight: '700', color: Colors.black, marginBottom: 4 },
  courtDesc: { fontSize: 13, color: Colors.grey, lineHeight: 18 },
  courtCheck: { fontSize: 22, color: Colors.white, fontWeight: '700', marginLeft: 8 },
  selectedCount: { fontSize: 14, fontWeight: '700', color: Colors.primary, marginBottom: 14 },
  shotsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  shotCard: { width: '47%', borderRadius: Radius.md, padding: 14, flexDirection: 'row', alignItems: 'center' },
  shotIconBox: { width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginRight: 8 },
  shotIconText: { fontSize: 16, fontWeight: '700' },
  shotCheck: { position: 'absolute', top: 8, right: 8, fontSize: 14, color: Colors.white, fontWeight: '700' },
  shotLabel: { fontSize: 13, fontWeight: '700', flex: 1 },
  configCard: { borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.greyLight, padding: 16, marginBottom: 12 },
  configTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  configIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  configLabel: { fontSize: 15, fontWeight: '700', color: Colors.black, flex: 1 },
  configBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: Radius.full },
  configValue: { fontSize: 14, fontWeight: '700' },
  configBtns: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  configBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.offWhite, justifyContent: 'center', alignItems: 'center' },
  configBtnText: { fontSize: 20, fontWeight: '700', color: Colors.black },
  configBar: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden' },
  configFill: { height: '100%', borderRadius: 3 },
  voiceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, marginBottom: 10 },
  voiceBtns: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  voiceBtn: { flex: 1, padding: 14, borderRadius: Radius.md, borderWidth: 1.5, borderColor: Colors.greyLight, alignItems: 'center' },
  voiceBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  voiceBtnText: { fontSize: 14, fontWeight: '700', color: Colors.greyMid },
  voiceBtnTextActive: { color: Colors.white },
  summary: { backgroundColor: Colors.offWhite, borderRadius: Radius.md, padding: 16, marginTop: 4 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.greyLight },
  summaryLabel: { fontSize: 14, color: Colors.greyMid },
  summaryValue: { fontSize: 14, fontWeight: '700', color: Colors.black },
  footer: { padding: Spacing.lg, backgroundColor: Colors.white, borderTopWidth: 1, borderTopColor: Colors.greyLight },
  nextBtn: { backgroundColor: Colors.primary, borderRadius: Radius.full, padding: 18, alignItems: 'center' },
  nextBtnDisabled: { backgroundColor: Colors.greyLight },
  nextBtnText: { color: Colors.white, fontSize: 17, fontWeight: '800', letterSpacing: 0.5 },
});
