import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, StatusBar, SafeAreaView,
} from 'react-native';
import { Colors, Spacing, Radius } from '../theme';

const TABS = ['Guides', 'Videos', 'Articles', 'Tips'];

const CONTENT = {
  Guides: [
    { id: '1', emoji: '🎾', tag: 'BEGINNER', title: '6-Point Ghosting — The Complete Guide', desc: 'Master the 6 standard court positions and build your T-recovery habit from day one.', readTime: '5 min read', color: Colors.blue },
    { id: '2', emoji: '🏃', tag: 'FOOTWORK', title: 'T-Recovery: The Secret to Great Movement', desc: 'Why recovering to the T after every shot is the single most important habit in squash.', readTime: '4 min read', color: Colors.green },
    { id: '3', emoji: '⚡', tag: 'ADVANCED', title: '10-Point Court — Full Movement System', desc: 'Expand to 10 positions for realistic match-speed ghosting and elite movement patterns.', readTime: '7 min read', color: Colors.purple },
    { id: '4', emoji: '📊', tag: 'TACTICS', title: 'The Poached Egg Model', desc: 'Understand your court position as Yolk (attack), Egg White (rally), or Toast (defence).', readTime: '6 min read', color: Colors.amber },
  ],
  Videos: [
    { id: '5', emoji: '▶️', tag: 'DRILL', title: '6-Point Ghosting Drill — Demonstration', desc: 'Watch a full 6-point ghosting session with correct footwork and recovery technique.', readTime: '2:45', color: Colors.primary },
    { id: '6', emoji: '▶️', tag: 'TECHNIQUE', title: 'Forehand Drive — Step by Step', desc: 'Break down the forehand drive with slow-motion analysis of elite players.', readTime: '3:12', color: Colors.blue },
    { id: '7', emoji: '▶️', tag: 'FITNESS', title: 'High-Intensity Ghosting for Matches', desc: 'Explosive 10-point ghosting routine to prepare for 5-game matches.', readTime: '5:30', color: Colors.red },
  ],
  Articles: [
    { id: '8', emoji: '📝', tag: 'SPEED & AGILITY', title: 'Preparing for Five-Game Matches with High-Intensity Ghosting', desc: 'High-intensity ghosting helps prepare players for five-game matches by improving repeated sprint endurance.', readTime: '8 min read', color: Colors.green },
    { id: '9', emoji: '📝', tag: 'MENTAL GAME', title: 'Visualisation Techniques for Squash', desc: 'How mental rehearsal during ghost training translates to real match improvement.', readTime: '6 min read', color: Colors.purple },
    { id: '10', emoji: '📝', tag: 'NUTRITION', title: 'Pre-Match Meal Timing for Squash Players', desc: 'What to eat, when to eat, and how to stay hydrated through a tournament.', readTime: '5 min read', color: Colors.amber },
  ],
  Tips: [
    { id: '11', emoji: '💡', tag: 'DAILY TIP', title: 'Keep Your Racket Up Between Shots', desc: 'A racket held too low slows your swing preparation time significantly.', readTime: 'Quick tip', color: Colors.primary },
    { id: '12', emoji: '💡', tag: 'RECOVERY', title: 'The 2:1 Work-Rest Ratio', desc: 'For high-intensity ghosting sets, rest half the time you worked to maintain quality.', readTime: 'Quick tip', color: Colors.blue },
    { id: '13', emoji: '💡', tag: 'WARM UP', title: 'Dynamic Warm-Up Before Ghosting', desc: 'Leg swings, lateral shuffles, and ghost lunges — activate before you accelerate.', readTime: 'Quick tip', color: Colors.green },
    { id: '14', emoji: '💡', tag: 'INJURY PREVENTION', title: 'Ankle Stability Exercises for Court Movement', desc: 'Prevent the most common squash injury with 5-minute daily ankle work.', readTime: 'Quick tip', color: Colors.amber },
    { id: '15', emoji: '💡', tag: 'GENERAL', title: 'Consistency Over Intensity Every Time', desc: 'Three moderate sessions per week beats one brutal one. Build the habit first.', readTime: 'Quick tip', color: Colors.purple },
  ],
};

export default function LibraryScreen() {
  const [activeTab, setActiveTab] = useState('Guides');

  const items = CONTENT[activeTab as keyof typeof CONTENT] || [];

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Library</Text>
        <Text style={styles.headerSubtitle}>Learn technique, tactics & training science</Text>
      </View>

      {/* Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsScroll} contentContainerStyle={styles.tabsContent}>
        {TABS.map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {items.map(item => (
          <TouchableOpacity key={item.id} style={styles.card} activeOpacity={0.8}>
            <View style={[styles.cardAccent, { backgroundColor: item.color }]} />
            <View style={styles.cardContent}>
              <View style={styles.cardTop}>
                <View style={[styles.tagBadge, { backgroundColor: item.color + '20' }]}>
                  <Text style={[styles.tagText, { color: item.color }]}>{item.tag}</Text>
                </View>
                <Text style={styles.readTime}>{item.readTime}</Text>
              </View>
              <View style={styles.cardMain}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.cardDesc} numberOfLines={2}>{item.desc}</Text>
                </View>
                <Text style={styles.emoji}>{item.emoji}</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  scrollView: { flex: 1, minHeight: 0 },
  header: { padding: Spacing.lg, paddingBottom: 8 },
  headerTitle: { fontSize: 28, fontWeight: '900', color: Colors.black },
  headerSubtitle: { fontSize: 14, color: Colors.grey, marginTop: 4 },
  tabsScroll: { maxHeight: 52 },
  tabsContent: { paddingHorizontal: Spacing.md, gap: 8, paddingVertical: 8 },
  tab: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: Radius.full, backgroundColor: Colors.offWhite },
  tabActive: { backgroundColor: Colors.primary },
  tabText: { fontSize: 14, fontWeight: '600', color: Colors.greyMid },
  tabTextActive: { color: Colors.white },
  scroll: { padding: Spacing.md },
  card: {
    backgroundColor: Colors.white, borderRadius: Radius.lg, marginBottom: 12,
    flexDirection: 'row',
    shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 10, elevation: 2,
    overflow: 'hidden',
  },
  cardAccent: { width: 5 },
  cardContent: { flex: 1, padding: 16 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  tagBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: Radius.sm },
  tagText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  readTime: { fontSize: 12, color: Colors.grey },
  cardMain: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  cardTitle: { fontSize: 15, fontWeight: '800', color: Colors.black, marginBottom: 4, lineHeight: 20 },
  cardDesc: { fontSize: 13, color: Colors.grey, lineHeight: 18 },
  emoji: { fontSize: 32, marginTop: -4 },
});
