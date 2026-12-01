import React from 'react';
import { COLORS } from './theme';
import { BODY_FONT, DISPLAY_FONT, ROUND_FONT } from './fonts';

export const BrandLogo = ({ size = 96, style }) => (
  <svg viewBox="0 0 100 100" width={size} height={size} style={style}>
    <defs>
      <linearGradient id="brandGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#60A5FA" />
        <stop offset="100%" stopColor={COLORS.blue} />
      </linearGradient>
    </defs>
    <rect width="100" height="100" rx="28" fill="url(#brandGrad)" />
    <text
      x="50"
      y="70"
      textAnchor="middle"
      fontFamily="Arial"
      fontWeight="700"
      fontSize="58"
      fill="#FFFFFF"
    >
      S
    </text>
    <circle cx="76" cy="76" r="15" fill={COLORS.greenBright} stroke="#FFFFFF" strokeWidth="4" />
    <path d="M 69 76 L 74 81 L 84 70" stroke="#FFFFFF" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const BrandWordmark = ({ size = 92, color = COLORS.navy }) => (
  <div
    style={{
      fontFamily: DISPLAY_FONT,
      fontWeight: 700,
      fontSize: size,
      letterSpacing: -size * 0.035,
      color,
      lineHeight: 1,
    }}
  >
    Sifela<span style={{ color: COLORS.blue }}>.id</span>
  </div>
);

export const CalendarBlock = ({
  label,
  time,
  tone = 'red',
  rotate = 0,
  style,
}) => {
  const accent = tone === 'red' ? COLORS.red : COLORS.blue;
  const accentDark = tone === 'red' ? COLORS.redDark : '#1D4ED8';
  return (
    <div
      style={{
        width: 286,
        borderRadius: 22,
        overflow: 'hidden',
        background: '#FFFFFF',
        boxShadow: '0 18px 42px rgba(0,0,0,0.34)',
        transform: `rotate(${rotate}deg)`,
        ...style,
      }}
    >
      <div
        style={{
          background: `linear-gradient(120deg, ${accent}, ${accentDark})`,
          padding: '12px 18px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <span style={{ fontFamily: BODY_FONT, fontWeight: 800, fontSize: 22, color: '#FFFFFF', letterSpacing: 1 }}>
          {label}
        </span>
        <span style={{ fontFamily: BODY_FONT, fontWeight: 800, fontSize: 18, color: 'rgba(255,255,255,0.85)' }}>
          ⚠
        </span>
      </div>
      <div style={{ padding: '14px 18px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: 12,
            background: tone === 'red' ? '#FFE4E4' : '#E3EDFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 22,
          }}
        >
          {tone === 'red' ? '📕' : '🕒'}
        </div>
        <div>
          <div style={{ fontFamily: BODY_FONT, fontWeight: 800, fontSize: 24, color: COLORS.ink, lineHeight: 1.1 }}>
            {time}
          </div>
          <div style={{ fontFamily: BODY_FONT, fontWeight: 600, fontSize: 15, color: COLORS.muted }}>
            {tone === 'red' ? 'jam kuliah' : 'jam shift'}
          </div>
        </div>
      </div>
    </div>
  );
};

export const PulseButton = ({ scale = 1, children, style }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 16,
      padding: '30px 56px',
      borderRadius: 999,
      background: `linear-gradient(100deg, #60A5FA, ${COLORS.blue})`,
      color: '#FFFFFF',
      fontFamily: ROUND_FONT,
      fontWeight: 800,
      fontSize: 44,
      letterSpacing: -0.4,
      boxShadow: '0 22px 60px rgba(37,99,235,0.55), inset 0 2px 0 rgba(255,255,255,0.35)',
      transform: `scale(${scale})`,
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {children}
  </div>
);

const Row = ({ icon, iconBg, title, sub, tone = COLORS.ink }) => (
  <div style={{ display: 'flex', gap: 14, alignItems: 'center', padding: '13px 0' }}>
    <div
      style={{
        width: 46,
        height: 46,
        borderRadius: 14,
        background: iconBg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 23,
        flexShrink: 0,
      }}
    >
      {icon}
    </div>
    <div style={{ minWidth: 0 }}>
      <div style={{ fontFamily: BODY_FONT, fontWeight: 800, fontSize: 22, color: tone, lineHeight: 1.15 }}>
        {title}
      </div>
      <div style={{ fontFamily: BODY_FONT, fontWeight: 600, fontSize: 16, color: COLORS.muted, marginTop: 2 }}>
        {sub}
      </div>
    </div>
  </div>
);

export const PhoneMockup = ({ width = 400, style }) => (
  <div
    style={{
      width,
      borderRadius: 52,
      padding: 12,
      background: 'linear-gradient(160deg, #1E3A5F, #0B1733)',
      boxShadow: '0 30px 90px rgba(11,23,51,0.45), 0 0 0 2px rgba(255,255,255,0.12)',
      ...style,
    }}
  >
    <div
      style={{
        borderRadius: 42,
        background: '#FFFFFF',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      <div style={{ background: `linear-gradient(130deg, ${COLORS.blue}, #1D4ED8)`, padding: '26px 22px 22px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <BrandLogo size={44} />
          <div>
            <div style={{ fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: 26, color: '#FFFFFF' }}>Sifela.id</div>
            <div style={{ fontFamily: BODY_FONT, fontWeight: 600, fontSize: 13, color: 'rgba(255,255,255,0.82)' }}>
              Lowongan fleksibel
            </div>
          </div>
        </div>
        <div
          style={{
            marginTop: 16,
            background: 'rgba(255,255,255,0.18)',
            borderRadius: 14,
            padding: '10px 14px',
            fontFamily: BODY_FONT,
            fontWeight: 600,
            fontSize: 15,
            color: 'rgba(255,255,255,0.9)',
          }}
        >
          🔍 Barista • dekat kampus
        </div>
      </div>

      <div style={{ padding: '6px 20px 16px' }}>
        <div
          style={{
            marginTop: -12,
            background: '#ECFDF3',
            border: '2px solid #BBF7D0',
            borderRadius: 16,
            padding: '12px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            position: 'relative',
          }}
        >
          <span style={{ fontSize: 22 }}>✅</span>
          <div>
            <div style={{ fontFamily: BODY_FONT, fontWeight: 800, fontSize: 18, color: '#166534' }}>
              Jadwal sinkron
            </div>
            <div style={{ fontFamily: BODY_FONT, fontWeight: 600, fontSize: 13, color: '#15803D' }}>
              Tidak bentrok dengan kuliah
            </div>
          </div>
        </div>

        <Row icon="🕒" iconBg="#E3EDFF" title="Shift 16.00 – 20.00" sub="Selesai sebelum kelas malam" />
        <div style={{ height: 1, background: '#EDF2F9' }} />
        <Row icon="💸" iconBg="#FFF7DB" title="Rp 25.000 / jam" sub="Upah transparan sejak awal" />
        <div style={{ height: 1, background: '#EDF2F9' }} />
        <Row icon="📍" iconBg="#FFE7E7" title="0,8 km dari kampus" sub="Bisa jalan kaki 10 menit" />
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-around',
          padding: '14px 0 18px',
          borderTop: '1px solid #EDF2F9',
          fontFamily: BODY_FONT,
          fontWeight: 700,
          fontSize: 13,
          color: COLORS.muted,
        }}
      >
        <span style={{ color: COLORS.blue }}>Beranda</span>
        <span>Cari</span>
        <span>Jadwal</span>
        <span>Profil</span>
      </div>
    </div>
  </div>
);

export const FloatingTag = ({ icon, title, sub, iconBg = '#FFFFFF', style }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      background: '#FFFFFF',
      borderRadius: 20,
      padding: '14px 20px',
      boxShadow: '0 16px 40px rgba(11,23,51,0.22)',
      ...style,
    }}
  >
    <div
      style={{
        width: 46,
        height: 46,
        borderRadius: 14,
        background: iconBg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 24,
      }}
    >
      {icon}
    </div>
    <div>
      <div style={{ fontFamily: BODY_FONT, fontWeight: 800, fontSize: 22, color: COLORS.ink, lineHeight: 1.1 }}>
        {title}
      </div>
      {sub ? (
        <div style={{ fontFamily: BODY_FONT, fontWeight: 600, fontSize: 15, color: COLORS.muted, marginTop: 2 }}>
          {sub}
        </div>
      ) : null}
    </div>
  </div>
);
