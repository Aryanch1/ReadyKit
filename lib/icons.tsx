import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { palette } from './theme';
/**
 * ReadyKit mark: a field lantern. Also the refresh motif: the lantern
 * fills with light as you pull or while a refresh runs.
 */
export function LanternMark({ size = 44, fill = 0 }: { size?: number; fill?: number }) {
  const glow = fill >= 0.66 ? '#FFD166' : fill >= 0.33 ? '#F4B942' : '#C9D4DA';
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} viewBox="0 0 48 48">
        <Path d="M19 6 h10 M24 6 v4" stroke={palette.marine} strokeWidth={3} strokeLinecap="round" fill="none" />
        <Rect x={15} y={10} width={18} height={4} rx={2} fill={palette.marine} />
        <Rect x={13} y={14} width={22} height={24} rx={6} fill={glow} stroke={palette.marine} strokeWidth={3} />
        <Circle cx={24} cy={26} r={fill >= 0.33 ? 5.5 : 3.5} fill={fill >= 0.33 ? '#FFF3D6' : palette.marineSoft} />
        <Path d="M24 20 v12 M18 38 h12" stroke={palette.marine} strokeWidth={2.6} strokeLinecap="round" />
        <Rect x={15} y={40} width={18} height={4} rx={2} fill={palette.marine} />
      </Svg>
    </View>
  );
}
export const CareCircleMark = LanternMark;
