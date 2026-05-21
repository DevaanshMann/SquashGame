import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';
import Svg, {
  Rect, Line, Ellipse, Path, Defs, LinearGradient, Stop,
  Circle, Text as SvgText, G,
} from 'react-native-svg';
import { PositionCode, POSITIONS, TEN_POINT, SIX_POINT } from '../data/positions';
import { Colors } from '../theme';

interface Props {
  activePosition?: PositionCode;
  courtSystem?: '6' | '10';
  width?: number;
  height?: number;
}

const SCREEN_W = Dimensions.get('window').width;
const DEFAULT_W = SCREEN_W - 32;
const DEFAULT_H = DEFAULT_W * 1.15;

// Perspective transform for court points
// Maps normalized (x, y) 0-1 to pixel coords in a trapezoid perspective view
function perspectivePoint(
  nx: number, ny: number,
  W: number, H: number
): { px: number; py: number } {
  // Vanishing point effect: court narrows toward top
  const topWidth = W * 0.38;
  const bottomWidth = W * 0.88;
  const topY = H * 0.06;
  const bottomY = H * 0.97;

  // Interpolate width at this y
  const t = ny;
  const rowWidth = topWidth + (bottomWidth - topWidth) * t;
  const rowY = topY + (bottomY - topY) * t;
  const rowLeft = W / 2 - rowWidth / 2;

  const px = rowLeft + nx * rowWidth;
  const py = rowY;
  return { px, py };
}

