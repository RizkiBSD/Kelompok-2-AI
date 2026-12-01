import { interpolate } from 'remotion';
import narration from './narration.json';

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

// Durasi mengikuti panjang asli public/narasi.mp3 (dihitung scripts/generate_voice.py).
export const DURATION = narration.durationInFrames;

// Safe zone Instagram Reels: hindari UI atas (profil/story) dan bawah (caption, tombol).
export const SAFE = {
  top: 180,
  bottom: 280,
  x: 88,
};

export const COLORS = {
  navy: '#0A1B3D',
  navyDeep: '#060F24',
  hoodie: '#1E3A5F',
  hoodieDark: '#152A45',
  blue: '#2563EB',
  blueBright: '#3B82F6',
  blueSky: '#CFE6FF',
  blueSoft: '#EAF1FF',
  white: '#FFFFFF',
  offWhite: '#F6F9FF',
  ink: '#0B1733',
  muted: '#5B6B8C',
  red: '#FF5D5D',
  redDark: '#C81E3C',
  green: '#16A34A',
  greenBright: '#22C55E',
  yellow: '#FFD54A',
  skin: '#F0B98C',
  skinShade: '#D99A6C',
  hair: '#17181C',
  cream: '#F7EEDD',
  cafe: '#3A2418',
  cafeWarm: '#7A4A2B',
  purple: '#7C5CFF',
};

export const clamp = (frame, inputRange, outputRange) =>
  interpolate(frame, inputRange, outputRange, {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

// Easing halus untuk gerakan kamera/elemen.
export const ease = (value) => 1 - Math.pow(1 - value, 3);

export const sceneFade = (frame, total, fade = 12) =>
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

// Frame batas tiap scene, diturunkan dari timing frasa narasi.
const toFrame = (seconds) => Math.round(seconds * FPS);
export const SCENE_BOUNDS = (() => {
  const phrases = narration.phrases;
  const scene1End = toFrame(phrases[2].start); // akhir frasa 1
  const scene2End = toFrame(phrases[3].start); // akhir frasa 2
  const scene3End = toFrame(phrases[5].start); // akhir frasa 4
  return {
    scene1: { from: 0, duration: scene1End },
    scene2: { from: scene1End, duration: scene2End - scene1End },
    scene3: { from: scene2End, duration: scene3End - scene2End },
    scene4: { from: scene3End, duration: DURATION - scene3End },
  };
})();
