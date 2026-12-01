import { interpolate } from 'remotion';

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION = 540; // 18 detik × 30 fps

// Safe zone Instagram Reels: hindari UI atas (profil/story) dan bawah (caption, tombol).
export const SAFE = {
  top: 180,
  bottom: 280,
  x: 88,
};

export const COLORS = {
  navy: '#0A1B3D',
  navyDeep: '#060F24',
  blue: '#2563EB',
  blueBright: '#3B82F6',
  blueSoft: '#EAF1FF',
  white: '#FFFFFF',
  offWhite: '#F6F9FF',
  ink: '#0B1733',
  muted: '#5B6B8C',
  red: '#FF6B6B',
  green: '#16A34A',
};

export const clamp = (frame, inputRange, outputRange) =>
  interpolate(frame, inputRange, outputRange, {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

export const sceneFade = (frame, total, fade = 9) =>
  clamp(frame, [0, fade, total - fade, total], [0, 1, 1, 0]);

export const safeStyle = {
  position: 'absolute',
  inset: 0,
  paddingTop: SAFE.top,
  paddingBottom: SAFE.bottom,
  paddingLeft: SAFE.x,
  paddingRight: SAFE.x,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
};
