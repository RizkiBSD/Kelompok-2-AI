import React from 'react';
import { COLORS } from './theme';

const SKIN = COLORS.skin;
const SKIN_SHADE = COLORS.skinShade;
const HOODIE = COLORS.hoodie;
const HOODIE_DARK = COLORS.hoodieDark;
const HAIR = COLORS.hair;
const INK = '#2B3345';

const Hand = ({ x, y, rotate = 0, thumb = false }) => (
  <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
    <circle r="27" fill={SKIN} stroke={SKIN_SHADE} strokeWidth="3" />
    {thumb ? (
      <rect x="-9" y="-42" width="18" height="26" rx="9" fill={SKIN} stroke={SKIN_SHADE} strokeWidth="3" />
    ) : (
      <path d="M -12 8 Q 0 14 12 8" stroke={SKIN_SHADE} strokeWidth="3" fill="none" strokeLinecap="round" />
    )}
  </g>
);

const Arm = ({ d, color = HOODIE, width = 56 }) => (
  <path d={d} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round" />
);

const Wallet = ({ x, y }) => (
  <g transform={`translate(${x} ${y}) rotate(-8)`}>
    <rect x="-40" y="-24" width="80" height="48" rx="10" fill="#7A5433" stroke="#5A3C22" strokeWidth="3" />
    <rect x="-40" y="-24" width="80" height="18" rx="9" fill="#8E6440" />
    <rect x="-12" y="-2" width="24" height="12" rx="6" fill="#FFD54A" />
  </g>
);

