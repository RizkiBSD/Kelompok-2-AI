import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { CafeBackground, RoomBackground, SifelaBackground, StreetBackground } from './backgrounds';
import { BrandLogo, BrandWordmark, CalendarBlock, FloatingTag, PhoneMockup, PulseButton } from './components';
import { StudentCharacter } from './StudentCharacter';
import { BODY_FONT, ROUND_FONT } from './fonts';
import { clamp, COLORS, ease, sceneFade, SCENE_BOUNDS } from './theme';

const Camera = ({ zoom = 1, x = 0, y = 0, rotate = 0, children }) => (
  <AbsoluteFill
    style={{
      transform: `scale(${zoom}) translate(${x}px, ${y}px) rotate(${rotate}deg)`,
      transformOrigin: '50% 46%',
      willChange: 'transform',
    }}
  >
    {children}
  </AbsoluteFill>
);

const Starburst = ({ size = 260, color = '#FFD54A', opacity = 0.9, style }) => (
  <svg viewBox="-100 -100 200 200" width={size} height={size} style={{ position: 'absolute', ...style }} opacity={opacity}>
    <path
      d="M 0 -96 L 18 -34 L 76 -58 L 40 -8 L 92 20 L 30 30 L 40 90 L 0 46 L -40 90 L -30 30 L -92 20 L -40 -8 L -76 -58 L -18 -34 Z"
      fill={color}
    />
  </svg>
);

const TagPill = ({ children, tone = COLORS.red, style }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10,
      background: tone,
      color: '#FFFFFF',
      fontFamily: ROUND_FONT,
      fontWeight: 800,
      fontSize: 34,
      padding: '12px 28px',
      borderRadius: 999,
      boxShadow: '0 14px 34px rgba(0,0,0,0.28)',
      ...style,
    }}
  >
    {children}
  </div>
);

