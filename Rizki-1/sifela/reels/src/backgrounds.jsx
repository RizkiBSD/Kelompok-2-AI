import React from 'react';

const Svg = ({ children }) => (
  <svg
    viewBox="0 0 1080 1920"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
    style={{ position: 'absolute', inset: 0 }}
  >
    {children}
  </svg>
);

const Star = ({ x, y, r = 3, o = 0.8 }) => <circle cx={x} cy={y} r={r} fill="#FFFFFF" opacity={o} />;

/* ------------------------------------------------------------------ */
/* Scene 1 — Kamar belajar malam                                       */
/* ------------------------------------------------------------------ */
export const RoomBackground = () => (
  <Svg>
    <defs>
      <linearGradient id="roomWall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#16233F" />
        <stop offset="60%" stopColor="#1A2947" />
        <stop offset="100%" stopColor="#101A31" />
      </linearGradient>
      <radialGradient id="roomLamp" cx="0.18" cy="0.18" r="0.6">
        <stop offset="0%" stopColor="#FFC97A" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#FFC97A" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="roomVignette" cx="0.5" cy="0.5" r="0.75">
        <stop offset="55%" stopColor="#000000" stopOpacity="0" />
        <stop offset="100%" stopColor="#000000" stopOpacity="0.45" />
      </radialGradient>
      <linearGradient id="deskTop" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#8A5B3A" />
        <stop offset="100%" stopColor="#6B4429" />
      </linearGradient>
    </defs>

    <rect width="1080" height="1920" fill="url(#roomWall)" />
    <rect width="1080" height="1920" fill="url(#roomLamp)" />

    {/* Jendela malam */}
    <g>
      <rect x="690" y="286" width="312" height="342" rx="22" fill="#0C1730" stroke="#38507C" strokeWidth="12" />
      <rect x="706" y="302" width="280" height="310" rx="12" fill="#14254A" />
      <circle cx="906" cy="392" r="42" fill="#F6E7B6" opacity="0.92" />
      <circle cx="892" cy="382" r="10" fill="#E4D49B" opacity="0.5" />
      <Star x={760} y={360} />
      <Star x={806} y={436} r={2.4} />
      <Star x={740} y={520} r={2.2} o={0.6} />
      <Star x={860} y={560} r={2.6} o={0.7} />
      <Star x={948} y={330} r={2.2} o={0.6} />
      <path d="M 850 612 V 470" stroke="#38507C" strokeWidth="9" />
      <path d="M 706 458 H 986" stroke="#38507C" strokeWidth="9" />
    </g>

    {/* Poster jadwal di dinding */}
    <g transform="translate(150 322) rotate(-3)">
      <rect width="244" height="312" rx="16" fill="#EAF1FF" />
      <rect x="24" y="26" width="196" height="34" rx="8" fill="#2563EB" />
      <text x="122" y="52" textAnchor="middle" fontFamily="Arial" fontSize="20" fontWeight="700" fill="#FFFFFF">
        JADWAL
      </text>
      {[0, 1, 2, 3, 4].map((row) => (
        <g key={row}>
          <rect x="24" y={84 + row * 38} width="196" height="24" rx="6" fill={row === 2 ? '#FFE0E0' : '#D9E6FA'} />
          <rect x="30" y={90 + row * 38} width={row === 2 ? 120 : 88} height="12" rx="6" fill={row === 2 ? '#FF6B6B' : '#93B4E6'} />
        </g>
      ))}
      <path d="M 28 100 L 214 268" stroke="#FF5D5D" strokeWidth="7" opacity="0.75" strokeLinecap="round" />
    </g>

    {/* Rak buku */}
    <g>
      <rect x="452" y="330" width="196" height="20" rx="6" fill="#4A3A5E" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect
          key={i}
          x={466 + i * 28}
          y={330 - (44 + (i % 3) * 10)}
          width="20"
          height={44 + (i % 3) * 10}
          rx="4"
          fill={['#7C5CFF', '#3B82F6', '#F59E0B', '#EF4444', '#22C55E', '#60A5FA'][i]}
          opacity="0.9"
        />
      ))}
    </g>

    {/* Meja */}
    <rect x="0" y="1392" width="1080" height="56" fill="url(#deskTop)" />
    <rect x="0" y="1448" width="1080" height="190" fill="#513320" />
    <rect x="0" y="1448" width="1080" height="12" fill="#3F2719" />

    {/* Laptop di meja */}
    <g transform="translate(636 1140)">
      <rect width="356" height="238" rx="18" fill="#0B1733" stroke="#2A3A57" strokeWidth="6" />
      <rect x="16" y="18" width="324" height="196" rx="8" fill="#16294D" />
      <text x="36" y="52" fontFamily="Arial" fontSize="22" fontWeight="700" fill="#8CCBFF">
        JADWAL KULIAH
      </text>
      {[0, 1, 2].map((row) => (
        <g key={row}>
          <rect x="36" y={72 + row * 42} width="284" height="30" rx="7" fill={row === 1 ? '#FF5D5D' : '#27406B'} />
          <rect x="44" y={80 + row * 42} width={row === 1 ? 150 : 108} height="14" rx="7" fill={row === 1 ? '#FFD3D3' : '#5B82BD'} />
        </g>
      ))}
      <rect x="250" y="150" width="70" height="26" rx="13" fill="#FF5D5D" opacity="0.9" />
      <text x="285" y="169" textAnchor="middle" fontFamily="Arial" fontSize="14" fontWeight="700" fill="#FFFFFF">
        BENTROK
      </text>
      <rect x="-18" y="238" width="392" height="26" rx="12" fill="#2A3A57" />
      <rect x="150" y="231" width="56" height="8" rx="4" fill="#1B2740" />
    </g>

    {/* Cangkir & buku di meja */}
    <g transform="translate(540 1310)">
      <rect x="0" y="46" width="126" height="22" rx="6" fill="#3B82F6" />
      <rect x="10" y="14" width="106" height="34" rx="6" fill="#EAF1FF" />
      <rect x="16" y="6" width="94" height="12" rx="6" fill="#93B4E6" />
      <path d="M 156 44 h 34 a 18 18 0 0 1 0 36 h -34 z" fill="#F59E0B" />
      <rect x="148" y="34" width="52" height="52" rx="10" fill="#FFD54A" />
    </g>

    <rect width="1080" height="1920" fill="url(#roomVignette)" />
  </Svg>
);