export const StudentCharacter = ({
  width = 520,
  expression = 'stress',
  pose = 'head',
  outfit = 'hoodie',
  frame = 0,
  bob = 0,
  tilt = 0,
  style,
}) => {
  const height = width * (640 / 420);
  const blink = (expression === 'happy' || expression === 'proud') && frame % 94 > 87;

  const eyebrows = {
    stress: (
      <>
        <path d="M 148 190 L 196 200" stroke={HAIR} strokeWidth="9" strokeLinecap="round" />
        <path d="M 272 190 L 224 200" stroke={HAIR} strokeWidth="9" strokeLinecap="round" />
      </>
    ),
    confused: (
      <>
        <path d="M 148 186 Q 172 176 196 188" stroke={HAIR} strokeWidth="9" strokeLinecap="round" fill="none" />
        <path d="M 224 196 L 272 192" stroke={HAIR} strokeWidth="9" strokeLinecap="round" />
      </>
    ),
    happy: (
      <>
        <path d="M 148 188 Q 172 174 196 186" stroke={HAIR} strokeWidth="9" strokeLinecap="round" fill="none" />
        <path d="M 224 186 Q 248 174 272 188" stroke={HAIR} strokeWidth="9" strokeLinecap="round" fill="none" />
      </>
    ),
    proud: (
      <>
        <path d="M 148 192 Q 172 176 196 190" stroke={HAIR} strokeWidth="9" strokeLinecap="round" fill="none" />
        <path d="M 224 188 L 272 188" stroke={HAIR} strokeWidth="9" strokeLinecap="round" />
      </>
    ),
  }[expression];

  const eyes = {
    stress: (
      <>
        <path d="M 156 228 Q 172 214 188 228" stroke={INK} strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M 232 228 Q 248 214 264 228" stroke={INK} strokeWidth="7" fill="none" strokeLinecap="round" />
      </>
    ),
    confused: (
      <>
        <circle cx="172" cy="229" r="11" fill={INK} />
        <circle cx="176" cy="225" r="3.4" fill="#FFFFFF" />
        <path d="M 234 230 Q 248 219 262 230" stroke={INK} strokeWidth="7" fill="none" strokeLinecap="round" />
      </>
    ),
    happy: blink ? (
      <>
        <path d="M 156 230 Q 172 238 188 230" stroke={INK} strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M 232 230 Q 248 238 264 230" stroke={INK} strokeWidth="7" fill="none" strokeLinecap="round" />
      </>
    ) : (
      <>
        <circle cx="172" cy="228" r="13" fill={INK} />
        <circle cx="176" cy="223" r="4.4" fill="#FFFFFF" />
        <circle cx="248" cy="228" r="13" fill={INK} />
        <circle cx="252" cy="223" r="4.4" fill="#FFFFFF" />
      </>
    ),
    proud: blink ? (
      <>
        <path d="M 156 230 Q 172 238 188 230" stroke={INK} strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M 232 230 Q 248 238 264 230" stroke={INK} strokeWidth="7" fill="none" strokeLinecap="round" />
      </>
    ) : (
      <>
        <circle cx="172" cy="228" r="13" fill={INK} />
        <circle cx="176" cy="223" r="4.4" fill="#FFFFFF" />
        <circle cx="248" cy="228" r="13" fill={INK} />
        <circle cx="252" cy="223" r="4.4" fill="#FFFFFF" />
      </>
    ),
  }[expression];

  const mouth = {
    stress: (
      <path d="M 188 276 Q 199 266 210 276 Q 221 286 232 276" stroke="#8B2B3B" strokeWidth="6" fill="none" strokeLinecap="round" />
    ),
    confused: (
      <ellipse cx="210" cy="278" rx="14" ry="11" fill="#8B2B3B" />
    ),
    happy: (
      <g>
        <path d="M 184 266 Q 210 300 236 266 Z" fill="#8B2B3B" />
        <path d="M 200 282 Q 210 292 220 282" fill="#FF8A8A" />
      </g>
    ),
    proud: (
      <g>
        <path d="M 186 270 Q 210 296 234 270" stroke="#8B2B3B" strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M 198 278 Q 210 286 222 278" stroke="#FFFFFF" strokeWidth="5" fill="none" strokeLinecap="round" />
      </g>
    ),
  }[expression];

  const renderArms = () => {
    if (pose === 'head') {
      return (
        <g>
          <Arm d="M 146 342 C 96 310 92 232 132 184" />
          <Arm d="M 274 342 C 324 310 328 232 288 184" />
          <Hand x={132} y={182} rotate={-32} />
          <Hand x={288} y={182} rotate={32} />
        </g>
      );
    }

    if (pose === 'wallet') {
      return (
        <g>
          <Arm d="M 146 342 C 114 372 124 410 176 404" />
          <Wallet x={176} y={400} />
          <Hand x={176} y={402} rotate={-10} />
          <Arm d="M 274 342 C 320 316 326 260 292 226" />
          <Hand x={292} y={224} rotate={10} />
        </g>
      );
    }

    if (pose === 'phone') {
      return (
        <g>
          <Arm d="M 146 342 C 120 386 120 430 134 464" />
          <Hand x={134} y={466} rotate={0} />
          <Arm d="M 274 342 C 322 354 338 398 320 438" />
          <g transform="translate(320 414) rotate(8)">
            <rect x="-27" y="-48" width="54" height="96" rx="12" fill="#0B1733" stroke="#FFFFFF" strokeWidth="3" />
            <rect x="-21" y="-41" width="42" height="78" rx="8" fill="#63A8FF" />
            <rect x="-15" y="-32" width="30" height="5" rx="2.5" fill="#FFFFFF" opacity="0.9" />
            <rect x="-15" y="-21" width="22" height="5" rx="2.5" fill="#FFFFFF" opacity="0.7" />
            <circle cx="0" cy="8" r="11" fill="#22C55E" />
            <path d="M -5 8 L -1 13 L 6 3" stroke="#FFFFFF" strokeWidth="3.4" fill="none" strokeLinecap="round" />
          </g>
          <Hand x={320} y={438} rotate={-16} />
        </g>
      );
    }

    // pose === 'hip'
    return (
      <g>
        <Arm d="M 146 342 C 108 360 100 412 138 434" />
        <Hand x={138} y={434} rotate={0} />
        <Arm d="M 274 342 C 320 350 344 388 330 420" />
        <Hand x={330} y={420} rotate={0} thumb />
      </g>
    );
  };

  return (
    <svg
      viewBox="0 0 420 640"
      width={width}
      height={height}
      style={{ overflow: 'visible', ...style }}
    >
      <defs>
        <linearGradient id="hoodieGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2A4E77" />
          <stop offset="100%" stopColor={HOODIE} />
        </linearGradient>
        <linearGradient id="skinGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F6C79C" />
          <stop offset="100%" stopColor={SKIN} />
        </linearGradient>
      </defs>

      <ellipse cx="210" cy="624" rx="132" ry="15" fill="#0B1733" opacity="0.2" />

      <g transform={`translate(0 ${bob}) rotate(${tilt} 210 430)`}>
        {/* Kaki */}
        <path d="M 158 506 L 158 596 C 158 610 168 618 182 618 L 198 618 L 198 506 Z" fill={HOODIE_DARK} />
        <path d="M 222 506 L 222 618 L 238 618 C 252 618 262 610 262 596 L 262 506 Z" fill={HOODIE_DARK} />
        <rect x="146" y="604" width="66" height="26" rx="12" fill="#101A2C" />
        <rect x="208" y="604" width="66" height="26" rx="12" fill="#101A2C" />

        {/* Badan / hoodie */}
        <path
          d="M 210 290 C 172 290 148 304 136 326 L 104 460 C 98 496 120 516 152 516 L 268 516 C 300 516 322 496 316 460 L 284 326 C 272 304 248 290 210 290 Z"
          fill="url(#hoodieGrad)"
          stroke="#12233B"
          strokeWidth="4"
        />
        {/* Hood */}
        <path d="M 158 300 C 166 338 254 338 262 300 C 270 320 250 334 210 334 C 170 334 150 320 158 300 Z" fill="#162B45" />
        {/* Kaos biru muda di kerah */}
        <path d="M 178 298 C 188 320 232 320 242 298 C 236 314 184 314 178 298 Z" fill="#BFE3FF" />

        {/* Saku hoodie + resleting */}
        <path d="M 210 336 L 210 512" stroke="#16304D" strokeWidth="3" />
        <path d="M 164 446 Q 210 462 256 446 L 252 496 Q 210 508 168 496 Z" fill="#17314F" opacity="0.75" />
        <path d="M 196 314 L 194 354" stroke="#EAF1FF" strokeWidth="5" strokeLinecap="round" />
        <path d="M 224 314 L 226 354" stroke="#EAF1FF" strokeWidth="5" strokeLinecap="round" />
        <circle cx="194" cy="357" r="5" fill="#EAF1FF" />
        <circle cx="226" cy="357" r="5" fill="#EAF1FF" />

        {/* Apron barista */}
        {outfit === 'apron' && (
          <g>
            <path d="M 176 340 C 170 314 178 298 196 292" stroke={COLORS.cream} strokeWidth="11" fill="none" strokeLinecap="round" />
            <path d="M 244 340 C 250 314 242 298 224 292" stroke={COLORS.cream} strokeWidth="11" fill="none" strokeLinecap="round" />
            <path d="M 172 338 L 248 338 L 252 406 L 168 406 Z" fill={COLORS.cream} />
            <path d="M 168 400 L 252 400 L 262 492 C 262 508 248 515 232 515 L 188 515 C 172 515 158 508 158 492 Z" fill={COLORS.cream} />
            <path d="M 168 400 L 252 400" stroke="#E2D5BE" strokeWidth="3" />
            <rect x="186" y="436" width="48" height="38" rx="8" fill="#EADFC8" />
            <text x="210" y="464" textAnchor="middle" fontFamily="Arial" fontSize="26" fontWeight="700" fill={COLORS.cafeWarm}>
              S
            </text>
            <circle cx="210" cy="366" r="15" fill={COLORS.blue} />
            <path d="M 204 366 L 209 371 L 217 361" stroke="#FFFFFF" strokeWidth="3.4" fill="none" strokeLinecap="round" />
          </g>
        )}

        {/* Leher */}
        <rect x="190" y="272" width="40" height="38" rx="12" fill={SKIN_SHADE} />

        {/* Kepala */}
        <g>
          {/* Telinga */}
          <circle cx="130" cy="234" r="16" fill={SKIN} stroke={SKIN_SHADE} strokeWidth="3" />
          <circle cx="290" cy="234" r="16" fill={SKIN} stroke={SKIN_SHADE} strokeWidth="3" />

          {/* Rambut belakang */}
          <path
            d="M 126 212 C 120 140 154 102 210 102 C 266 102 300 140 294 212 C 288 184 276 168 258 160 C 246 172 232 176 218 170 C 202 180 182 180 166 170 C 148 178 136 192 126 212 Z"
            fill={HAIR}
          />

          {/* Wajah */}
          <path
            d="M 132 206 C 132 158 168 128 210 128 C 252 128 288 158 288 206 L 288 236 C 288 278 254 302 210 302 C 166 302 132 278 132 236 Z"
            fill="url(#skinGrad)"
            stroke={SKIN_SHADE}
            strokeWidth="3"
          />

          {/* Poni */}
          <path
            d="M 136 198 C 144 158 172 140 210 140 C 248 140 274 156 284 186 C 268 170 250 162 234 166 C 218 176 196 176 180 166 C 162 168 146 178 136 198 Z"
            fill={HAIR}
          />
          <path d="M 236 164 C 250 172 262 184 268 198" stroke="#2A2B31" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M 180 166 C 164 174 152 184 146 196" stroke="#2A2B31" strokeWidth="5" fill="none" strokeLinecap="round" />

          {/* Pipi blush */}
          <ellipse cx="152" cy="262" rx="15" ry="9" fill="#F08A8A" opacity="0.35" />
          <ellipse cx="268" cy="262" rx="15" ry="9" fill="#F08A8A" opacity="0.35" />

          {/* Kacamata bulat tipis */}
          <g fill="rgba(214,236,255,0.32)" stroke={INK} strokeWidth="5">
            <circle cx="172" cy="229" r="35" />
            <circle cx="248" cy="229" r="35" />
          </g>
          <path d="M 207 227 Q 210 222 213 227" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M 137 222 L 130 219" stroke={INK} strokeWidth="5" strokeLinecap="round" />
          <path d="M 283 222 L 290 219" stroke={INK} strokeWidth="5" strokeLinecap="round" />
          <path d="M 152 210 Q 160 202 168 208" stroke="#FFFFFF" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.8" />
          <path d="M 228 210 Q 236 202 244 208" stroke="#FFFFFF" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.8" />

          {eyebrows}
          {eyes}

          {/* Hidung */}
          <path d="M 208 250 Q 214 256 208 258" stroke={SKIN_SHADE} strokeWidth="4" fill="none" strokeLinecap="round" />
          {mouth}
        </g>

        {renderArms()}

        {/* Keringat / efek ekspresi */}
        {expression === 'stress' && (
          <g>
            <path d="M 300 168 C 308 182 310 192 300 198 C 290 192 292 182 300 168 Z" fill="#7CC6FF" />
            <path d="M 112 170 C 120 184 122 194 112 200 C 102 194 104 184 112 170 Z" fill="#7CC6FF" opacity="0.8" />
          </g>
        )}
        {expression === 'confused' && (
          <g fontFamily="Arial" fontWeight="700">
            <text x="318" y="176" fontSize="62" fill={COLORS.yellow} transform="rotate(12 318 176)">?</text>
            <text x="88" y="224" fontSize="40" fill="#FFFFFF" opacity="0.85" transform="rotate(-14 88 224)">?</text>
          </g>
        )}
      </g>
    </svg>
  );
};
