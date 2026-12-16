import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { loadFont as loadJakarta } from '@remotion/google-fonts/PlusJakartaSans';
import { loadFont as loadSpace } from '@remotion/google-fonts/SpaceGrotesk';

const { fontFamily: jakarta } = loadJakarta();
const { fontFamily: space } = loadSpace();

const COLORS = {
  navyDark: '#0b132b',
  navy: '#1e3a8a',
  blue: '#2563eb',
  sky: '#38bdf8',
  amber: '#f59e0b',
  emerald: '#10b981',
  surface: '#f8fafc',
  white: '#ffffff',
  muted: '#cbd5e1',
  textDark: '#0f172a',
  textSlate: '#475569',
};

// Floating ambient background blobs
const AmbientOrbs = ({ frame, tint = '#2563eb', tint2 = '#f59e0b' }) => {
  const y1 = Math.sin(frame / 28) * 35;
  const x2 = Math.cos(frame / 34) * 30;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          width: 620,
          height: 620,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${tint}55 0%, transparent 70%)`,
          top: -120 + y1,
          right: -180,
          filter: 'blur(30px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 560,
          height: 560,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${tint2}44 0%, transparent 70%)`,
          bottom: 120,
          left: -180 + x2,
          filter: 'blur(35px)',
        }}
      />
    </AbsoluteFill>
  );
};