/* ------------------------------------------------------------------ */
/* Scene 2 — Persimpangan jalan saat senja                             */
/* ------------------------------------------------------------------ */
export const StreetBackground = () => (
  <Svg>
    <defs>
      <linearGradient id="streetSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#243B6B" />
        <stop offset="48%" stopColor="#6C6FA8" />
        <stop offset="72%" stopColor="#E39C6C" />
        <stop offset="100%" stopColor="#F8C98A" />
      </linearGradient>
      <linearGradient id="road" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#3B3F4C" />
        <stop offset="100%" stopColor="#24262F" />
      </linearGradient>
      <radialGradient id="sunGlow" cx="0.72" cy="0.58" r="0.4">
        <stop offset="0%" stopColor="#FFE1A8" stopOpacity="0.85" />
        <stop offset="100%" stopColor="#FFE1A8" stopOpacity="0" />
      </radialGradient>
    </defs>

    <rect width="1080" height="1920" fill="url(#streetSky)" />
    <rect width="1080" height="1920" fill="url(#sunGlow)" />
    <circle cx="800" cy="1080" r="96" fill="#FFD9A0" opacity="0.9" />

    {/* Gedung kiri */}
    <g fill="#2C3358">
      <rect x="0" y="640" width="200" height="560" />
      <rect x="180" y="760" width="150" height="440" fill="#343C66" />
      <rect x="330" y="860" width="120" height="340" fill="#2A3154" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x="30" y={700 + i * 80} width="50" height="34" fill="#F7C97E" opacity="0.55" />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x="210" y={810 + i * 90} width="46" height="30" fill="#FFD9A0" opacity="0.45" />
      ))}
    </g>

    {/* Gedung kanan */}
    <g fill="#2C3358">
      <rect x="860" y="600" width="220" height="600" />
      <rect x="760" y="720" width="140" height="480" fill="#343C66" />
      <rect x="690" y="830" width="100" height="370" fill="#2A3154" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x="890" y={660 + i * 94} width="52" height="36" fill="#F7C97E" opacity="0.5" />
      ))}
    </g>

    {/* Kampus di kejauhan */}
    <g transform="translate(470 990)">
      <rect x="0" y="40" width="180" height="110" fill="#1E2545" />
      <rect x="60" y="0" width="60" height="50" fill="#1E2545" />
      <rect x="84" y="-52" width="6" height="52" fill="#8894B8" />
      <path d="M 90 -52 L 132 -40 L 90 -28 Z" fill="#FFD54A" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={16 + i * 40} y="78" width="20" height="26" fill="#FFD9A0" opacity="0.6" />
      ))}
    </g>

    {/* Trotoar & jalan */}
    <rect x="0" y="1116" width="1080" height="120" fill="#5B5F73" />
    <path d="M 0 1236 H 1080 V 1920 H 0 Z" fill="url(#road)" />
    <path d="M 388 1236 L 700 1920 H 380 Z" fill="#2E313B" opacity="0.65" />
    <path d="M 540 1236 V 1920" stroke="#F5D36A" strokeWidth="12" strokeDasharray="46 40" opacity="0.9" />
    <path d="M 0 1330 H 1080" stroke="#E8EDF7" strokeWidth="8" opacity="0.35" />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <rect key={i} x={60 + i * 150} y="1300" width="94" height="26" rx="4" fill="#E8EDF7" opacity="0.65" />
    ))}

    {/* Lampu jalan */}
    {[170, 910].map((x, index) => (
      <g key={x}>
        <rect x={x} y="900" width="12" height="380" fill="#1B2136" />
        <path d={`M ${x + 6} 906 q ${index === 0 ? 60 : -60} -34 ${index === 0 ? 96 : -96} 0`} stroke="#1B2136" strokeWidth="12" fill="none" />
        <circle cx={index === 0 ? x + 104 : x - 88} cy="904" r="20" fill="#FFE1A8" />
        <circle cx={index === 0 ? x + 104 : x - 88} cy="904" r="46" fill="#FFE1A8" opacity="0.22" />
      </g>
    ))}

    {/* Rute peta panjang menjauh */}
    <path
      d="M 980 1560 C 930 1460 860 1400 820 1330 C 780 1260 800 1200 740 1160"
      stroke="#8CCBFF"
      strokeWidth="10"
      strokeDasharray="24 22"
      fill="none"
      strokeLinecap="round"
      opacity="0.9"
    />
    <circle cx="980" cy="1560" r="16" fill="#8CCBFF" />
    <circle cx="740" cy="1158" r="13" fill="#FF5D5D" stroke="#FFFFFF" strokeWidth="4" />
  </Svg>
);

