import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { BrandMark, FeatureCard, RejectBubble, SafeScene } from './components';
import { BODY_FONT, DISPLAY_FONT } from './fonts';
import {
  clamp,
  COLORS,
  sceneFade,
  safeStyle,
  WIDTH,
} from './theme';

/* ------------------------------------------------------------------ */
/* Scene 1 — Hook masalah (frame 0–120)                                */
/* ------------------------------------------------------------------ */
export const Scene1 = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const intro = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 170, mass: 0.9 },
  });
  const introScale = interpolate(intro, [0, 1], [0.82, 1]);
  const introY = interpolate(intro, [0, 1], [42, 0]);
  const stressShake = Math.sin(frame * 1.7) * clamp(frame, [0, 14, 45], [5, 2.5, 0.8]);

  return (
    <SafeScene
      background={`radial-gradient(circle at 50% 20%, rgba(255,107,107,0.16), transparent 55%), linear-gradient(160deg, ${COLORS.navy} 0%, ${COLORS.navyDeep} 100%)`}
      style={{ opacity: sceneFade(frame, 120, 10) }}
    >
      <div style={{ width: '100%' }}>
        <div
          style={{
            opacity: intro,
            transform: `translate(${stressShake}px, ${introY}px) scale(${introScale})`,
            textAlign: 'center',
          }}
        >
          <div style={{ fontFamily: BODY_FONT, fontSize: 64, fontWeight: 800, lineHeight: 1.12, color: COLORS.white, letterSpacing: -1 }}>
            Mau kerja part-time
          </div>
          <div style={{ fontFamily: BODY_FONT, fontSize: 64, fontWeight: 800, lineHeight: 1.12, color: COLORS.white, letterSpacing: -1, marginTop: 8 }}>
            pas kuliah, <span style={{ color: COLORS.red }}>tapi...</span>
          </div>
        </div>

        <div style={{ marginTop: 78, display: 'flex', flexDirection: 'column' }}>
          <RejectBubble frame={frame} fps={fps} start={34} text="❌ Shift-nya bentrok sama jam kuliah!" />
          <RejectBubble frame={frame} fps={fps} start={60} text="❌ Gaji & jam kerja nggak jelas di awal" />
          <RejectBubble frame={frame} fps={fps} start={86} text="❌ Lokasi terlalu jauh dari kos/kampus" />
        </div>
      </div>
    </SafeScene>
  );
};

/* ------------------------------------------------------------------ */
/* Scene 2 — Agitasi / titik balik (frame 120–210)                      */
/* ------------------------------------------------------------------ */
export const Scene2 = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const wipe = clamp(frame, [0, 16], [0, 1]);
  const panelX = interpolate(wipe, [0, 1], [-WIDTH, 0]);

  const text = spring({
    frame: frame - 10,
    fps,
    config: { damping: 18, stiffness: 150, mass: 0.9 },
  });
  const textY = interpolate(text, [0, 1], [72, 0]);
  const lineWidth = clamp(frame, [12, 30], [0, 100]);

  return (
    <AbsoluteFill
      style={{
        background: COLORS.navy,
        overflow: 'hidden',
        opacity: sceneFade(frame, 90, 8),
      }}
    >
      <AbsoluteFill
        style={{
          background: `linear-gradient(155deg, ${COLORS.white} 0%, ${COLORS.blueSoft} 100%)`,
          transform: `translateX(${panelX}px)`,
        }}
      >
        <div style={safeStyle}>
          <div
            style={{
              width: `${lineWidth}%`,
              height: 10,
              borderRadius: 99,
              background: COLORS.blue,
              marginBottom: 52,
            }}
          />
          <div style={{ opacity: text, transform: `translateY(${textY}px)` }}>
            <div style={{ fontFamily: BODY_FONT, fontSize: 64, fontWeight: 800, lineHeight: 1.1, color: COLORS.ink, letterSpacing: -1.5 }}>
              Cari kerja sampingan
            </div>
            <div style={{ fontFamily: BODY_FONT, fontSize: 64, fontWeight: 800, lineHeight: 1.1, color: COLORS.ink, letterSpacing: -1.5, marginTop: 10 }}>
              seharusnya nggak
            </div>
            <div style={{ fontFamily: BODY_FONT, fontSize: 64, fontWeight: 800, lineHeight: 1.1, color: COLORS.blue, letterSpacing: -1.5, marginTop: 10 }}>
              bikin kuliah berantakan.
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Scene 3 — Solusi & perkenalan brand (frame 210–330)                  */
/* ------------------------------------------------------------------ */
export const Scene3 = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logo = spring({
    frame: frame - 4,
    fps,
    config: { damping: 10, stiffness: 180, mass: 0.7 },
  });
  const brand = spring({
    frame: frame - 14,
    fps,
    config: { damping: 12, stiffness: 170, mass: 0.8 },
  });
  const subtitle = clamp(frame, [34, 52], [0, 1]);
  const pill = clamp(frame, [52, 70], [0, 1]);

  return (
    <SafeScene
      background={`linear-gradient(150deg, ${COLORS.white} 0%, ${COLORS.blueSoft} 100%)`}
      style={{ opacity: sceneFade(frame, 120, 10) }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 34,
          opacity: logo,
          transform: `scale(${interpolate(logo, [0, 1], [0.62, 1])})`,
          transformOrigin: 'left center',
        }}
      >
        <BrandMark size={150} />
        <div style={{ fontFamily: DISPLAY_FONT, fontSize: 108, fontWeight: 700, color: COLORS.navy, letterSpacing: -3 }}>
          Sifela<span style={{ color: COLORS.blue }}>.id</span>
        </div>
      </div>

      <div
        style={{
          fontFamily: BODY_FONT,
          fontSize: 46,
          fontWeight: 800,
          lineHeight: 1.24,
          color: COLORS.ink,
          marginTop: 48,
          opacity: brand,
          transform: `translateY(${interpolate(brand, [0, 1], [42, 0])}px)`,
        }}
      >
        Platform kerja fleksibel yang menyesuaikan jadwal kuliahmu.
      </div>

      <div
        style={{
          marginTop: 40,
          alignSelf: 'flex-start',
          opacity: pill,
          transform: `translateY(${interpolate(pill, [0, 1], [24, 0])}px)`,
          background: COLORS.white,
          border: `2px solid ${COLORS.blueSoft}`,
          borderRadius: 999,
          padding: '20px 30px',
          fontFamily: BODY_FONT,
          fontSize: 27,
          fontWeight: 700,
          color: COLORS.blue,
        }}
      >
        Jadwal fleksibel • Upah jelas • Dekat kampus
      </div>
    </SafeScene>
  );
};

