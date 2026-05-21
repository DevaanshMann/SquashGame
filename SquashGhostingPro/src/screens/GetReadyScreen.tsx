import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, StatusBar } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/types';
import { Colors } from '../theme';
import { speak } from '../engine/voiceEngine';

type Nav = StackNavigationProp<RootStackParamList, 'GetReady'>;
type Route = RouteProp<RootStackParamList, 'GetReady'>;

export default function GetReadyScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { config } = route.params;

  const [count, setCount] = useState(3);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    speak('Get ready. Move to the T.');
  }, []);

  useEffect(() => {
    if (count <= 0) {
      navigation.replace('ActiveTraining', { config });
      return;
    }

    Animated.sequence([
      Animated.parallel([
        Animated.timing(scaleAnim, { toValue: 1.3, duration: 200, useNativeDriver: true }),
        Animated.timing(opacityAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(scaleAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(opacityAnim, { toValue: 0.6, duration: 600, useNativeDriver: true }),
      ]),
    ]).start();

    const timer = setTimeout(() => setCount(c => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [count]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <Text style={styles.label}>GET READY</Text>
      <Animated.View style={[styles.circle, { transform: [{ scale: scaleAnim }], opacity: opacityAnim }]}>
        <Text style={styles.countText}>{count > 0 ? count : '🎾'}</Text>
      </Animated.View>
      <Text style={styles.hint}>Move to the T</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center' },
  label: { fontSize: 18, fontWeight: '700', color: 'rgba(255,255,255,0.7)', letterSpacing: 4, marginBottom: 48 },
  circle: {
    width: 180, height: 180, borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 3, borderColor: 'rgba(255,255,255,0.4)',
    justifyContent: 'center', alignItems: 'center',
  },
  countText: { fontSize: 80, fontWeight: '900', color: Colors.white },
  hint: { fontSize: 16, color: 'rgba(255,255,255,0.7)', marginTop: 48 },
});