/* ------------------------------------------------------------------ */
/* Scene 3 — Latar biru cerah Sifela                                   */
/* ------------------------------------------------------------------ */
export const SifelaBackground = () => (
  <Svg>
    <defs>
      <linearGradient id="sifelaSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#CDEBFF" />
        <stop offset="45%" stopColor="#E8F5FF" />
        <stop offset="100%" stopColor="#BFE0FF" />
      </linearGradient>
      <radialGradient id="sifelaGlow" cx="0.72" cy="0.26" r="0.52">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
        <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="wave" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#8FC7FF" />
        <stop offset="100%" stopColor="#5AA8FF" />
      </linearGradient>
    </defs>

    <rect width="1080" height="1920" fill="url(#sifelaSky)" />
    <rect width="1080" height="1920" fill="url(#sifelaGlow)" />

    {/* Sinar */}
    <g transform="translate(760 420)" opacity="0.45">
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
        <rect
          key={deg}
          x="-14"
          y="-720"
          width="28"
          height="720"
          rx="14"
          fill="#FFFFFF"
          transform={`rotate(${deg})`}
        />
      ))}
    </g>

    {/* Grid halus */}
    <g stroke="#7FB7EC" strokeWidth="2" opacity="0.18">
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <path key={i} d={`M 0 ${300 + i * 160} H 1080`} />
      ))}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <path key={i} d={`M ${90 + i * 150} 180 V 1700`} />
      ))}
    </g>

    {/* Ombak bawah */}
    <path d="M 0 1600 C 220 1520 380 1680 600 1600 C 800 1530 940 1650 1080 1580 V 1920 H 0 Z" fill="#A8D6FF" opacity="0.7" />
    <path d="M 0 1690 C 260 1610 420 1750 680 1670 C 860 1615 980 1710 1080 1660 V 1920 H 0 Z" fill="url(#wave)" opacity="0.55" />

    {/* Ornamen mengambang */}
    <circle cx="150" cy="470" r="26" fill="#FFFFFF" opacity="0.8" />
    <circle cx="990" cy="700" r="16" fill="#FFFFFF" opacity="0.7" />
    <circle cx="930" cy="1180" r="26" fill="#8CCBFF" opacity="0.5" />
    <rect x="120" y="1250" width="38" height="38" rx="10" fill="#FFD54A" opacity="0.65" transform="rotate(16 139 1269)" />
    <rect x="860" y="330" width="30" height="30" rx="8" fill="#FFD54A" opacity="0.7" transform="rotate(-18 875 345)" />
    <path d="M 300 250 l 12 26 l 26 12 l -26 12 l -12 26 l -12 -26 l -26 -12 l 26 -12 z" fill="#FFFFFF" opacity="0.85" />
    <path d="M 1000 900 l 9 20 l 20 9 l -20 9 l -9 20 l -9 -20 l -20 -9 l 20 -9 z" fill="#FFFFFF" opacity="0.7" />
  </Svg>
);

