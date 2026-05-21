import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, StatusBar,
  SafeAreaView, Animated, Modal, Dimensions,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/types';
import { Colors, Radius, Spacing } from '../theme';
import { generateCall, getTimingConfig, formatTime, DrillCall } from '../engine/drillEngine';
import { speak, stopSpeech, setVoiceRate, VOICE_RATES } from '../engine/voiceEngine';
import CourtView from '../components/CourtView';
import { PositionCode } from '../data/positions';
import { saveSession } from '../store/userStore';

type Nav = StackNavigationProp<RootStackParamList, 'ActiveTraining'>;
type Route = RouteProp<RootStackParamList, 'ActiveTraining'>;

type Phase = 'active' | 'rest' | 'paused';

const SCREEN_W = Dimensions.get('window').width;

export default function ActiveTrainingScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { config } = route.params;

  const totalSeconds = config.duration * 60;
  const timing = getTimingConfig(config);

  const [phase, setPhase] = useState<Phase>('active');
  const [timeLeft, setTimeLeft] = useState(totalSeconds);
  const [restLeft, setRestLeft] = useState(config.restDuration);
  const [moves, setMoves] = useState(0);
  const [repCount, setRepCount] = useState(0);
  const [currentCall, setCurrentCall] = useState<DrillCall | null>(null);
  const [lastPosition, setLastPosition] = useState<PositionCode | undefined>();
  const [showEndModal, setShowEndModal] = useState(false);

  const phaseRef = useRef<Phase>('active');
  const timeLeftRef = useRef(totalSeconds);
  const restLeftRef = useRef(config.restDuration);
  const repRef = useRef(0);
  const callTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mainTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const restTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const instructionOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setVoiceRate(VOICE_RATES[config.voiceSpeed] || 0.9);
    startMainTimer();
    scheduleNextCall();
    return () => cleanup();
  }, []);

  function cleanup() {
    if (mainTimerRef.current) clearInterval(mainTimerRef.current);
    if (restTimerRef.current) clearInterval(restTimerRef.current);
    if (callTimerRef.current) clearTimeout(callTimerRef.current);
    stopSpeech();
  }

  function startMainTimer() {
    mainTimerRef.current = setInterval(() => {
      if (phaseRef.current === 'paused') return;
      timeLeftRef.current -= 1;
      setTimeLeft(timeLeftRef.current);

      if (timeLeftRef.current <= 0) {
        handleSessionEnd();
      }
    }, 1000);
  }

  function scheduleNextCall() {
    if (callTimerRef.current) clearTimeout(callTimerRef.current);
    callTimerRef.current = setTimeout(() => {
      if (phaseRef.current !== 'active') {
        scheduleNextCall();
        return;
      }
      fireNextCall();
    }, timing.callInterval);
  }

  function fireNextCall() {
    const call = generateCall(config, lastPosition);
    setCurrentCall(call);
    setLastPosition(call.position);
    setMoves(m => m + 1);

    repRef.current += 1;
    setRepCount(repRef.current);

    // Animate instruction banner
    instructionOpacity.setValue(0);
    Animated.timing(instructionOpacity, { toValue: 1, duration: 200, useNativeDriver: true }).start();

    // Speak
    speak(call.voiceText);

    // Check if rest is due
    if (repRef.current > 0 && repRef.current % config.repsPerRound === 0) {
      setTimeout(() => startRest(), timing.callInterval * 0.8);
    } else {
      scheduleNextCall();
    }
  }

  function startRest() {
    phaseRef.current = 'rest';
    setPhase('rest');
    restLeftRef.current = config.restDuration;
    setRestLeft(config.restDuration);

    speak(`Rest. ${config.restDuration} seconds.`);

    if (restTimerRef.current) clearInterval(restTimerRef.current);
    restTimerRef.current = setInterval(() => {
      restLeftRef.current -= 1;
      setRestLeft(restLeftRef.current);
      if (restLeftRef.current <= 0) {
        endRest();
      }
    }, 1000);
  }

  function endRest() {
    if (restTimerRef.current) clearInterval(restTimerRef.current);
    phaseRef.current = 'active';
    setPhase('active');
    speak('Back to it. Let\'s go!');
    setTimeout(() => scheduleNextCall(), 1500);
  }

  function skipRest() {
    if (restTimerRef.current) clearInterval(restTimerRef.current);
    endRest();
  }

  function togglePause() {
    if (phaseRef.current === 'paused') {
      phaseRef.current = 'active';
      setPhase('active');
      speak('Resuming.');
      scheduleNextCall();
    } else {
      if (callTimerRef.current) clearTimeout(callTimerRef.current);
      stopSpeech();
      phaseRef.current = 'paused';
      setPhase('paused');
    }
  }

  function handleSessionEnd() {
    cleanup();
    const completionPct = Math.min(100, Math.round((moves / Math.max(1, config.repsPerRound)) * 10));
    saveSession({
      id: Date.now().toString(),
      date: new Date().toISOString(),
      drillType: config.drillType,
      duration: config.duration,
      moves,
      completionPct,
      intensity: config.difficulty,
    });
    navigation.replace('SessionSummary', {
      moves,
      duration: config.duration,
      completionPct,
      config,
    });
  }

  function handleEndPressed() {
    setShowEndModal(true);
    if (callTimerRef.current) clearTimeout(callTimerRef.current);
    stopSpeech();
  }

  const progressPct = ((totalSeconds - timeLeft) / totalSeconds) * 100;
  const posCode = currentCall?.position;
  const shotLabel = currentCall?.shot?.label || '';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.black} />
      <SafeAreaView style={{ flex: 1 }}>

        {/* Timer row */}
        <View style={styles.timerRow}>
          <View style={styles.timerLeft}>
            <Text style={styles.timerIcon}>⏱</Text>
            <View>
              <Text style={styles.timerValue}>{formatTime(timeLeft)}</Text>
              <Text style={styles.timerLabel}>remaining</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.difficultyBadge}>
            <Text style={styles.difficultyText}>
              {config.difficulty.charAt(0).toUpperCase() + config.difficulty.slice(1)}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Progress bar */}
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
        </View>

        {/* Instruction banner */}
        {phase !== 'rest' && currentCall && (
          <Animated.View style={[styles.instructionBanner, { opacity: instructionOpacity }]}>
            <Text style={styles.instructionText} numberOfLines={2}>
              {currentCall.displayText}
            </Text>
          </Animated.View>
        )}

        {/* Rest overlay */}
        {phase === 'rest' && (
          <View style={styles.restBanner}>
            <Text style={styles.restLabel}>REST</Text>
            <Text style={styles.restCount}>{restLeft}s</Text>
          </View>
        )}

        {/* Stats mini row */}
        <View style={styles.statsRow}>
          <MiniStat icon="🏃" value={String(moves)} label="Moves" />
          <MiniStat icon="🎯" value={posCode || '—'} label="Position" />
          <MiniStat
            icon="🎾"
            value={shotLabel ? shotLabel.split(' ').slice(-1)[0] : '—'}
            label="Shot"
          />
        </View>

        {/* Court visual */}
        <View style={styles.courtContainer}>
          <CourtView
            activePosition={currentCall?.position}
            courtSystem={config.courtSystem}
            width={SCREEN_W - 32}
            height={(SCREEN_W - 32) * 1.12}
          />

          {/* Paused overlay */}
          {phase === 'paused' && (
            <View style={styles.pausedOverlay}>
              <Text style={styles.pausedText}>PAUSED</Text>
              <Text style={styles.pausedHint}>Tap Resume to continue</Text>
            </View>
          )}
        </View>

        {/* Bottom controls */}
        <View style={styles.controls}>
          <TouchableOpacity style={styles.endBtn} onPress={handleEndPressed}>
            <Text style={styles.endBtnText}>END</Text>
          </TouchableOpacity>

          {phase === 'rest' ? (
            <TouchableOpacity style={styles.pauseBtn} onPress={skipRest}>
              <Text style={styles.pauseBtnText}>⏭  SKIP REST</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.pauseBtn} onPress={togglePause}>
              <Text style={styles.pauseBtnText}>
                {phase === 'paused' ? '▶  RESUME' : '⏸  PAUSE'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </SafeAreaView>

      {/* End session modal */}
      <Modal visible={showEndModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>End Session?</Text>
            <Text style={styles.modalBody}>
              You've completed {moves} moves. End the session and see your summary?
            </Text>
            <TouchableOpacity style={styles.modalConfirm} onPress={handleSessionEnd}>
              <Text style={styles.modalConfirmText}>Yes, End Session</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalCancel}
              onPress={() => {
                setShowEndModal(false);
                if (phaseRef.current !== 'paused') scheduleNextCall();
              }}
            >
              <Text style={styles.modalCancelText}>Keep Going</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function MiniStat({ icon, value, label }: { icon: string; value: string; label: string }) {
  return (
    <View style={styles.miniStat}>
      <Text style={{ fontSize: 12 }}>{icon}</Text>
      <Text style={styles.miniStatValue} numberOfLines={1}>{value}</Text>
      <Text style={styles.miniStatLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.black },
  timerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.md, paddingBottom: 8 },
  timerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  timerIcon: { fontSize: 24 },
  timerValue: { fontSize: 32, fontWeight: '900', color: Colors.white, letterSpacing: -1 },
  timerLabel: { fontSize: 11, color: Colors.grey, marginTop: -2 },
  difficultyBadge: { backgroundColor: Colors.blue, paddingHorizontal: 14, paddingVertical: 6, borderRadius: Radius.full },
  difficultyText: { color: Colors.white, fontSize: 13, fontWeight: '700' },
  progressBar: { height: 3, backgroundColor: Colors.darkBorder, marginHorizontal: Spacing.md },
  progressFill: { height: 3, backgroundColor: Colors.primary },
  instructionBanner: {
    backgroundColor: 'rgba(249,115,22,0.15)',
    borderRadius: Radius.md,
    marginHorizontal: Spacing.md,
    marginTop: 10,
    padding: 14,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  instructionText: { fontSize: 16, fontWeight: '700', color: Colors.white, lineHeight: 22 },
  restBanner: {
    backgroundColor: '#1A2A1A',
    borderRadius: Radius.md,
    marginHorizontal: Spacing.md,
    marginTop: 10,
    padding: 14,
    borderLeftWidth: 4,
    borderLeftColor: Colors.green,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  restLabel: { fontSize: 16, fontWeight: '800', color: Colors.green },
  restCount: { fontSize: 28, fontWeight: '900', color: Colors.green },
  statsRow: { flexDirection: 'row', paddingHorizontal: Spacing.md, paddingVertical: 8, gap: 8 },
  miniStat: { flex: 1, backgroundColor: Colors.darkCard, borderRadius: Radius.sm, padding: 10, alignItems: 'center', flexDirection: 'column' },
  miniStatValue: { fontSize: 15, fontWeight: '800', color: Colors.white, marginTop: 2 },
  miniStatLabel: { fontSize: 10, color: Colors.grey, marginTop: 1 },
  courtContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  pausedOverlay: {
    position: 'absolute', top: 0, left: 16, right: 16, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 12,
    justifyContent: 'center', alignItems: 'center',
  },
  pausedText: { fontSize: 32, fontWeight: '900', color: Colors.white, letterSpacing: 4 },
  pausedHint: { fontSize: 14, color: Colors.grey, marginTop: 8 },
  controls: { flexDirection: 'row', padding: Spacing.md, gap: 12, paddingBottom: 20 },
  endBtn: {
    backgroundColor: '#3A0A0A',
    borderRadius: Radius.full,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderWidth: 1,
    borderColor: Colors.red,
  },
  endBtnText: { color: Colors.red, fontSize: 15, fontWeight: '800', letterSpacing: 1 },
  pauseBtn: { flex: 1, backgroundColor: Colors.darkCard, borderRadius: Radius.full, padding: 16, alignItems: 'center' },
  pauseBtnText: { color: Colors.white, fontSize: 15, fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center', padding: Spacing.lg },
  modalCard: { backgroundColor: Colors.dark, borderRadius: Radius.lg, padding: Spacing.lg, width: '100%' },
  modalTitle: { fontSize: 22, fontWeight: '800', color: Colors.white, marginBottom: 10 },
  modalBody: { fontSize: 15, color: Colors.grey, marginBottom: 24, lineHeight: 22 },
  modalConfirm: { backgroundColor: Colors.red, borderRadius: Radius.full, padding: 16, alignItems: 'center', marginBottom: 10 },
  modalConfirmText: { color: Colors.white, fontSize: 16, fontWeight: '700' },
  modalCancel: { padding: 14, alignItems: 'center' },
  modalCancelText: { color: Colors.primary, fontSize: 15, fontWeight: '600' },
});
