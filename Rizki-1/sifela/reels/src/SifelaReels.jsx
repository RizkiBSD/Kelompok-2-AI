import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { Scene1, Scene2, Scene3, Scene4 } from './scenes';
import { Subtitles } from './Subtitles';
import { clamp, DURATION, ease, SCENE_BOUNDS } from './theme';

const CTA_FRAME = SCENE_BOUNDS.scene4.from + 26; // tombol CTA mulai muncul (spring Scene4)
const BGM_FADE_OUT_START = DURATION - 45; // 1,5 detik terakhir

/**
 * BGM upbeat explainer dengan volume dinamis:
 * fade-in 0,8 dtk → 15% selama narasi → 25% di CTA → fade-out 1,5 dtk terakhir.
 */
const bgmVolume = (frame) =>
  interpolate(
    frame,
    [0, 24, CTA_FRAME, CTA_FRAME + 18, BGM_FADE_OUT_START, DURATION],
    [0, 0.15, 0.15, 0.25, 0.25, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

/** Wipe biru cerah saat masuk Scene 3. */
const BlueWipe = () => {
  const frame = useCurrentFrame();
  const progress = clamp(frame, [0, 22], [0, 1]);
  return (
    <AbsoluteFill style={{ zIndex: 40, pointerEvents: 'none', overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          top: -100,
          bottom: -100,
          left: -40,
          width: 1240,
          background: 'linear-gradient(115deg, #8CCBFF 0%, #3B82F6 58%, #1D4ED8 100%)',
          transform: `translateX(${ease(progress) * 1260}px) skewX(-6deg)`,
          boxShadow: '0 0 80px rgba(37,99,235,0.55)',
          borderRight: '26px solid rgba(255,255,255,0.92)',
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * Instagram Reels promosi Sifela.id — 1080x1920, 30fps.
 * Durasi mengikuti panjang narasi asli (public/narasi.mp3).
 *
 * Narasi 24,3 detik → 4 scene:
 *   Scene 1 (0–6,3s)     : jadwal kuliah vs shift bentrok
 *   Scene 2 (6,3–10,3s)  : gaji tidak jelas & jauh dari kampus
 *   Scene 3 (10,3–17,1s) : Sifela.id menyaring shift otomatis
 *   Scene 4 (17,1–24,4s) : upah transparan, dekat kampus, CTA daftar
 */
export const SifelaReels = () => {
  const { scene1, scene2, scene3, scene4 } = SCENE_BOUNDS;

  return (
    <AbsoluteFill style={{ backgroundColor: '#0A1B3D' }}>
      <Sequence from={scene1.from} durationInFrames={scene1.duration} premountFor={20}>
        <Scene1 />
      </Sequence>

      <Sequence from={scene2.from} durationInFrames={scene2.duration} premountFor={20}>
        <Scene2 />
      </Sequence>

      <Sequence from={scene3.from} durationInFrames={scene3.duration} premountFor={20}>
        <Scene3 />
      </Sequence>

      <Sequence from={scene4.from} durationInFrames={scene4.duration} premountFor={20}>
        <Scene4 />
      </Sequence>

      {/* Wipe mulai sedikit sebelum Scene 3 agar transisi terlihat. */}
      <Sequence from={Math.max(0, scene3.from - 8)} durationInFrames={30}>
        <BlueWipe />
      </Sequence>

      <Subtitles />

      {/* Musik latar: volume dinamis, tetap rendah agar narasi jernih. */}
      <Audio src={staticFile('bgm.mp3')} volume={bgmVolume} />

      {/* Whoosh halus di tiap pergantian scene (scene 2, 3, 4). */}
      {[scene2, scene3, scene4].map((scene, index) => (
        <Sequence
          key={`whoosh-${index}`}
          from={Math.max(0, scene.from - 4)}
          durationInFrames={12}
        >
          <Audio src={staticFile('sfx-whoosh.mp3')} volume={0.25} />
        </Sequence>
      ))}

      {/* Pop saat kartu/tombol CTA muncul di scene terakhir. */}
      <Sequence from={CTA_FRAME} durationInFrames={10}>
        <Audio src={staticFile('sfx-pop.mp3')} volume={0.3} />
      </Sequence>

      <Audio src={staticFile('narasi.mp3')} />
    </AbsoluteFill>
  );
};
