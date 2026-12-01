import React from 'react';
import { AbsoluteFill, interpolate, spring } from 'remotion';
import { clamp, COLORS, safeStyle } from './theme';
import { BODY_FONT, DISPLAY_FONT } from './fonts';

export const SafeScene = ({ background, children, style }) => (
  <AbsoluteFill style={{ background, overflow: 'hidden', ...style }}>
    <div style={safeStyle}>{children}</div>
  </AbsoluteFill>
);

export const RejectBubble = ({ frame, fps, start, text }) => {
  if (frame < start) return null;

  const progress = spring({
    frame: frame - start,
    fps,
    config: { damping: 11, stiffness: 190, mass: 0.8 },
  });
  const scale = interpolate(progress, [0, 1], [0.72, 1]);
  const lift = interpolate(progress, [0, 1], [46, 0]);
  const jitter = Math.sin((frame - start) * 2.1) * clamp(frame - start, [0, 8, 20], [7, 3, 0]);
  const rotate = clamp(progress, [0, 1], [-3.2, -1.2]);

  return (
    <div
      style={{
        alignSelf: 'flex-start',
        maxWidth: '100%',
        opacity: progress,
        transform: `translate(${jitter}px, ${lift}px) scale(${scale}) rotate(${rotate}deg)`,
        transformOrigin: 'left center',
        background: 'rgba(255,255,255,0.07)',
        border: `2px solid ${COLORS.red}`,
        borderRadius: 30,
        padding: '26px 32px',
        marginBottom: 26,
        boxShadow: '0 18px 50px rgba(0,0,0,0.28)',
        backdropFilter: 'blur(6px)',
      }}
    >
      <span
        style={{
          fontFamily: BODY_FONT,
          fontSize: 42,
          fontWeight: 800,
          lineHeight: 1.18,
          color: COLORS.white,
          letterSpacing: -0.5,
        }}
      >
        {text}
      </span>
    </div>
  );
};

export const FeatureCard = ({ frame, fps, start, title, description }) => {
  if (frame < start) return null;

  const progress = spring({
    frame: frame - start,
    fps,
    config: { damping: 14, stiffness: 170, mass: 0.9 },
  });
  const slide = interpolate(progress, [0, 1], [90, 0]);
  const checkPop = spring({
    frame: frame - start - 4,
    fps,
    config: { damping: 9, stiffness: 220, mass: 0.6 },
  });

  return (
    <div
      style={{
        display: 'flex',
        gap: 22,
        alignItems: 'flex-start',
        opacity: progress,
        transform: `translateX(${slide}px)`,
        background: COLORS.offWhite,
        borderLeft: `9px solid ${COLORS.blue}`,
        borderRadius: 26,
        padding: '28px 30px',
        marginBottom: 24,
        boxShadow: '0 12px 30px rgba(10,27,61,0.08)',
      }}
    >
      <div
        style={{
          flexShrink: 0,
          width: 62,
          height: 62,
          borderRadius: '50%',
          background: COLORS.green,
          color: COLORS.white,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: DISPLAY_FONT,
          fontSize: 40,
          fontWeight: 700,
          transform: `scale(${interpolate(checkPop, [0, 1], [0.3, 1])})`,
        }}
      >
        ✓
      </div>
      <div>
        <div
          style={{
            fontFamily: BODY_FONT,
            fontSize: 35,
            fontWeight: 800,
            lineHeight: 1.16,
            color: COLORS.ink,
            letterSpacing: -0.6,
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontFamily: BODY_FONT,
            fontSize: 25,
            fontWeight: 500,
            lineHeight: 1.25,
            color: COLORS.muted,
            marginTop: 10,
          }}
        >
          {description}
        </div>
      </div>
    </div>
  );
};

export const BrandMark = ({ size = 128 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.28,
      background: `linear-gradient(145deg, ${COLORS.blueBright}, ${COLORS.blue})`,
      color: COLORS.white,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: DISPLAY_FONT,
      fontSize: size * 0.62,
      fontWeight: 700,
      boxShadow: '0 20px 45px rgba(37,99,235,0.35)',
    }}
  >
    S
  </div>
);
