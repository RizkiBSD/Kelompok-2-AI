import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import narration from './narration.json';
import { ROUND_FONT } from './fonts';
import { COLORS } from './theme';

const normalize = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '');
const KEYWORDS = new Set(narration.keywords);

const tokenize = (text) => text.split(/\s+/).filter(Boolean);

/**
 * Subtitle karaoke: satu frasa per waktu, kata muncul dengan spring,
 * kata kunci diberi warna kuning/biru, area bawah-tengah safe-zone IG.
 */
export const Subtitles = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;

  const phrases = narration.phrases;
  let phraseIndex = phrases.length - 1;
  if (time < phrases[0].start) {
    phraseIndex = 0;
  } else {
    for (let i = 0; i < phrases.length; i += 1) {
      if (time >= phrases[i].start && time < phrases[i].end) {
        phraseIndex = i;
        break;
      }
    }
  }

  const phrase = phrases[phraseIndex];
  const tokens = tokenize(phrase.text);
  const timings = phrase.words;

  const startFrame = phrase.start * fps;
  const endFrame = phrase.end * fps;
  const boxSpring = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 16, stiffness: 190, mass: 0.7 },
  });
  const exit = Math.min(1, Math.max(0, (endFrame - frame) / 4));

  const longPhrase = phrase.text.length > 58;
  const fontSize = longPhrase ? 42 : 46;

  return (
    <div
      id="karaoke-subtitles"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 296,
        display: 'flex',
        justifyContent: 'center',
        paddingLeft: 88,
        paddingRight: 88,
        zIndex: 50,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          maxWidth: 900,
          opacity: Math.min(boxSpring, exit),
          transform: `translateY(${(1 - boxSpring) * 22}px) scale(${0.95 + boxSpring * 0.05})`,
          background: 'rgba(6, 15, 36, 0.88)',
          border: '2px solid rgba(255,255,255,0.16)',
          borderRadius: 28,
          padding: '20px 34px 24px',
          boxShadow: '0 18px 60px rgba(0,0,0,0.45)',
          backdropFilter: 'blur(8px)',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            alignItems: 'baseline',
            columnGap: '0.28em',
            rowGap: 2,
            fontFamily: ROUND_FONT,
            fontWeight: 800,
            fontSize,
            lineHeight: 1.18,
            color: COLORS.white,
            textAlign: 'center',
            textShadow: '0 3px 10px rgba(0,0,0,0.35)',
          }}
        >
          {tokens.map((token, index) => {
            const timing = timings[index] ?? timings[timings.length - 1];
            const wordStart = timing.start * fps;
            const pop = spring({
              frame: frame - wordStart,
              fps,
              config: { damping: 11, stiffness: 230, mass: 0.5 },
            });
            const spoken = time >= timing.start;
            const keyword = KEYWORDS.has(normalize(token));
            const accent = keyword
              ? index % 2 === 0
                ? COLORS.yellow
                : '#8CCBFF'
              : COLORS.white;

            return (
              <span
                key={`${phraseIndex}-${index}`}
                style={{
                  display: 'inline-block',
                  color: accent,
                  opacity: spoken ? 1 : 0.32,
                  transform: `translateY(${(1 - pop) * 8}px) scale(${spoken ? 0.86 + pop * 0.14 : 0.9})`,
                  transformOrigin: 'center bottom',
                  transition: 'none',
                  textShadow: keyword && spoken ? '0 0 18px rgba(255,213,74,0.25)' : undefined,
                }}
              >
                {token}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};