/* ------------------------------------------------------------------ */
/* Scene 4 — Bukti solusi / fitur utama (frame 330–450)                 */
/* ------------------------------------------------------------------ */
export const Scene4 = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const heading = clamp(frame, [0, 14], [0, 1]);

  return (
    <SafeScene
      background={`linear-gradient(160deg, ${COLORS.offWhite} 0%, ${COLORS.blueSoft} 100%)`}
      style={{ opacity: sceneFade(frame, 120, 10) }}
    >
      <div style={{ opacity: heading, marginBottom: 34 }}>
        <div style={{ fontFamily: BODY_FONT, fontSize: 30, fontWeight: 800, letterSpacing: 3, color: COLORS.blue }}>
          SOLUSINYA
        </div>
        <div style={{ fontFamily: BODY_FONT, fontSize: 50, fontWeight: 800, lineHeight: 1.15, color: COLORS.ink, marginTop: 10 }}>
          Semua jawabannya di satu tempat.
        </div>
      </div>

      <div
        style={{
          background: COLORS.white,
          border: `10px solid ${COLORS.navy}`,
          borderRadius: 52,
          padding: '34px 34px 40px',
          boxShadow: '0 30px 70px rgba(10,27,61,0.18)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            paddingBottom: 22,
            borderBottom: '2px solid #E6EDF9',
            marginBottom: 28,
          }}
        >
          <BrandMark size={58} />
          <div style={{ fontFamily: DISPLAY_FONT, fontSize: 38, fontWeight: 700, color: COLORS.navy }}>
            Sifela.id
          </div>
        </div>

        <FeatureCard
          frame={frame}
          fps={fps}
          start={16}
          title="Deteksi Otomatis Bentrok Jadwal Kuliah"
          description="Shift disesuaikan dengan jadwal kuliahmu."
        />
        <FeatureCard
          frame={frame}
          fps={fps}
          start={48}
          title="Nominal Upah & Jam Shift Transparan"
          description="Gaji dan durasi kerja jelas sejak awal."
        />
        <FeatureCard
          frame={frame}
          fps={fps}
          start={80}
          title="Filter Radius Terdekat dari Kampus"
          description="Temukan lowongan di sekitar kos dan kampus."
        />
      </div>
    </SafeScene>
  );
};

/* ------------------------------------------------------------------ */
/* Scene 5 — Call to action (frame 450–540)                             */
/* ------------------------------------------------------------------ */
export const Scene5 = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const button = spring({
    frame: frame - 4,
    fps,
    config: { damping: 12, stiffness: 180, mass: 0.8 },
  });
  const appear = interpolate(button, [0, 1], [0.72, 1]);
  const pulse = frame > 26 ? 1 + 0.035 * Math.sin((frame - 26) * 0.28) : 1;
  const scale = appear * pulse;
  const link = clamp(frame, [22, 40], [0, 1]);
  const eyebrow = clamp(frame, [0, 14], [0, 1]);
  const glow = 0.3 + 0.12 * Math.sin(frame * 0.12);

  return (
    <SafeScene
      background={`radial-gradient(circle at 50% 26%, rgba(59,130,246,${glow}), transparent 58%), linear-gradient(160deg, ${COLORS.navy} 0%, ${COLORS.navyDeep} 100%)`}
      style={{ opacity: sceneFade(frame, 90, 8) }}
    >
      <div style={{ textAlign: 'center', width: '100%' }}>
        <div style={{ fontFamily: BODY_FONT, fontSize: 32, fontWeight: 800, letterSpacing: 4, color: '#9DBBFF', opacity: eyebrow }}>
          SIAP MULAI?
        </div>
        <div style={{ fontFamily: BODY_FONT, fontSize: 68, fontWeight: 800, lineHeight: 1.13, color: COLORS.white, marginTop: 22, letterSpacing: -1 }}>
          Kerja sampingan yang
          <br />
          ngikutin jadwalmu.
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 68 }}>
          <div
            style={{
              fontFamily: BODY_FONT,
              fontSize: 40,
              fontWeight: 800,
              color: COLORS.white,
              background: `linear-gradient(90deg, ${COLORS.blueBright}, ${COLORS.blue})`,
              borderRadius: 999,
              padding: '34px 48px',
              boxShadow: '0 22px 60px rgba(37,99,235,0.55)',
              opacity: button,
              transform: `scale(${scale})`,
              whiteSpace: 'nowrap',
            }}
          >
            Cek Lowongan Fleksibel Sekarang
          </div>
        </div>

        <div
          style={{
            fontFamily: BODY_FONT,
            fontSize: 30,
            fontWeight: 600,
            color: '#CFE0FF',
            marginTop: 42,
            opacity: link,
          }}
        >
          sifela-id.vercel.app • Daftar Gratis
        </div>
      </div>
    </SafeScene>
  );
};
