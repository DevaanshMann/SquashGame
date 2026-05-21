import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, StatusBar, SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/types';
import { Colors, Spacing, Radius } from '../theme';
import { updateProfile } from '../store/userStore';

type Nav = StackNavigationProp<RootStackParamList, 'Onboarding'>;

const SKILL_LEVELS = [
  { key: 'beginner',     label: 'Beginner',     desc: 'New to squash' },
  { key: 'intermediate', label: 'Intermediate', desc: '1–3 years experience' },
  { key: 'advanced',     label: 'Advanced',     desc: '3–5 years experience' },
  { key: 'elite',        label: 'Elite',        desc: 'Competitive player' },
  { key: 'pro',          label: 'Pro',          desc: 'Professional level' },
];

const GOALS = [
  { key: 'fitness',    label: '🏃 Fitness',       desc: 'Cardio & conditioning' },
  { key: 'footwork',   label: '👟 Footwork',      desc: 'Movement & positioning' },
  { key: 'match',      label: '🏆 Match Ready',   desc: 'Match preparation' },
  { key: 'speed',      label: '⚡ Speed',         desc: 'Reaction & agility' },
];

export default function OnboardingScreen() {
  const navigation = useNavigation<Nav>();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [skill, setSkill] = useState('beginner');
  const [goal, setGoal] = useState('fitness');
  const [hand, setHand] = useState<'left' | 'right'>('right');
  const [voice, setVoice] = useState<'male' | 'female'>('female');

  async function handleFinish() {
    await updateProfile({
      name,
      skillLevel: skill as any,
      trainingGoal: goal,
      dominantHand: hand,
      voiceGender: voice,
      onboardingComplete: true,
    });
    navigation.replace('MainTabs');
  }

  function handleSkip() {
    navigation.replace('MainTabs');
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />

      {/* Progress dots */}
      <View style={styles.dotsRow}>
        {[0, 1, 2].map(i => (
          <View key={i} style={[styles.dot, step === i && styles.dotActive]} />
        ))}
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {step === 0 && (
          <View>
            <Text style={styles.title}>What's your skill level?</Text>
            <Text style={styles.subtitle}>We'll personalise your training</Text>
            {SKILL_LEVELS.map(s => (
              <TouchableOpacity
                key={s.key}
                style={[styles.card, skill === s.key && styles.cardSelected]}
                onPress={() => setSkill(s.key)}
              >
                <Text style={[styles.cardTitle, skill === s.key && styles.cardTitleSelected]}>{s.label}</Text>
                <Text style={[styles.cardDesc, skill === s.key && styles.cardDescSelected]}>{s.desc}</Text>
                {skill === s.key && <Text style={styles.check}>✓</Text>}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {step === 1 && (
          <View>
            <Text style={styles.title}>What's your training goal?</Text>
            <Text style={styles.subtitle}>Choose your primary focus</Text>
            {GOALS.map(g => (
              <TouchableOpacity
                key={g.key}
                style={[styles.card, goal === g.key && styles.cardSelected]}
                onPress={() => setGoal(g.key)}
              >
                <Text style={[styles.cardTitle, goal === g.key && styles.cardTitleSelected]}>{g.label}</Text>
                <Text style={[styles.cardDesc, goal === g.key && styles.cardDescSelected]}>{g.desc}</Text>
                {goal === g.key && <Text style={styles.check}>✓</Text>}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {step === 2 && (
          <View>
            <Text style={styles.title}>Final setup</Text>
            <Text style={styles.subtitle}>A couple more preferences</Text>

            <Text style={styles.sectionLabel}>Dominant Hand</Text>
            <View style={styles.toggleRow}>
              {(['right', 'left'] as const).map(h => (
                <TouchableOpacity
                  key={h}
                  style={[styles.toggleBtn, hand === h && styles.toggleBtnActive]}
                  onPress={() => setHand(h)}
                >
                  <Text style={[styles.toggleText, hand === h && styles.toggleTextActive]}>
                    {h === 'right' ? '✋ Right' : '🤚 Left'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionLabel}>Voice Type</Text>
            <View style={styles.toggleRow}>
              {(['female', 'male'] as const).map(v => (
                <TouchableOpacity
                  key={v}
                  style={[styles.toggleBtn, voice === v && styles.toggleBtnActive]}
                  onPress={() => setVoice(v)}
                >
                  <Text style={[styles.toggleText, voice === v && styles.toggleTextActive]}>
                    {v === 'female' ? '👩 Female' : '👨 Male'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        {step < 2 ? (
          <TouchableOpacity style={styles.nextBtn} onPress={() => setStep(step + 1)}>
            <Text style={styles.nextBtnText}>Next →</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.nextBtn} onPress={handleFinish}>
            <Text style={styles.nextBtnText}>Start Training ⚡</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity onPress={handleSkip} style={styles.skipBtn}>
          <Text style={styles.skipText}>Skip for now</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  scrollView: { flex: 1, minHeight: 0 },
  scroll: { padding: Spacing.lg },
  dotsRow: { flexDirection: 'row', justifyContent: 'center', paddingTop: 16, gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.greyLight },
  dotActive: { backgroundColor: Colors.primary, width: 24 },
  title: { fontSize: 28, fontWeight: '800', color: Colors.black, marginBottom: 8, marginTop: 16 },
  subtitle: { fontSize: 16, color: Colors.greyMid, marginBottom: 24 },
  card: {
    borderWidth: 1.5, borderColor: Colors.greyLight, borderRadius: Radius.md,
    padding: 16, marginBottom: 12, flexDirection: 'row',
    alignItems: 'center', backgroundColor: Colors.white,
  },
  cardSelected: { borderColor: Colors.primary, backgroundColor: '#FFF7F0' },
  cardTitle: { fontSize: 16, fontWeight: '700', color: Colors.black, flex: 1 },
  cardTitleSelected: { color: Colors.primary },
  cardDesc: { fontSize: 13, color: Colors.grey, flex: 2 },
  cardDescSelected: { color: Colors.primaryDark },
  check: { fontSize: 18, color: Colors.primary, fontWeight: '700' },
  sectionLabel: { fontSize: 14, fontWeight: '700', color: Colors.greyMid, marginBottom: 10, marginTop: 16, textTransform: 'uppercase', letterSpacing: 1 },
  toggleRow: { flexDirection: 'row', gap: 12 },
  toggleBtn: { flex: 1, padding: 14, borderRadius: Radius.md, borderWidth: 1.5, borderColor: Colors.greyLight, alignItems: 'center' },
  toggleBtnActive: { borderColor: Colors.primary, backgroundColor: '#FFF7F0' },
  toggleText: { fontSize: 15, fontWeight: '600', color: Colors.greyMid },
  toggleTextActive: { color: Colors.primary },
  footer: { padding: Spacing.lg, backgroundColor: Colors.white, borderTopWidth: 1, borderTopColor: Colors.greyLight },
  nextBtn: { backgroundColor: Colors.black, borderRadius: Radius.full, padding: 18, alignItems: 'center' },
  nextBtnText: { color: Colors.white, fontSize: 17, fontWeight: '700' },
  skipBtn: { alignItems: 'center', padding: 12 },
  skipText: { color: Colors.grey, fontSize: 14 },
});