/* ------------------------------------------------------------------ */
/* Scene 4 — Kafe modern hangat                                        */
/* ------------------------------------------------------------------ */
export const CafeBackground = () => (
  <Svg>
    <defs>
      <linearGradient id="cafeWall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#F4DEBF" />
        <stop offset="60%" stopColor="#EBC9A2" />
        <stop offset="100%" stopColor="#D9AE83" />
      </linearGradient>
      <radialGradient id="lampGlow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stopColor="#FFE3A8" stopOpacity="0.85" />
        <stop offset="100%" stopColor="#FFE3A8" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="counter" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#A9714A" />
        <stop offset="100%" stopColor="#7A4A2B" />
      </linearGradient>
      <radialGradient id="cafeVignette" cx="0.5" cy="0.46" r="0.78">
        <stop offset="58%" stopColor="#3A2418" stopOpacity="0" />
        <stop offset="100%" stopColor="#3A2418" stopOpacity="0.36" />
      </radialGradient>
    </defs>

    <rect width="1080" height="1920" fill="url(#cafeWall)" />

    {/* Papan kayu dinding */}
    <g opacity="0.35">
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <rect key={i} y={i * 150} width="1080" height="6" fill="#B98A62" />
      ))}
    </g>

    {/* Jendela kafe kanan */}
    <g>
      <rect x="664" y="286" width="356" height="420" rx="18" fill="#BFE0C8" stroke="#8C6242" strokeWidth="14" />
      <rect x="682" y="304" width="320" height="384" rx="8" fill="#D8EEDC" opacity="0.7" />
      <circle cx="900" cy="400" r="58" fill="#FFE9B8" opacity="0.85" />
      <path d="M 682 520 H 1002" stroke="#8C6242" strokeWidth="10" />
      <path d="M 842 304 V 688" stroke="#8C6242" strokeWidth="10" />
      {/* Tanaman luar */}
      <path d="M 700 680 q -18 -90 20 -150 q 30 60 8 150 z" fill="#5F9E6E" opacity="0.8" />
      <path d="M 960 690 q 14 -110 -18 -170 q -34 66 -14 170 z" fill="#4F8C60" opacity="0.8" />
    </g>

    {/* Rak cangkir */}
    <g>
      <rect x="120" y="560" width="420" height="18" rx="6" fill="#8C6242" />
      <rect x="120" y="756" width="420" height="18" rx="6" fill="#8C6242" />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <rect x={146 + i * 78} y="514" width="44" height="44" rx="10" fill="#FFFFFF" />
          <rect x={146 + i * 78} y="520" width="44" height="10" rx="5" fill={['#3B82F6', '#EF4444', '#F59E0B', '#22C55E', '#7C5CFF'][i]} />
        </g>
      ))}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <path d={`M ${164 + i * 96} 742 h 40 a 12 12 0 0 1 0 24 h -40 z`} fill="#FFFFFF" opacity="0.9" />
          <rect x={160 + i * 96} y="712" width="48" height="30" rx="6" fill="#EADFC8" />
        </g>
      ))}
    </g>

    {/* Lampu gantung */}
    {[220, 540, 860].map((x, i) => (
      <g key={x}>
        <path d={`M 540 0 C 540 120 ${x} 90 ${x} 220`} stroke="#3A2418" strokeWidth="6" fill="none" />
        <path d={`M ${x - 54} 218 H ${x + 54} L ${x + 34} 288 H ${x - 34} Z`} fill="#2F3A44" />
        <ellipse cx={x} cy="290" rx="34" ry="12" fill="#FFE3A8" />
        <circle cx={x} cy="320" r={i === 1 ? 130 : 100} fill="url(#lampGlow)" opacity="0.8" />
      </g>
    ))}

    {/* Meja bar & counter */}
    <rect x="0" y="1470" width="1080" height="40" fill="#C08A5C" />
    <rect x="0" y="1510" width="1080" height="240" fill="url(#counter)" />
    <rect x="0" y="1510" width="1080" height="12" fill="#8C5A35" />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <rect key={i} x={40 + i * 180} y="1560" width="120" height="128" rx="10" fill="#8C5A35" opacity="0.55" />
    ))}

    {/* Mesin espresso */}
    <g transform="translate(836 1320)">
      <rect x="0" y="60" width="180" height="110" rx="16" fill="#3B4A55" />
      <rect x="14" y="76" width="88" height="52" rx="10" fill="#C7D2DA" />
      <rect x="118" y="76" width="44" height="34" rx="8" fill="#E8EDF7" />
      <circle cx="46" cy="150" r="10" fill="#FFD54A" />
      <circle cx="78" cy="150" r="10" fill="#22C55E" />
      <rect x="34" y="170" width="112" height="16" rx="8" fill="#2A353E" />
    </g>

    {/* Papan menu */}
    <g transform="translate(646 780)">
      <rect width="296" height="196" rx="16" fill="#2F3A44" />
      <text x="148" y="52" textAnchor="middle" fontFamily="Arial" fontSize="26" fontWeight="700" fill="#FFE3A8">
        MENU HARI INI
      </text>
      <text x="36" y="96" fontFamily="Arial" fontSize="19" fill="#F7EEDD">Kopi Susu</text>
      <text x="250" y="96" textAnchor="end" fontFamily="Arial" fontSize="19" fill="#F7EEDD">18K</text>
      <text x="36" y="130" fontFamily="Arial" fontSize="19" fill="#F7EEDD">Latte</text>
      <text x="250" y="130" textAnchor="end" fontFamily="Arial" fontSize="19" fill="#F7EEDD">22K</text>
      <text x="36" y="164" fontFamily="Arial" fontSize="19" fill="#F7EEDD">Croissant</text>
      <text x="250" y="164" textAnchor="end" fontFamily="Arial" fontSize="19" fill="#F7EEDD">15K</text>
    </g>

    <rect width="1080" height="1920" fill="url(#cafeVignette)" />
  </Svg>
);
