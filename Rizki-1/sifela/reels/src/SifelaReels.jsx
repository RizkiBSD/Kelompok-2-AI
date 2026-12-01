import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { Scene1, Scene2, Scene3, Scene4, Scene5 } from './scenes';
import { COLORS } from './theme';

/**
 * Instagram Reels promosi Sifela.id — 1080x1920, 30fps, 540 frame (18 detik).
 *
 * Storytelling Problem → Agitation → Solution:
 *   Scene 1 (0-4s / 0-120)      : Hook masalah + 3 notifikasi penolakan
 *   Scene 2 (4-7s / 120-210)    : Agitasi / titik balik
 *   Scene 3 (7-11s / 210-330)   : Perkenalan brand Sifela.id
 *   Scene 4 (11-15s / 330-450)  : Bukti solusi / 3 fitur utama
 *   Scene 5 (15-18s / 450-540)  : Call to action
 *
 * Semua scene memakai SafeScene (padding top/bottom) agar tidak tertutup UI IG.
 */
export const SifelaReels = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.navy }}>
      <Sequence from={0} durationInFrames={120} premountFor={30}>
        <Scene1 />
      </Sequence>

      <Sequence from={120} durationInFrames={90} premountFor={15}>
        <Scene2 />
      </Sequence>

      <Sequence from={210} durationInFrames={120} premountFor={15}>
        <Scene3 />
      </Sequence>

      <Sequence from={330} durationInFrames={120} premountFor={15}>
        <Scene4 />
      </Sequence>

      <Sequence from={450} durationInFrames={90} premountFor={15}>
        <Scene5 />
      </Sequence>
    </AbsoluteFill>
  );
};
