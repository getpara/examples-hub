import { Easing, type EasingFunction, type EasingFunctionFactory } from 'react-native-reanimated';
import type { TextStyle } from 'react-native';
import { fontFamilies } from '@/ui/fonts';

export const colors = {
  background: '#ffffff',
  surface: '#fcf9f7',
  surface2: '#f5f3f1',
  surface3: '#edebe9',
  surface4: '#e8e6e5',
  surface5: '#dbd9d8',
  surface6: '#c3c1c0',
  surfaceRaised: '#ffffff',
  surfaceMuted: '#edebe9',
  foreground: '#161514',
  muted: '#6d6b6a',
  border: '#e8e6e5',
  borderStrong: '#c3c1c0',
  primary: '#161514',
  onPrimary: '#ffffff',
  secondary: '#e8e6e5',
  onSecondary: '#161514',
  accent: '#ff4e00',
  destructive: '#b3261e',
  onDestructive: '#ffffff',
  success: '#1b7f4b',
  warning: '#a15c00',
  focusRing: '#ff4e00',
  scrim: 'rgba(22, 21, 20, 0.48)',
  onScrim: '#ffffff',
  inverseSurface: '#2d2b2a',
  inverseBorder: '#4d4b4a',
  onInverseMuted: '#a9a7a6',
  hoverOnLight: 'rgba(22, 21, 20, 0.06)',
  pressedOnLight: 'rgba(22, 21, 20, 0.12)',
  pressedOnDark: 'rgba(255, 255, 255, 0.12)',
  transparent: 'transparent',
} as const;

export type ColorName = keyof typeof colors;

export const space = {
  space1: 4,
  space2: 8,
  space3: 12,
  space4: 16,
  space5: 20,
  space6: 24,
  space8: 32,
  space10: 40,
  space12: 48,
  space16: 64,
  controlX: 20,
  row: 16,
  section: 32,
  gutter: 20,
} as const;

export const size = {
  controlSm: 36,
  controlMd: 44,
  controlLg: 52,
  iconSm: 16,
  iconMd: 20,
  iconLg: 24,
  otpCell: 56,
  mark: 32,
} as const;

export const radius = {
  none: 0,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const stroke = {
  width: 1,
  strong: 2,
  accent: 3,
  focus: 2,
} as const;

export const shadow = {
  sm: '0 1px 3px rgba(22, 21, 20, 0.08), 0 1px 1px rgba(22, 21, 20, 0.04)',
  md: '0 8px 24px -4px rgba(22, 21, 20, 0.10), 0 2px 6px -2px rgba(22, 21, 20, 0.05)',
  lg: '0 -12px 32px -8px rgba(22, 21, 20, 0.16)',
  focus: '0 0 0 3px rgba(22, 21, 20, 0.08)',
  focusDestructive: '0 0 0 3px rgba(179, 38, 30, 0.12)',
  sheet: '0 -12px 32px -8px rgba(22, 21, 20, 0.16)',
} as const;

export type TypeRole =
  | 'display'
  | 'title'
  | 'heading'
  | 'body'
  | 'bodyMedium'
  | 'label'
  | 'labelSemiBold'
  | 'caption'
  | 'code'
  | 'data'
  | 'dataDisplay'
  | 'monoLabel';

export const typography: Record<TypeRole, TextStyle> = {
  display: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 40,
    lineHeight: 40,
    letterSpacing: -1,
  },
  title: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 28,
    lineHeight: 30.8,
    letterSpacing: -0.7,
  },
  heading: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: -0.3,
  },
  body: {
    fontFamily: fontFamilies.sansRegular,
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: 0,
  },
  bodyMedium: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: 0,
  },
  label: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 14,
    lineHeight: 18.2,
    letterSpacing: -0.14,
  },
  labelSemiBold: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 14,
    lineHeight: 18.2,
    letterSpacing: -0.14,
  },
  caption: {
    fontFamily: fontFamilies.sansRegular,
    fontSize: 13,
    lineHeight: 18.2,
    letterSpacing: 0,
  },
  code: {
    fontFamily: fontFamilies.monoRegular,
    fontSize: 14,
    lineHeight: 20.3,
    letterSpacing: 0,
    fontVariant: ['tabular-nums'],
  },
  data: {
    fontFamily: fontFamilies.monoMedium,
    fontSize: 16,
    lineHeight: 20.8,
    letterSpacing: 0,
    fontVariant: ['tabular-nums'],
  },
  dataDisplay: {
    fontFamily: fontFamilies.monoRegular,
    fontSize: 18,
    lineHeight: 26.1,
    letterSpacing: 0,
    fontVariant: ['tabular-nums'],
  },
  monoLabel: {
    fontFamily: fontFamilies.monoMedium,
    fontSize: 12,
    lineHeight: 15.6,
    letterSpacing: 0.36,
  },
};

export function inputTypography(role: TypeRole): TextStyle {
  const { fontFamily, fontSize, letterSpacing, fontVariant } = typography[role];
  return { fontFamily, fontSize, letterSpacing, fontVariant };
}

type MotionToken = { duration: number; easing: EasingFunction | EasingFunctionFactory };

const standardEase = Easing.bezier(0.165, 0.84, 0.44, 1);

export const motion: Record<'press' | 'state' | 'enter' | 'sheet' | 'step', MotionToken> = {
  press: { duration: 120, easing: standardEase },
  state: { duration: 200, easing: standardEase },
  enter: { duration: 600, easing: standardEase },
  sheet: { duration: 400, easing: Easing.bezier(0.52, 0.1, 0.25, 1) },
  step: { duration: 900, easing: Easing.linear },
};

export const pressScale = 0.98;