/* ------------------------------------------------------------------ */
/* Scene 1 — Masalah: jadwal bentrok                                    */
/* ------------------------------------------------------------------ */
export const Scene1 = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = SCENE_BOUNDS.scene1.duration;

  const progress = clamp(frame, [0, duration], [0, 1]);
  const zoom = 1.04 + ease(progress) * 0.08;
  const shakeAmp = clamp(frame, [0, 14, 100, duration], [0, 9, 8, 2]);
  const shakeX = Math.sin(frame * 2.2) * shakeAmp;
  const shakeY = Math.cos(frame * 1.7) * shakeAmp * 0.6;

  const collide = Math.abs(Math.sin(frame * 0.17));
  const flash = clamp(Math.sin(frame * 0.34), [0, 1], [0, 1]);

  const badge = spring({ frame: frame - 6, fps, config: { damping: 11, stiffness: 180, mass: 0.7 } });
  const bob = Math.sin(frame * 0.11) * 6;

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Camera zoom={zoom} x={shakeX - 12} y={shakeY - 20} rotate={Math.sin(frame * 1.3) * 0.35 * shakeAmp * 0.12}>
        <RoomBackground />

        {/* Blok kalender vs shift bertabrakan */}
        <div
          style={{
            position: 'absolute',
            left: 520 - collide * 34,
            top: 350,
            zIndex: 4,
            opacity: 0.72 + flash * 0.28,
          }}
        >
          <CalendarBlock
            label="KULIAH"
            time="08.00 – 10.00"
            tone="blue"
            rotate={-7 + collide * 3}
            style={{ boxShadow: '0 20px 44px rgba(0,0,0,0.4)' }}
          />
        </div>
        <div
          style={{
            position: 'absolute',
            left: 600 + collide * 30,
            top: 500,
            zIndex: 5,
            opacity: 0.72 + flash * 0.28,
          }}
        >
          <CalendarBlock
            label="SHIFT KERJA"
            time="08.00 – 12.00"
            tone="red"
            rotate={8 - collide * 3}
          />
        </div>

        <Starburst
          size={260}
          color="#FFD54A"
          opacity={0.55 + flash * 0.35}
          style={{ left: 620, top: 438, transform: `scale(${0.8 + flash * 0.3}) rotate(${frame * 1.5}deg)` }}
        />

        <div
          style={{
            position: 'absolute',
            left: 600,
            top: 288,
            opacity: badge,
            transform: `scale(${0.7 + badge * 0.3}) rotate(-3deg)`,
            zIndex: 6,
          }}
        >
          <TagPill tone={COLORS.red}>
            <span style={{ fontSize: 30 }}>⚠</span> BENTROK!
          </TagPill>
        </div>

        {/* Karakter stres memegang kepala */}
        <div style={{ position: 'absolute', left: 24, top: 640, zIndex: 3 }}>
          <StudentCharacter
            width={520}
            expression="stress"
            pose="head"
            frame={frame}
            bob={bob}
            tilt={-2.4 + Math.sin(frame * 0.4) * 1.2}
          />
        </div>

        {/* Keterangan kecil */}
        <div
          style={{
            position: 'absolute',
            left: 150,
            top: 420,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            opacity: clamp(frame, [20, 34], [0, 1]),
            transform: `translateX(${interpolate(badge, [0, 1], [-30, 0])}px)`,
            zIndex: 6,
          }}
        >
          <div style={{ fontFamily: ROUND_FONT, fontWeight: 800, fontSize: 36, color: '#FFD54A' }}>
            Kuliah padat…
          </div>
          <div style={{ fontFamily: ROUND_FONT, fontWeight: 700, fontSize: 28, color: '#D6E4FF' }}>
            jadwal selalu tabrakan
          </div>
        </div>
      </Camera>
      <AbsoluteFill style={{ background: 'rgba(10,20,44,0.12)', opacity: sceneFade(frame, duration, 14), pointerEvents: 'none' }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Scene 2 — Masalah: gaji tidak jelas & jauh dari kampus               */
/* ------------------------------------------------------------------ */
export const Scene2 = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = SCENE_BOUNDS.scene2.duration;

  const progress = clamp(frame, [0, duration], [0, 1]);
  const zoom = 1.05 + ease(progress) * 0.09;
  const panX = -24 + ease(progress) * 58;
  const bob = Math.sin(frame * 0.1) * 7;

  const sign = spring({ frame: frame - 8, fps, config: { damping: 13, stiffness: 170, mass: 0.8 } });
  const tag = spring({ frame: frame - 34, fps, config: { damping: 12, stiffness: 180, mass: 0.8 } });

  const questionMarks = [
    { x: 610, y: 300, size: 130, color: '#FFD54A', phase: 0.4, rot: -12 },
    { x: 820, y: 400, size: 96, color: '#8CCBFF', phase: 1.6, rot: 14 },
    { x: 700, y: 540, size: 72, color: '#FFFFFF', phase: 2.7, rot: -8 },
  ];

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Camera zoom={zoom} x={panX} y={-10} rotate={0}>
        <StreetBackground />

        {/* Tanda kampus jauh */}
        <div
          style={{
            position: 'absolute',
            left: 170,
            top: 304,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            background: '#FFFFFF',
            borderRadius: 18,
            padding: '14px 22px',
            boxShadow: '0 16px 36px rgba(11,23,51,0.28)',
            opacity: sign,
            transform: `translateY(${(1 - sign) * -26}px)`,
            zIndex: 6,
          }}
        >
          <span style={{ fontSize: 30 }}>📍</span>
          <div>
            <div style={{ fontFamily: BODY_FONT, fontWeight: 800, fontSize: 24, color: COLORS.ink }}>KAMPUS</div>
            <div style={{ fontFamily: BODY_FONT, fontWeight: 700, fontSize: 17, color: COLORS.red }}>12 km dari sini</div>
          </div>
        </div>

        {/* Tanda tanya melayang */}
        {questionMarks.map((item, index) => (
          <div
            key={index}
            style={{
              position: 'absolute',
              left: item.x,
              top: item.y + Math.sin(frame * 0.09 + item.phase) * 16,
              fontFamily: ROUND_FONT,
              fontWeight: 800,
              fontSize: item.size,
              color: item.color,
              transform: `rotate(${item.rot + Math.sin(frame * 0.06 + item.phase) * 5}deg)`,
              textShadow: '0 8px 24px rgba(0,0,0,0.28)',
              opacity: 0.92,
              zIndex: 6,
            }}
          >
            ?
          </div>
        ))}

        {/* Koin samar */}
        {[
          { x: 680, y: 1260, r: 30, p: 0.3 },
          { x: 800, y: 1180, r: 22, p: 1.2 },
          { x: 840, y: 1320, r: 26, p: 2.2 },
          { x: 600, y: 1360, r: 18, p: 3.1 },
        ].map((coin, index) => (
          <div
            key={index}
            style={{
              position: 'absolute',
              left: coin.x,
              top: coin.y + Math.sin(frame * 0.07 + coin.p) * 12,
              width: coin.r * 2,
              height: coin.r * 2,
              borderRadius: '50%',
              border: '4px solid #F5D36A',
              background: 'rgba(245,211,106,0.16)',
              color: '#F5D36A',
              fontFamily: ROUND_FONT,
              fontWeight: 800,
              fontSize: coin.r * 0.8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: 0.5,
              transform: `rotate(${Math.sin(frame * 0.05 + coin.p) * 14}deg)`,
              zIndex: 5,
            }}
          >
            Rp
          </div>
        ))}

        <div
          style={{
            position: 'absolute',
            left: 560,
            top: 740,
            opacity: tag,
            transform: `scale(${0.8 + tag * 0.2}) rotate(3deg)`,
            zIndex: 7,
          }}
        >
          <TagPill tone="#B4233C">GAJI ???</TagPill>
        </div>

        {/* Karakter bingung memegang dompet kosong */}
        <div style={{ position: 'absolute', left: 150, top: 600, zIndex: 4 }}>
          <StudentCharacter
            width={540}
            expression="confused"
            pose="wallet"
            frame={frame}
            bob={bob}
            tilt={Math.sin(frame * 0.07) * 1.6}
          />
        </div>
      </Camera>
      <AbsoluteFill style={{ background: 'rgba(20,26,52,0.1)', opacity: sceneFade(frame, duration, 12), pointerEvents: 'none' }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Scene 3 — Solusi: Sifela.id                                          */
/* ------------------------------------------------------------------ */
export const Scene3 = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = SCENE_BOUNDS.scene3.duration;

  const progress = clamp(frame, [0, duration], [0, 1]);
  const zoom = 1.12 - ease(progress) * 0.1;
  const bob = Math.sin(frame * 0.09) * 6;

  const phone = spring({ frame: frame - 6, fps, config: { damping: 14, stiffness: 150, mass: 0.9 } });
  const tagA = spring({ frame: frame - 22, fps, config: { damping: 12, stiffness: 170, mass: 0.8 } });
  const tagB = spring({ frame: frame - 38, fps, config: { damping: 12, stiffness: 170, mass: 0.8 } });
  const sparkle = 0.5 + Math.sin(frame * 0.12) * 0.5;

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Camera zoom={zoom} x={-18} y={-8} rotate={0}>
        <SifelaBackground />

        {/* Karakter senang membawa smartphone */}
        <div style={{ position: 'absolute', left: 36, top: 640, zIndex: 4 }}>
          <StudentCharacter
            width={510}
            expression="happy"
            pose="phone"
            frame={frame}
            bob={bob}
            tilt={Math.sin(frame * 0.08) * 1.2}
          />
        </div>

        {/* Phone mockup UI Sifela.id */}
        <div
          style={{
            position: 'absolute',
            left: 560,
            top: 448 + Math.sin(frame * 0.06) * 8,
            zIndex: 5,
            opacity: phone,
            transform: `translateY(${(1 - phone) * 60}px) scale(${0.86 + phone * 0.14}) rotate(${-3 + Math.sin(frame * 0.05) * 1.2}deg)`,
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: -40,
              borderRadius: 70,
              background: 'radial-gradient(circle, rgba(96,165,250,0.45), rgba(96,165,250,0))',
              filter: 'blur(10px)',
            }}
          />
          <PhoneMockup width={370} style={{ position: 'relative' }} />
        </div>

        <div
          style={{
            position: 'absolute',
            left: 468,
            top: 292,
            zIndex: 7,
            opacity: tagA,
            transform: `translateY(${(1 - tagA) * 24}px) scale(${0.9 + tagA * 0.1})`,
          }}
        >
          <FloatingTag icon="✅" iconBg="#ECFDF3" title="Jadwal sinkron" sub="tanpa bentrok" />
        </div>

        <div
          style={{
            position: 'absolute',
            left: 160,
            top: 372,
            zIndex: 7,
            opacity: tagB,
            transform: `translateY(${(1 - tagB) * 24}px) scale(${0.9 + tagB * 0.1})`,
          }}
        >
          <FloatingTag icon="🤖" iconBg="#E3EDFF" title="Saringan otomatis" />
        </div>

        <div
          style={{
            position: 'absolute',
            left: 560,
            top: 1300,
            zIndex: 7,
            opacity: tagB,
            transform: `translateX(${(1 - tagB) * 34}px)`,
          }}
        >
          <FloatingTag icon="📍" iconBg="#FFE7E7" title="0,8 km dari kampus" sub="dekat & terjangkau" />
        </div>

        {/* Kilau */}
        <Starburst
          size={190}
          color="#FFFFFF"
          opacity={0.35 + sparkle * 0.4}
          style={{ left: 840, top: 352, transform: `rotate(${frame * 1.2}deg)` }}
        />
      </Camera>
      <AbsoluteFill style={{ background: '#FFFFFF', opacity: sceneFade(frame, duration, 14) * 0.1, pointerEvents: 'none' }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Scene 4 — Hasil & CTA: kafe + kartu promosi                          */
/* ------------------------------------------------------------------ */
export const Scene4 = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const duration = SCENE_BOUNDS.scene4.duration;

  const progress = clamp(frame, [0, duration], [0, 1]);
  const zoom = 1.03 + ease(progress) * 0.06;
  const bob = Math.sin(frame * 0.1) * 5;

  const card = spring({ frame: frame - 8, fps, config: { damping: 15, stiffness: 140, mass: 1 } });
  const button = spring({ frame: frame - 26, fps, config: { damping: 11, stiffness: 180, mass: 0.8 } });
  const pulse = frame > 44 ? 1 + 0.04 * Math.sin((frame - 44) * 0.22) : 1;
  const confetti = 0.55 + Math.sin(frame * 0.1) * 0.45;

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Camera zoom={zoom} x={0} y={-14} rotate={0}>
        <CafeBackground />

        {/* Kartu promosi atas */}
        <div
          style={{
            position: 'absolute',
            left: 130,
            top: 268,
            width: 820,
            borderRadius: 32,
            background: 'rgba(255,255,255,0.96)',
            boxShadow: '0 30px 80px rgba(58,36,24,0.32)',
            border: '2px solid rgba(255,255,255,0.9)',
            padding: '28px 34px',
            display: 'flex',
            alignItems: 'center',
            gap: 26,
            opacity: card,
            transform: `translateY(${(1 - card) * -40}px) scale(${0.94 + card * 0.06})`,
            zIndex: 8,
          }}
        >
          <BrandLogo size={92} />
          <div style={{ flex: 1 }}>
            <BrandWordmark size={70} />
            <div style={{ fontFamily: BODY_FONT, fontWeight: 700, fontSize: 24, color: COLORS.muted, marginTop: 4 }}>
              Kerja fleksibel, dekat kampus.
            </div>
          </div>
          <div
            style={{
              background: '#ECFDF3',
              color: '#15803D',
              fontFamily: ROUND_FONT,
              fontWeight: 800,
              fontSize: 26,
              padding: '10px 20px',
              borderRadius: 999,
              border: '2px solid #BBF7D0',
              whiteSpace: 'nowrap',
            }}
          >
            GRATIS
          </div>
        </div>

        {/* Karakter barista percaya diri */}
        <div style={{ position: 'absolute', left: 268, top: 536, zIndex: 5 }}>
          <StudentCharacter
            width={520}
            expression="proud"
            pose="hip"
            outfit="apron"
            frame={frame}
            bob={bob}
            tilt={Math.sin(frame * 0.07) * 1}
          />
        </div>

        {/* Ornamen kilau */}
        <div
          style={{
            position: 'absolute',
            left: 158,
            top: 760,
            opacity: confetti,
            zIndex: 6,
            fontFamily: ROUND_FONT,
            fontWeight: 800,
            fontSize: 54,
            color: COLORS.yellow,
            transform: `rotate(${Math.sin(frame * 0.08) * 12}deg)`,
          }}
        >
          ✦
        </div>
        <div
          style={{
            position: 'absolute',
            left: 900,
            top: 900,
            opacity: 1 - confetti,
            zIndex: 6,
            fontFamily: ROUND_FONT,
            fontWeight: 800,
            fontSize: 46,
            color: '#FFFFFF',
            transform: `rotate(${Math.cos(frame * 0.08) * 12}deg)`,
          }}
        >
          ✦
        </div>

        {/* Tombol CTA berdenyut */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 1196,
            display: 'flex',
            justifyContent: 'center',
            zIndex: 9,
            opacity: button,
            transform: `translateY(${(1 - button) * 34}px)`,
          }}
        >
          <div style={{ position: 'relative' }}>
            <div
              style={{
                position: 'absolute',
                inset: -18,
                borderRadius: 999,
                background: 'rgba(59,130,246,0.28)',
                filter: 'blur(8px)',
                transform: `scale(${pulse})`,
              }}
            />
            <PulseButton scale={button * pulse}>
              <span style={{ fontSize: 34 }}>🚀</span> Daftar Gratis Sekarang
            </PulseButton>
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 1338,
            display: 'flex',
            justifyContent: 'center',
            opacity: button,
            zIndex: 9,
          }}
        >
          <div
            style={{
              fontFamily: BODY_FONT,
              fontWeight: 800,
              fontSize: 32,
              color: '#FFF6E4',
              textShadow: '0 3px 12px rgba(58,36,24,0.55)',
              letterSpacing: 0.4,
            }}
          >
            sifela-id.vercel.app
          </div>
        </div>
      </Camera>
      <AbsoluteFill style={{ background: 'rgba(58,36,24,0.06)', opacity: sceneFade(frame, duration, 14), pointerEvents: 'none' }} />
    </AbsoluteFill>
  );
};