// ======================================================
// SCENE 1: HOOK (0 - 4.5s | frames 0 - 135)
// ======================================================
const Scene1Hook = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const badgeScale = spring({ frame, fps, config: { damping: 12 } });
  const line1 = spring({ frame: frame - 10, fps, config: { damping: 13, stiffness: 130 } });
  const line2 = spring({ frame: frame - 32, fps, config: { damping: 13, stiffness: 130 } });
  const cardsIn = spring({ frame: frame - 58, fps, config: { damping: 14 } });

  // Subtle camera zoom
  const zoom = interpolate(frame, [0, 135], [1, 1.05], { extrapolateRight: 'clamp' });
  const fadeOut = interpolate(frame, [118, 135], [1, 0], { extrapolateLeft: 'clamp' });

  const painPoints = [
    { icon: '📚', label: 'Jadwal kuliah berubah tiap semester' },
    { icon: '⏰', label: 'Susah cari shift yang nggak bentrok' },
    { icon: '💸', label: 'Butuh penghasilan tambahan yang jelas' },
  ];

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(160deg, ${COLORS.navyDark} 0%, #172554 55%, #1e3a8a 100%)`,
        fontFamily: jakarta,
        color: COLORS.white,
        opacity: fadeOut,
        transform: `scale(${zoom})`,
      }}
    >
      <AmbientOrbs frame={frame} tint="#38bdf8" tint2="#f59e0b" />

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '200px 76px 260px',
          gap: 32,
        }}
      >
        <div
          style={{
            alignSelf: 'flex-start',
            background: 'rgba(245, 158, 11, 0.18)',
            border: '2px solid rgba(245, 158, 11, 0.55)',
            color: '#fcd34d',
            padding: '12px 26px',
            borderRadius: 999,
            fontSize: 30,
            fontWeight: 800,
            letterSpacing: 1,
            transform: `scale(${badgeScale})`,
          }}
        >
          🎓 KHUSUS MAHASISWA
        </div>

        <div
          style={{
            fontFamily: space,
            fontSize: 88,
            fontWeight: 700,
            lineHeight: 1.06,
            letterSpacing: -2,
            transform: `translateY(${(1 - line1) * 50}px)`,
            opacity: line1,
          }}
        >
          Kuliah Padat,
        </div>

        <div
          style={{
            fontFamily: space,
            fontSize: 88,
            fontWeight: 700,
            lineHeight: 1.06,
            letterSpacing: -2,
            color: '#fbbf24',
            marginTop: -20,
            transform: `translateY(${(1 - line2) * 50}px)`,
            opacity: line2,
          }}
        >
          Tapi Mau Cuan?
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 20 }}>
          {painPoints.map((p, idx) => {
            const pSpring = spring({
              frame: frame - (58 + idx * 12),
              fps,
              config: { damping: 14 },
            });
            return (
              <div
                key={p.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 20,
                  background: 'rgba(255,255,255,0.09)',
                  border: '1.5px solid rgba(255,255,255,0.18)',
                  borderRadius: 24,
                  padding: '22px 28px',
                  fontSize: 33,
                  fontWeight: 600,
                  transform: `translateX(${(1 - pSpring) * 70}px)`,
                  opacity: pSpring * cardsIn,
                }}
              >
                <span style={{ fontSize: 42 }}>{p.icon}</span>
                <span>{p.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ======================================================
// SCENE 2: BRAND REVEAL (4.5 - 9.5s | frames 135 - 285)
// ======================================================
const Scene2Brand = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoIn = spring({ frame: frame - 4, fps, config: { damping: 11, stiffness: 120 } });
  const titleIn = spring({ frame: frame - 20, fps, config: { damping: 13 } });
  const subIn = spring({ frame: frame - 35, fps, config: { damping: 13 } });
  const fadeOut = interpolate(frame, [132, 150], [1, 0], { extrapolateLeft: 'clamp' });

  const types = [
    { icon: '🕒', title: 'Paruh Waktu / Shift', desc: 'Cocok disela jadwal kuliah' },
    { icon: '💻', title: 'Freelance Ringan', desc: 'Kerja fleksibel dari mana saja' },
    { icon: '⚡', title: 'Gig Harian', desc: 'Cepat cair, tanpa kontrak ribet' },
  ];

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(170deg, #eff6ff 0%, #ffffff 55%, #dbeafe 100%)`,
        fontFamily: jakarta,
        color: COLORS.textDark,
        opacity: fadeOut,
      }}
    >
      <AmbientOrbs frame={frame} tint="#2563eb" tint2="#38bdf8" />

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '200px 72px 260px',
          textAlign: 'center',
          gap: 28,
        }}
      >
        {/* Sifela.id Logo Mark */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 22,
            transform: `scale(${logoIn})`,
          }}
        >
          <div
            style={{
              width: 112,
              height: 112,
              borderRadius: 30,
              background: `linear-gradient(135deg, ${COLORS.navy} 0%, ${COLORS.blue} 100%)`,
              color: COLORS.white,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: space,
              fontSize: 68,
              fontWeight: 700,
              boxShadow: '0 22px 48px rgba(30, 58, 138, 0.35)',
            }}
          >
            S
          </div>
          <div style={{ textAlign: 'left' }}>
            <div
              style={{
                fontFamily: space,
                fontSize: 74,
                fontWeight: 700,
                color: COLORS.navy,
                letterSpacing: -2,
                lineHeight: 1,
              }}
            >
              Sifela.id
            </div>
            <div style={{ fontSize: 26, fontWeight: 700, color: COLORS.blue, marginTop: 4 }}>
              sifela-id.vercel.app
            </div>
          </div>
        </div>

        <div
          style={{
            fontFamily: space,
            fontSize: 58,
            fontWeight: 700,
            lineHeight: 1.15,
            maxWidth: 880,
            marginTop: 12,
            opacity: titleIn,
            transform: `translateY(${(1 - titleIn) * 35}px)`,
          }}
        >
          Pekerjaan fleksibel yang{' '}
          <span style={{ color: COLORS.blue }}>sesuai jadwal kuliahmu</span>.
        </div>

        <div
          style={{
            fontSize: 32,
            color: COLORS.textSlate,
            fontWeight: 500,
            maxWidth: 820,
            opacity: subIn,
          }}
        >
          Satu portal untuk mahasiswa &amp; mitra usaha lokal.
        </div>

        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 20, marginTop: 22 }}>
          {types.map((t, i) => {
            const s = spring({ frame: frame - (50 + i * 14), fps, config: { damping: 13 } });
            return (
              <div
                key={t.title}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 24,
                  background: COLORS.white,
                  border: '2px solid #bfdbfe',
                  borderRadius: 26,
                  padding: '24px 30px',
                  boxShadow: '0 14px 34px rgba(30, 58, 138, 0.08)',
                  textAlign: 'left',
                  transform: `scale(${0.88 + s * 0.12}) translateY(${(1 - s) * 30}px)`,
                  opacity: s,
                }}
              >
                <div
                  style={{
                    width: 78,
                    height: 78,
                    borderRadius: 20,
                    background: '#eff6ff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 42,
                    flexShrink: 0,
                  }}
                >
                  {t.icon}
                </div>
                <div>
                  <div style={{ fontSize: 34, fontWeight: 800, color: COLORS.textDark }}>{t.title}</div>
                  <div style={{ fontSize: 26, color: COLORS.textSlate, marginTop: 4 }}>{t.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ======================================================
// SCENE 3: APP UI SHOWCASE (9.5 - 15.5s | frames 285 - 465)
// ======================================================
const Scene3Showcase = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerIn = spring({ frame, fps, config: { damping: 14 } });
  const phoneIn = spring({ frame: frame - 12, fps, config: { damping: 14, stiffness: 100 } });
  const floatY = Math.sin(frame / 18) * 10;
  const fadeOut = interpolate(frame, [162, 180], [1, 0], { extrapolateLeft: 'clamp' });

  const jobs = [
    {
      title: 'Barista Part-Time Shift Sore',
      company: 'Kopi Sudut Kampus',
      pay: 'Rp 85.000 / shift',
      tag: 'Shift • 16.00–21.00',
      badge: '✓ Terverifikasi',
    },
    {
      title: 'Admin Sosmed & Konten IG',
      company: 'Studio Kreasi Muda',
      pay: 'Rp 1.250.000 / bln',
      tag: 'Freelance • WFH',
      badge: '✓ Terverifikasi',
    },
    {
      title: 'Event Crew Weekend Expo',
      company: 'Nusantara Event',
      pay: 'Rp 160.000 / hari',
      tag: 'Gig Harian • Sab–Min',
      badge: '✓ Terverifikasi',
    },
  ];

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(165deg, #0f172a 0%, #1e3a8a 100%)`,
        fontFamily: jakarta,
        color: COLORS.white,
        opacity: fadeOut,
      }}
    >
      <AmbientOrbs frame={frame} tint="#38bdf8" tint2="#10b981" />

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '190px 64px 250px',
          gap: 32,
        }}
      >
        <div
          style={{
            textAlign: 'center',
            opacity: headerIn,
            transform: `translateY(${(1 - headerIn) * 30}px)`,
          }}
        >
          <div style={{ fontSize: 28, fontWeight: 800, color: '#38bdf8', letterSpacing: 1.5 }}>
            CARI • FILTER • LAMAR LANGSUNG
          </div>
          <div style={{ fontFamily: space, fontSize: 60, fontWeight: 700, marginTop: 8 }}>
            Semua Info Jelas di 1 Layar
          </div>
        </div>

        {/* Smartphone Mockup */}
        <div
          style={{
            width: 860,
            background: '#f8fafc',
            borderRadius: 48,
            border: '12px solid #1e293b',
            padding: '32px 28px',
            color: COLORS.textDark,
            boxShadow: '0 36px 80px rgba(0,0,0,0.45)',
            transform: `translateY(${(1 - phoneIn) * 90 + floatY}px) scale(${0.92 + phoneIn * 0.08})`,
            opacity: phoneIn,
          }}
        >
          {/* App Topbar */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 22,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  background: COLORS.navy,
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: 28,
                }}
              >
                S
              </div>
              <span style={{ fontFamily: space, fontSize: 32, fontWeight: 700, color: COLORS.navy }}>
                Sifela.id
              </span>
            </div>
            <div
              style={{
                background: '#dbeafe',
                color: COLORS.navy,
                padding: '8px 18px',
                borderRadius: 999,
                fontSize: 22,
                fontWeight: 800,
              }}
            >
              6 Kota Aktif
            </div>
          </div>

          {/* Search bar */}
          <div
            style={{
              background: '#fff',
              border: '2px solid #cbd5e1',
              borderRadius: 18,
              padding: '16px 22px',
              fontSize: 25,
              color: '#64748b',
              marginBottom: 22,
              display: 'flex',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <span>🔎</span>
            <span>Cari shift sore, freelance, atau kota...</span>
          </div>

          {/* Job Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {jobs.map((job, idx) => {
              const cardSpring = spring({
                frame: frame - (32 + idx * 18),
                fps,
                config: { damping: 13 },
              });
              return (
                <div
                  key={job.title}
                  style={{
                    background: '#fff',
                    border: '2px solid #e2e8f0',
                    borderRadius: 24,
                    padding: '22px 24px',
                    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.05)',
                    transform: `translateX(${(1 - cardSpring) * 60}px)`,
                    opacity: cardSpring,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 8,
                    }}
                  >
                    <span style={{ fontSize: 22, fontWeight: 700, color: COLORS.textSlate }}>
                      {job.company}
                    </span>
                    <span
                      style={{
                        background: '#d1fae5',
                        color: '#065f46',
                        padding: '5px 14px',
                        borderRadius: 999,
                        fontSize: 20,
                        fontWeight: 800,
                      }}
                    >
                      {job.badge}
                    </span>
                  </div>
                  <div style={{ fontSize: 30, fontWeight: 800, color: COLORS.textDark }}>
                    {job.title}
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginTop: 12,
                    }}
                  >
                    <span style={{ fontSize: 27, fontWeight: 800, color: COLORS.blue }}>
                      {job.pay}
                    </span>
                    <span
                      style={{
                        background: '#eff6ff',
                        color: COLORS.navy,
                        padding: '6px 14px',
                        borderRadius: 12,
                        fontSize: 21,
                        fontWeight: 700,
                      }}
                    >
                      {job.tag}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ======================================================
// SCENE 4: TRUST & ALWAYS-ON 24/7 (15.5 - 20.5s | frames 465 - 615)
// ======================================================
const Scene4Trust = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headIn = spring({ frame, fps, config: { damping: 13 } });
  const fadeOut = interpolate(frame, [132, 150], [1, 0], { extrapolateLeft: 'clamp' });

  const pillars = [
    {
      icon: '🛡️',
      title: 'Mitra Diverifikasi Admin',
      desc: 'Dokumen legalitas dicek sebelum lowongan tayang.',
      accent: '#2563eb',
    },
    {
      icon: '📋',
      title: 'Syarat & Upah Transparan',
      desc: 'Jam kerja, lokasi, dan gaji jelas dari awal.',
      accent: '#f59e0b',
    },
    {
      icon: '💬',
      title: 'Lamar & Pantau di Sifela',
      desc: 'Kirim CV dan cek status lamaran langsung di akunmu.',
      accent: '#8b5cf6',
    },
    {
      icon: '⚡',
      title: 'Selalu Aktif 24/7',
      desc: 'Database real-time Supabase + Vercel Keep-Alive otomatis.',
      accent: '#10b981',
    },
  ];

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(170deg, #ffffff 0%, #f1f5f9 100%)`,
        fontFamily: jakarta,
        color: COLORS.textDark,
        opacity: fadeOut,
      }}
    >
      <AmbientOrbs frame={frame} tint="#10b981" tint2="#2563eb" />

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '200px 72px 260px',
          gap: 28,
        }}
      >
        <div
          style={{
            textAlign: 'center',
            opacity: headIn,
            transform: `translateY(${(1 - headIn) * 30}px)`,
            marginBottom: 8,
          }}
        >
          <div style={{ fontSize: 28, fontWeight: 800, color: COLORS.emerald, letterSpacing: 1.5 }}>
            KENAPA SIFELA.ID?
          </div>
          <div style={{ fontFamily: space, fontSize: 64, fontWeight: 700, lineHeight: 1.1, marginTop: 8 }}>
            Aman, Jelas, dan{' '}
            <span style={{ color: COLORS.navy }}>Selalu Siap Dipakai</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {pillars.map((item, idx) => {
            const s = spring({ frame: frame - (16 + idx * 14), fps, config: { damping: 13 } });
            return (
              <div
                key={item.title}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 24,
                  background: COLORS.white,
                  borderRadius: 28,
                  padding: '26px 30px',
                  borderLeft: `10px solid ${item.accent}`,
                  boxShadow: '0 14px 30px rgba(15, 23, 42, 0.07)',
                  transform: `translateY(${(1 - s) * 40}px)`,
                  opacity: s,
                }}
              >
                <div style={{ fontSize: 52 }}>{item.icon}</div>
                <div>
                  <div style={{ fontSize: 34, fontWeight: 800, color: COLORS.textDark }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: 25, color: COLORS.textSlate, marginTop: 4 }}>
                    {item.desc}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ======================================================
// SCENE 5: CTA OUTRO (20.5 - 25.0s | frames 615 - 750)
// ======================================================
const Scene5CTA = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardIn = spring({ frame: frame - 4, fps, config: { damping: 12 } });
  const btnIn = spring({ frame: frame - 24, fps, config: { damping: 11 } });
  const pulse = 1 + Math.sin(frame / 7) * 0.035;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(155deg, ${COLORS.navyDark} 0%, ${COLORS.navy} 55%, ${COLORS.blue} 100%)`,
        fontFamily: jakarta,
        color: COLORS.white,
      }}
    >
      <AmbientOrbs frame={frame} tint="#fbbf24" tint2="#38bdf8" />

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '200px 72px 260px',
          textAlign: 'center',
          gap: 34,
        }}
      >
        <div
          style={{
            width: 132,
            height: 132,
            borderRadius: 36,
            background: COLORS.white,
            color: COLORS.navy,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: space,
            fontSize: 82,
            fontWeight: 700,
            boxShadow: '0 24px 60px rgba(0,0,0,0.35)',
            transform: `scale(${cardIn})`,
          }}
        >
          S
        </div>

        <div
          style={{
            fontFamily: space,
            fontSize: 74,
            fontWeight: 700,
            lineHeight: 1.08,
            letterSpacing: -1.5,
            transform: `translateY(${(1 - cardIn) * 35}px)`,
            opacity: cardIn,
          }}
        >
          Mulai Cari Kerja Fleksibel Hari Ini!
        </div>

        <div
          style={{
            fontSize: 32,
            color: '#e2e8f0',
            maxWidth: 820,
            lineHeight: 1.4,
            opacity: cardIn,
          }}
        >
          Gratis untuk mahasiswa pelamar &amp; mitra usaha yang ingin pasang lowongan.
        </div>

        {/* Pulsing CTA Button */}
        <div
          style={{
            marginTop: 14,
            background: `linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)`,
            color: COLORS.white,
            padding: '28px 58px',
            borderRadius: 999,
            fontSize: 40,
            fontWeight: 800,
            boxShadow: '0 22px 50px rgba(245, 158, 11, 0.45)',
            transform: `scale(${btnIn * pulse})`,
          }}
        >
          Daftar Gratis Sekarang →
        </div>

        {/* URL Pill */}
        <div
          style={{
            background: 'rgba(255,255,255,0.14)',
            border: '2px solid rgba(255,255,255,0.3)',
            padding: '18px 40px',
            borderRadius: 20,
            fontFamily: space,
            fontSize: 38,
            fontWeight: 700,
            letterSpacing: 0.5,
            opacity: btnIn,
          }}
        >
          🌐 sifela-id.vercel.app
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ======================================================
// MAIN COMPOSITION (25s = 750 frames @ 30fps)
// ======================================================
export const SifelaPromoIG = () => {
  const frame = useCurrentFrame();

  const bgmVolume = interpolate(
    frame,
    [0, 24, 615, 705, 750],
    [0, 0.35, 0.35, 0.42, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.navyDark }}>
      {/* Upbeat BGM */}
      <Audio src={staticFile('bgm.mp3')} volume={bgmVolume} />

      {/* Transition Whooshes */}
      <Sequence from={132} durationInFrames={15}>
        <Audio src={staticFile('sfx-whoosh.mp3')} volume={0.35} />
      </Sequence>
      <Sequence from={282} durationInFrames={15}>
        <Audio src={staticFile('sfx-whoosh.mp3')} volume={0.35} />
      </Sequence>
      <Sequence from={462} durationInFrames={15}>
        <Audio src={staticFile('sfx-whoosh.mp3')} volume={0.35} />
      </Sequence>
      <Sequence from={612} durationInFrames={15}>
        <Audio src={staticFile('sfx-whoosh.mp3')} volume={0.35} />
      </Sequence>

      {/* CTA Pop */}
      <Sequence from={639} durationInFrames={12}>
        <Audio src={staticFile('sfx-pop.mp3')} volume={0.45} />
      </Sequence>

      {/* 5 Animated Scenes */}
      <Sequence from={0} durationInFrames={135}>
        <Scene1Hook />
      </Sequence>
      <Sequence from={135} durationInFrames={150}>
        <Scene2Brand />
      </Sequence>
      <Sequence from={285} durationInFrames={180}>
        <Scene3Showcase />
      </Sequence>
      <Sequence from={465} durationInFrames={150}>
        <Scene4Trust />
      </Sequence>
      <Sequence from={615} durationInFrames={135}>
        <Scene5CTA />
      </Sequence>
    </AbsoluteFill>
  );
};