export default function CourtView({ activePosition, courtSystem = '6', width = DEFAULT_W, height = DEFAULT_H }: Props) {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.4, duration: 600, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [activePosition]);

  const W = width;
  const H = height;

  // Court geometry in perspective
  const topLeft  = perspectivePoint(0, 0, W, H);
  const topRight = perspectivePoint(1, 0, W, H);
  const botLeft  = perspectivePoint(0, 1, W, H);
  const botRight = perspectivePoint(1, 1, W, H);

  // Service line (at y=0.58 approximately)
  const svcLeft  = perspectivePoint(0, 0.56, W, H);
  const svcRight = perspectivePoint(1, 0.56, W, H);

  // Half court line
  const halfTop = perspectivePoint(0.5, 0.56, W, H);
  const halfBot = perspectivePoint(0.5, 1, W, H);

  // Short line (at y=0.56 of back portion)
  const shortLeft  = perspectivePoint(0, 0.56, W, H);
  const shortRight = perspectivePoint(1, 0.56, W, H);

  // Front wall lines
  const wallTop   = perspectivePoint(0, 0, W, H);
  const wallRight = perspectivePoint(1, 0, W, H);

  const positions = courtSystem === '10' ? TEN_POINT : SIX_POINT;

  return (
    <View style={[styles.container, { width: W, height: H }]}>
      <Svg width={W} height={H}>
        <Defs>
          {/* Floor wood gradient */}
          <LinearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#D4A96A" stopOpacity="1" />
            <Stop offset="0.5" stopColor="#C49258" stopOpacity="1" />
            <Stop offset="1" stopColor="#B88040" stopOpacity="1" />
          </LinearGradient>
          {/* Wall gradient */}
          <LinearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#F8EDD8" stopOpacity="1" />
            <Stop offset="1" stopColor="#EDD9B0" stopOpacity="1" />
          </LinearGradient>
          {/* Ceiling gradient */}
          <LinearGradient id="ceil" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#E8E0D0" stopOpacity="1" />
            <Stop offset="1" stopColor="#F8EDD8" stopOpacity="1" />
          </LinearGradient>
        </Defs>

        {/* Ceiling */}
        <Path
          d={`M 0 0 L ${W} 0 L ${topRight.px} ${topRight.py} L ${topLeft.px} ${topLeft.py} Z`}
          fill="url(#ceil)"
        />

        {/* Left wall */}
        <Path
          d={`M 0 0 L ${topLeft.px} ${topLeft.py} L ${botLeft.px} ${botLeft.py} L 0 ${H} Z`}
          fill="#DDD5C0"
        />

        {/* Right wall */}
        <Path
          d={`M ${W} 0 L ${topRight.px} ${topRight.py} L ${botRight.px} ${botRight.py} L ${W} ${H} Z`}
          fill="#D8D0BC"
        />

        {/* Floor */}
        <Path
          d={`M ${topLeft.px} ${topLeft.py} L ${topRight.px} ${topRight.py} L ${botRight.px} ${botRight.py} L ${botLeft.px} ${botLeft.py} Z`}
          fill="url(#floor)"
        />

        {/* Front wall */}
        <Path
          d={`M ${topLeft.px} ${topLeft.py} L ${topRight.px} ${topRight.py} L ${topRight.px} ${topRight.py + 18} L ${topLeft.px} ${topLeft.py + 18} Z`}
          fill="url(#wall)"
        />

        {/* Out line (top of front wall) */}
        <Line x1={topLeft.px} y1={topLeft.py} x2={topRight.px} y2={topRight.py} stroke={Colors.courtLine} strokeWidth={2.5} />

        {/* Service line on front wall */}
        {(() => {
          const sl  = perspectivePoint(0, 0, W, H);
          const sr  = perspectivePoint(1, 0, W, H);
          const sl2 = { px: sl.px, py: sl.py + 10 };
          const sr2 = { px: sr.px, py: sr.py + 10 };
          return <Line x1={sl2.px} y1={sl2.py} x2={sr2.px} y2={sr2.py} stroke={Colors.courtLine} strokeWidth={1.5} />;
        })()}

        {/* Court boundary lines */}
        <Line x1={topLeft.px}  y1={topLeft.py}  x2={botLeft.px}  y2={botLeft.py}  stroke={Colors.courtLine} strokeWidth={2} />
        <Line x1={topRight.px} y1={topRight.py} x2={botRight.px} y2={botRight.py} stroke={Colors.courtLine} strokeWidth={2} />
        <Line x1={botLeft.px}  y1={botLeft.py}  x2={botRight.px} y2={botRight.py} stroke={Colors.courtLine} strokeWidth={2} />

        {/* Service line (short line) */}
        <Line x1={svcLeft.px} y1={svcLeft.py} x2={svcRight.px} y2={svcRight.py} stroke={Colors.courtLine} strokeWidth={2} />

        {/* Half-court line */}
        <Line x1={halfTop.px} y1={halfTop.py} x2={halfBot.px} y2={halfBot.py} stroke={Colors.courtLine} strokeWidth={1.5} />

        {/* T mark */}
        {(() => {
          const t = perspectivePoint(0.5, 0.56, W, H);
          return (
            <G>
              <Circle cx={t.px} cy={t.py} r={5} fill={Colors.tDot} opacity={0.8} />
            </G>
          );
        })()}

        {/* Position dots */}
        {positions.map((code) => {
          const pos = POSITIONS[code];
          const { px, py } = perspectivePoint(pos.x, pos.y, W, H);
          const isActive = code === activePosition;
          const dotR = isActive ? 9 : 6;
          const dotColor = isActive ? Colors.white : Colors.positionDot;
          const strokeColor = isActive ? Colors.primary : 'transparent';

          return (
            <G key={code}>
              {isActive && (
                <Circle cx={px} cy={py} r={16} fill={Colors.primary} opacity={0.3} />
              )}
              <Circle cx={px} cy={py} r={dotR} fill={dotColor} stroke={strokeColor} strokeWidth={2} />
              {isActive && (
                <SvgText
                  x={px}
                  y={py - 14}
                  fontSize={9}
                  fontWeight="bold"
                  fill={Colors.white}
                  textAnchor="middle"
                >
                  {code}
                </SvgText>
              )}
            </G>
          );
        })}

        {/* Player figure at active position */}
        {activePosition && activePosition !== 'T' && (() => {
          const pos = POSITIONS[activePosition];
          const { px, py } = perspectivePoint(pos.x, pos.y, W, H);
          const scale = 0.35 + pos.y * 0.45;
          const figH = 40 * scale;
          const figW = 22 * scale;

          return (
            <G>
              {/* Body */}
              <Ellipse cx={px} cy={py - figH * 0.35} rx={figW * 0.42} ry={figH * 0.28} fill="#2A2A3A" />
              {/* Head */}
              <Circle cx={px} cy={py - figH * 0.75} r={figH * 0.16} fill="#C8956C" />
              {/* Legs */}
              <Line x1={px - figW * 0.2} y1={py - figH * 0.05} x2={px - figW * 0.35} y2={py + figH * 0.28} stroke="#2A2A3A" strokeWidth={figW * 0.22} strokeLinecap="round" />
              <Line x1={px + figW * 0.1} y1={py - figH * 0.05} x2={px + figW * 0.28} y2={py + figH * 0.28} stroke="#2A2A3A" strokeWidth={figW * 0.22} strokeLinecap="round" />
              {/* Racket arm */}
              <Line x1={px + figW * 0.35} y1={py - figH * 0.4} x2={px + figW * 0.65} y2={py - figH * 0.7} stroke="#444" strokeWidth={figW * 0.14} strokeLinecap="round" />
              {/* Racket head */}
              <Ellipse cx={px + figW * 0.72} cy={py - figH * 0.78} rx={figW * 0.18} ry={figW * 0.22} fill="none" stroke="#666" strokeWidth={figW * 0.1} />
            </G>
          );
        })()}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { overflow: 'hidden', borderRadius: 12 },
});
