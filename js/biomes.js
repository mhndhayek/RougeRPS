/**
 * Rich SVG environmental backgrounds for each biome.
 * Layered inline SVGs with animated elements for atmosphere.
 */

export const BIOME_SVGS = {
  /* ═══════════════ FOREST ═══════════════ */
  'biome-forest': `<svg class="biome-layer" viewBox="0 0 480 880" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="f-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0a1a0a" stop-opacity="0"/><stop offset="100%" stop-color="#071210" stop-opacity="0"/></linearGradient>
      <radialGradient id="f-moon" cx="50%" cy="50%"><stop offset="0%" stop-color="#fef9c3"/><stop offset="60%" stop-color="#fde68a" stop-opacity="0.6"/><stop offset="100%" stop-color="transparent"/></radialGradient>
      <filter id="f-glow"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs>
    <!-- Moon -->
    <circle cx="380" cy="70" r="30" fill="url(#f-moon)" opacity="0.6"/>
    <circle cx="380" cy="70" r="14" fill="#fef3c7" opacity="0.8"/>
    <!-- Distant treeline silhouette -->
    <path d="M0 280 L20 210 L35 250 L50 190 L65 240 L80 200 L100 250 L115 180 L130 230 L150 195 L170 240 L185 175 L200 225 L220 190 L240 250 L255 185 L270 235 L290 195 L310 245 L325 180 L340 225 L360 200 L380 250 L395 185 L410 230 L430 195 L450 240 L470 200 L480 230 L480 320 L0 320Z" fill="#0d1f0d" opacity="0.5"/>
    <!-- Mid-ground trees -->
    <path d="M0 400 L15 310 L28 360 L40 290 L55 350 L70 300 L85 370 L100 280 L115 340 L135 290 L155 365 L170 280 L190 340 L210 290 L225 360 L240 280 L260 345 L275 290 L290 355 L310 285 L330 350 L345 290 L365 360 L380 280 L395 340 L415 300 L430 360 L450 290 L465 340 L480 310 L480 420 L0 420Z" fill="#0a2010" opacity="0.6"/>
    <!-- Close tree trunks -->
    <rect x="60" y="380" width="8" height="500" fill="#1a0e08" rx="2" opacity="0.5"/>
    <rect x="180" y="350" width="10" height="530" fill="#1a0e08" rx="2" opacity="0.4"/>
    <rect x="320" y="370" width="9" height="510" fill="#1a0e08" rx="2" opacity="0.5"/>
    <rect x="420" y="390" width="7" height="490" fill="#1a0e08" rx="2" opacity="0.4"/>
    <!-- Branches -->
    <line x1="64" y1="420" x2="35" y2="395" stroke="#1a0e08" stroke-width="3" opacity="0.4" stroke-linecap="round"/>
    <line x1="64" y1="460" x2="90" y2="440" stroke="#1a0e08" stroke-width="2.5" opacity="0.4" stroke-linecap="round"/>
    <line x1="185" y1="390" x2="210" y2="365" stroke="#1a0e08" stroke-width="3" opacity="0.35" stroke-linecap="round"/>
    <line x1="324" y1="410" x2="300" y2="388" stroke="#1a0e08" stroke-width="2.5" opacity="0.4" stroke-linecap="round"/>
    <!-- Hanging vines -->
    <path d="M95 395 Q98 430 92 470 Q88 510 94 540" stroke="#1a4a1a" stroke-width="1.5" fill="none" opacity="0.3"/>
    <path d="M215 365 Q220 410 212 450" stroke="#1a4a1a" stroke-width="1.5" fill="none" opacity="0.3"/>
    <path d="M305 388 Q300 420 308 460 Q312 490 304 520" stroke="#1a4a1a" stroke-width="1.5" fill="none" opacity="0.25"/>
    <!-- Ground roots -->
    <path d="M0 820 Q40 810 80 825 Q120 815 160 828 Q200 812 240 822 Q280 816 320 828 Q360 810 400 825 Q440 815 480 820 L480 880 L0 880Z" fill="#0d1a0a" opacity="0.4"/>
    <!-- Firefly circles (animated) -->
    <circle cx="100" cy="500" r="2" fill="#fde68a" opacity="0.6" filter="url(#f-glow)">
      <animate attributeName="opacity" values="0.2;0.8;0.2" dur="3s" repeatCount="indefinite"/>
      <animate attributeName="cy" values="500;490;500" dur="4s" repeatCount="indefinite"/>
    </circle>
    <circle cx="300" cy="450" r="1.5" fill="#fef08a" opacity="0.5" filter="url(#f-glow)">
      <animate attributeName="opacity" values="0.6;0.15;0.6" dur="4s" repeatCount="indefinite"/>
      <animate attributeName="cx" values="300;310;300" dur="5s" repeatCount="indefinite"/>
    </circle>
    <circle cx="200" cy="550" r="2" fill="#fde68a" opacity="0.4" filter="url(#f-glow)">
      <animate attributeName="opacity" values="0.1;0.7;0.1" dur="3.5s" repeatCount="indefinite"/>
    </circle>
    <circle cx="400" cy="480" r="1.5" fill="#fef08a" opacity="0.5" filter="url(#f-glow)">
      <animate attributeName="opacity" values="0.5;0.1;0.5" dur="2.8s" repeatCount="indefinite"/>
      <animate attributeName="cy" values="480;472;480" dur="3.5s" repeatCount="indefinite"/>
    </circle>
  </svg>`,

  /* ═══════════════ CAVE ═══════════════ */
  'biome-cave': `<svg class="biome-layer" viewBox="0 0 480 880" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
    <defs>
      <radialGradient id="c-glow" cx="50%" cy="50%"><stop offset="0%" stop-color="#60a5fa" stop-opacity="0.4"/><stop offset="100%" stop-color="transparent"/></radialGradient>
      <filter id="c-blur"><feGaussianBlur stdDeviation="2"/></filter>
    </defs>
    <!-- Stalactites from ceiling -->
    <path d="M30 0 L35 80 L25 0Z" fill="#1e1b4b" opacity="0.6"/>
    <path d="M90 0 L98 120 L82 0Z" fill="#1e1b4b" opacity="0.5"/>
    <path d="M160 0 L168 90 L152 0Z" fill="#312e81" opacity="0.45"/>
    <path d="M230 0 L236 110 L224 0Z" fill="#1e1b4b" opacity="0.55"/>
    <path d="M310 0 L318 70 L302 0Z" fill="#312e81" opacity="0.5"/>
    <path d="M370 0 L378 130 L362 0Z" fill="#1e1b4b" opacity="0.5"/>
    <path d="M440 0 L446 85 L434 0Z" fill="#312e81" opacity="0.45"/>
    <!-- Rock formations -->
    <path d="M0 780 Q30 740 60 780 Q80 720 110 775 L110 880 L0 880Z" fill="#1e1b4b" opacity="0.45"/>
    <path d="M380 800 Q400 750 430 790 Q450 740 480 780 L480 880 L380 880Z" fill="#1e1b4b" opacity="0.45"/>
    <!-- Bioluminescent mushrooms (left cluster) -->
    <ellipse cx="55" cy="760" rx="10" ry="5" fill="#818cf8" opacity="0.4"/>
    <rect x="53" y="760" width="4" height="15" fill="#6366f1" opacity="0.4" rx="1"/>
    <ellipse cx="55" cy="760" rx="8" ry="3" fill="#a5b4fc" opacity="0.3"/>
    <circle cx="55" cy="758" r="14" fill="url(#c-glow)" opacity="0.3">
      <animate attributeName="opacity" values="0.15;0.4;0.15" dur="3s" repeatCount="indefinite"/>
    </circle>
    <ellipse cx="75" cy="770" rx="7" ry="4" fill="#818cf8" opacity="0.35"/>
    <rect x="73" y="770" width="3" height="10" fill="#6366f1" opacity="0.35" rx="1"/>
    <circle cx="75" cy="768" r="10" fill="url(#c-glow)" opacity="0.25">
      <animate attributeName="opacity" values="0.3;0.1;0.3" dur="4s" repeatCount="indefinite"/>
    </circle>
    <!-- Bioluminescent mushrooms (right cluster) -->
    <ellipse cx="410" cy="775" rx="9" ry="4" fill="#818cf8" opacity="0.4"/>
    <rect x="408" y="775" width="4" height="12" fill="#6366f1" opacity="0.4" rx="1"/>
    <circle cx="410" cy="773" r="12" fill="url(#c-glow)" opacity="0.3">
      <animate attributeName="opacity" values="0.2;0.45;0.2" dur="3.5s" repeatCount="indefinite"/>
    </circle>
    <!-- Water drips -->
    <circle cx="98" cy="120" r="2" fill="#60a5fa" opacity="0.6">
      <animate attributeName="cy" values="120;240;240" dur="2.5s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0.6;0.4;0" dur="2.5s" repeatCount="indefinite"/>
      <animate attributeName="r" values="2;1.5;3" dur="2.5s" repeatCount="indefinite"/>
    </circle>
    <circle cx="370" cy="130" r="1.5" fill="#38bdf8" opacity="0.5">
      <animate attributeName="cy" values="130;260;260" dur="3s" repeatCount="indefinite" begin="0.8s"/>
      <animate attributeName="opacity" values="0.5;0.3;0" dur="3s" repeatCount="indefinite" begin="0.8s"/>
    </circle>
    <circle cx="236" cy="110" r="1.5" fill="#60a5fa" opacity="0.5">
      <animate attributeName="cy" values="110;220;220" dur="2.8s" repeatCount="indefinite" begin="1.5s"/>
      <animate attributeName="opacity" values="0.5;0.3;0" dur="2.8s" repeatCount="indefinite" begin="1.5s"/>
    </circle>
    <!-- Wall texture lines -->
    <line x1="0" y1="200" x2="25" y2="210" stroke="#312e81" stroke-width="1" opacity="0.2"/>
    <line x1="0" y1="400" x2="30" y2="395" stroke="#312e81" stroke-width="1" opacity="0.15"/>
    <line x1="455" y1="300" x2="480" y2="310" stroke="#312e81" stroke-width="1" opacity="0.2"/>
    <line x1="460" y1="500" x2="480" y2="495" stroke="#312e81" stroke-width="1" opacity="0.15"/>
  </svg>`,

  /* ═══════════════ RUINS ═══════════════ */
  'biome-ruins': `<svg class="biome-layer" viewBox="0 0 480 880" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
    <defs>
      <radialGradient id="r-rune" cx="50%" cy="50%"><stop offset="0%" stop-color="#a78bfa" stop-opacity="0.5"/><stop offset="100%" stop-color="transparent"/></radialGradient>
      <filter id="r-glow"><feGaussianBlur stdDeviation="2" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs>
    <!-- Broken archway (left pillar) -->
    <rect x="30" y="180" width="25" height="700" fill="#2d1f3d" opacity="0.4" rx="2"/>
    <rect x="28" y="180" width="29" height="30" fill="#3b2752" opacity="0.45" rx="3"/>
    <!-- Broken archway (right pillar) -->
    <rect x="425" y="220" width="25" height="660" fill="#2d1f3d" opacity="0.4" rx="2"/>
    <rect x="423" y="220" width="29" height="30" fill="#3b2752" opacity="0.45" rx="3"/>
    <!-- Broken arch top (partial) -->
    <path d="M55 180 Q120 80 200 120" stroke="#2d1f3d" stroke-width="12" fill="none" opacity="0.3" stroke-linecap="round"/>
    <path d="M425 220 Q380 110 310 140" stroke="#2d1f3d" stroke-width="10" fill="none" opacity="0.25" stroke-linecap="round"/>
    <!-- Crumbling pillars -->
    <rect x="140" y="520" width="18" height="360" fill="#2d1f3d" opacity="0.35" rx="2"/>
    <rect x="138" y="510" width="22" height="18" fill="#3b2752" opacity="0.35" rx="2"/>
    <!-- Broken top -->
    <polygon points="140,520 158,520 155,505 148,498 142,508" fill="#2d1f3d" opacity="0.3"/>
    <rect x="340" y="560" width="16" height="320" fill="#2d1f3d" opacity="0.3" rx="2"/>
    <!-- Fallen stone blocks -->
    <rect x="200" y="810" width="35" height="22" fill="#2d1f3d" opacity="0.3" rx="3" transform="rotate(-8,217,821)"/>
    <rect x="280" y="830" width="28" height="18" fill="#3b2752" opacity="0.25" rx="2" transform="rotate(5,294,839)"/>
    <!-- Floating rune circle (animated rotation) -->
    <g transform="translate(240,350)" opacity="0.35">
      <animateTransform attributeName="transform" type="rotate" from="0 240 350" to="360 240 350" dur="20s" repeatCount="indefinite" additive="sum"/>
      <circle cx="0" cy="0" r="40" stroke="#a78bfa" stroke-width="1" fill="none" opacity="0.4"/>
      <circle cx="0" cy="0" r="35" stroke="#c4b5fd" stroke-width="0.5" fill="none" opacity="0.3"/>
      <line x1="-30" y1="0" x2="30" y2="0" stroke="#a78bfa" stroke-width="0.5" opacity="0.3"/>
      <line x1="0" y1="-30" x2="0" y2="30" stroke="#a78bfa" stroke-width="0.5" opacity="0.3"/>
      <line x1="-21" y1="-21" x2="21" y2="21" stroke="#a78bfa" stroke-width="0.5" opacity="0.2"/>
      <line x1="21" y1="-21" x2="-21" y2="21" stroke="#a78bfa" stroke-width="0.5" opacity="0.2"/>
      <!-- Rune symbols -->
      <text x="-3" y="-22" fill="#c4b5fd" font-size="8" opacity="0.5">ᚱ</text>
      <text x="-3" y="28" fill="#c4b5fd" font-size="8" opacity="0.5">ᚹ</text>
      <text x="22" y="4" fill="#c4b5fd" font-size="8" opacity="0.5">ᛉ</text>
      <text x="-28" y="4" fill="#c4b5fd" font-size="8" opacity="0.5">ᛏ</text>
    </g>
    <circle cx="240" cy="350" r="50" fill="url(#r-rune)">
      <animate attributeName="opacity" values="0.15;0.35;0.15" dur="4s" repeatCount="indefinite"/>
    </circle>
    <!-- Ethereal wisps -->
    <circle cx="100" cy="400" r="3" fill="#c4b5fd" opacity="0.3" filter="url(#r-glow)">
      <animate attributeName="cy" values="400;380;400" dur="5s" repeatCount="indefinite"/>
      <animate attributeName="cx" values="100;115;100" dur="7s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0.1;0.4;0.1" dur="4s" repeatCount="indefinite"/>
    </circle>
    <circle cx="380" cy="450" r="2" fill="#a78bfa" opacity="0.25" filter="url(#r-glow)">
      <animate attributeName="cy" values="450;430;450" dur="6s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0.3;0.05;0.3" dur="5s" repeatCount="indefinite"/>
    </circle>
    <circle cx="240" cy="600" r="2.5" fill="#c4b5fd" opacity="0.2" filter="url(#r-glow)">
      <animate attributeName="cy" values="600;580;600" dur="4.5s" repeatCount="indefinite"/>
      <animate attributeName="cx" values="240;230;240" dur="6s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0.05;0.3;0.05" dur="3.5s" repeatCount="indefinite"/>
    </circle>
  </svg>`,

  /* ═══════════════ FORTRESS ═══════════════ */
  'biome-fortress': `<svg class="biome-layer" viewBox="0 0 480 880" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="ft-torch" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#f97316"/><stop offset="50%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#fef08a"/></linearGradient>
      <radialGradient id="ft-glow" cx="50%" cy="50%"><stop offset="0%" stop-color="#f97316" stop-opacity="0.3"/><stop offset="100%" stop-color="transparent"/></radialGradient>
      <filter id="ft-blur"><feGaussianBlur stdDeviation="3"/></filter>
    </defs>
    <!-- Stone wall pattern -->
    <line x1="0" y1="100" x2="480" y2="100" stroke="#2a1010" stroke-width="1" opacity="0.25"/>
    <line x1="0" y1="200" x2="480" y2="200" stroke="#2a1010" stroke-width="1" opacity="0.2"/>
    <line x1="0" y1="300" x2="480" y2="300" stroke="#2a1010" stroke-width="1" opacity="0.25"/>
    <line x1="0" y1="400" x2="480" y2="400" stroke="#2a1010" stroke-width="1" opacity="0.2"/>
    <line x1="0" y1="500" x2="480" y2="500" stroke="#2a1010" stroke-width="1" opacity="0.25"/>
    <line x1="0" y1="600" x2="480" y2="600" stroke="#2a1010" stroke-width="1" opacity="0.2"/>
    <line x1="0" y1="700" x2="480" y2="700" stroke="#2a1010" stroke-width="1" opacity="0.25"/>
    <!-- Vertical stone lines (staggered) -->
    <line x1="80" y1="0" x2="80" y2="100" stroke="#2a1010" stroke-width="1" opacity="0.15"/>
    <line x1="200" y1="0" x2="200" y2="100" stroke="#2a1010" stroke-width="1" opacity="0.15"/>
    <line x1="320" y1="0" x2="320" y2="100" stroke="#2a1010" stroke-width="1" opacity="0.15"/>
    <line x1="140" y1="100" x2="140" y2="200" stroke="#2a1010" stroke-width="1" opacity="0.15"/>
    <line x1="260" y1="100" x2="260" y2="200" stroke="#2a1010" stroke-width="1" opacity="0.15"/>
    <line x1="380" y1="100" x2="380" y2="200" stroke="#2a1010" stroke-width="1" opacity="0.15"/>
    <line x1="80" y1="200" x2="80" y2="300" stroke="#2a1010" stroke-width="1" opacity="0.15"/>
    <line x1="200" y1="200" x2="200" y2="300" stroke="#2a1010" stroke-width="1" opacity="0.15"/>
    <line x1="400" y1="200" x2="400" y2="300" stroke="#2a1010" stroke-width="1" opacity="0.15"/>
    <!-- Wall-mounted torch LEFT -->
    <rect x="45" y="340" width="4" height="30" fill="#4a2010" opacity="0.6" rx="1"/>
    <rect x="38" y="336" width="18" height="6" fill="#5a2a14" opacity="0.5" rx="1"/>
    <!-- Flame (animated) -->
    <path d="M47 336 Q44 320 47 310 Q50 320 47 336" fill="url(#ft-torch)" opacity="0.7">
      <animate attributeName="d" values="M47 336 Q44 320 47 310 Q50 320 47 336;M47 336 Q42 318 47 306 Q52 318 47 336;M47 336 Q44 320 47 310 Q50 320 47 336" dur="0.5s" repeatCount="indefinite"/>
    </path>
    <circle cx="47" cy="320" r="25" fill="url(#ft-glow)" opacity="0.4">
      <animate attributeName="opacity" values="0.3;0.5;0.3" dur="0.8s" repeatCount="indefinite"/>
    </circle>
    <!-- Wall-mounted torch RIGHT -->
    <rect x="431" y="440" width="4" height="30" fill="#4a2010" opacity="0.6" rx="1"/>
    <rect x="424" y="436" width="18" height="6" fill="#5a2a14" opacity="0.5" rx="1"/>
    <path d="M433 436 Q430 420 433 410 Q436 420 433 436" fill="url(#ft-torch)" opacity="0.7">
      <animate attributeName="d" values="M433 436 Q430 420 433 410 Q436 420 433 436;M433 436 Q428 418 433 406 Q438 418 433 436;M433 436 Q430 420 433 410 Q436 420 433 436" dur="0.6s" repeatCount="indefinite"/>
    </path>
    <circle cx="433" cy="420" r="25" fill="url(#ft-glow)" opacity="0.35">
      <animate attributeName="opacity" values="0.25;0.45;0.25" dur="0.7s" repeatCount="indefinite"/>
    </circle>
    <!-- Hanging chains -->
    <g opacity="0.25">
      <circle cx="150" cy="10" r="4" stroke="#6b3a1a" stroke-width="1.5" fill="none"/>
      <circle cx="150" cy="22" r="4" stroke="#6b3a1a" stroke-width="1.5" fill="none"/>
      <circle cx="150" cy="34" r="4" stroke="#6b3a1a" stroke-width="1.5" fill="none"/>
      <circle cx="150" cy="46" r="4" stroke="#6b3a1a" stroke-width="1.5" fill="none"/>
      <circle cx="150" cy="58" r="4" stroke="#6b3a1a" stroke-width="1.5" fill="none"/>
    </g>
    <g opacity="0.2">
      <circle cx="350" cy="15" r="4" stroke="#6b3a1a" stroke-width="1.5" fill="none"/>
      <circle cx="350" cy="27" r="4" stroke="#6b3a1a" stroke-width="1.5" fill="none"/>
      <circle cx="350" cy="39" r="4" stroke="#6b3a1a" stroke-width="1.5" fill="none"/>
      <circle cx="350" cy="51" r="4" stroke="#6b3a1a" stroke-width="1.5" fill="none"/>
    </g>
    <!-- Crack details -->
    <path d="M300 450 L310 470 L305 490 L312 515" stroke="#1a0808" stroke-width="1.5" fill="none" opacity="0.3" stroke-linecap="round"/>
    <path d="M305 470 L318 475" stroke="#1a0808" stroke-width="1" fill="none" opacity="0.2" stroke-linecap="round"/>
    <path d="M120 620 L125 640 L118 665" stroke="#1a0808" stroke-width="1.5" fill="none" opacity="0.25" stroke-linecap="round"/>
  </svg>`,

  /* ═══════════════ PEAK ═══════════════ */
  'biome-peak': `<svg class="biome-layer" viewBox="0 0 480 880" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="p-lava" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f97316" stop-opacity="0.15"/><stop offset="100%" stop-color="#dc2626" stop-opacity="0.08"/></linearGradient>
      <radialGradient id="p-glint" cx="50%" cy="50%"><stop offset="0%" stop-color="#fbbf24"/><stop offset="100%" stop-color="transparent"/></radialGradient>
      <filter id="p-glow"><feGaussianBlur stdDeviation="2" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs>
    <!-- Craggy mountain outline (distant) -->
    <path d="M0 250 L60 150 L100 200 L160 80 L210 180 L260 120 L320 200 L360 100 L400 170 L440 130 L480 200 L480 320 L0 320Z" fill="#1a1005" opacity="0.35"/>
    <!-- Lava glow at horizon -->
    <rect x="0" y="240" width="480" height="100" fill="url(#p-lava)" opacity="0.5">
      <animate attributeName="opacity" values="0.3;0.6;0.3" dur="4s" repeatCount="indefinite"/>
    </rect>
    <!-- Rock spires -->
    <path d="M60 500 L75 350 L90 500Z" fill="#2a1808" opacity="0.4"/>
    <path d="M400 480 L418 320 L436 480Z" fill="#2a1808" opacity="0.35"/>
    <path d="M220 550 L232 420 L244 550Z" fill="#1a1005" opacity="0.3"/>
    <!-- Smaller spires -->
    <path d="M120 580 L128 510 L136 580Z" fill="#2a1808" opacity="0.25"/>
    <path d="M350 560 L358 480 L366 560Z" fill="#1a1005" opacity="0.25"/>
    <!-- Treasure pile -->
    <g transform="translate(240,780)" opacity="0.3">
      <ellipse cx="0" cy="20" rx="45" ry="12" fill="#92400e"/>
      <circle cx="-15" cy="10" r="6" fill="#fbbf24" opacity="0.5"/>
      <circle cx="5" cy="5" r="5" fill="#f59e0b" opacity="0.5"/>
      <circle cx="20" cy="12" r="7" fill="#fbbf24" opacity="0.4"/>
      <circle cx="-8" cy="0" r="4" fill="#fde68a" opacity="0.5"/>
      <circle cx="12" cy="-2" r="3" fill="#fbbf24" opacity="0.4"/>
      <!-- Glints (animated) -->
      <circle cx="-15" cy="8" r="6" fill="url(#p-glint)" opacity="0.5" filter="url(#p-glow)">
        <animate attributeName="opacity" values="0.1;0.6;0.1" dur="2s" repeatCount="indefinite"/>
      </circle>
      <circle cx="20" cy="10" r="5" fill="url(#p-glint)" opacity="0.4" filter="url(#p-glow)">
        <animate attributeName="opacity" values="0.5;0.1;0.5" dur="2.5s" repeatCount="indefinite"/>
      </circle>
    </g>
    <!-- Rising smoke wisps -->
    <circle cx="80" cy="450" r="4" fill="#78716c" opacity="0.12">
      <animate attributeName="cy" values="450;350;250" dur="6s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0.12;0.08;0" dur="6s" repeatCount="indefinite"/>
      <animate attributeName="r" values="4;8;12" dur="6s" repeatCount="indefinite"/>
    </circle>
    <circle cx="410" cy="430" r="3" fill="#78716c" opacity="0.1">
      <animate attributeName="cy" values="430;330;230" dur="7s" repeatCount="indefinite" begin="2s"/>
      <animate attributeName="opacity" values="0.1;0.06;0" dur="7s" repeatCount="indefinite" begin="2s"/>
      <animate attributeName="r" values="3;7;11" dur="7s" repeatCount="indefinite" begin="2s"/>
    </circle>
    <circle cx="240" cy="500" r="3.5" fill="#78716c" opacity="0.1">
      <animate attributeName="cy" values="500;400;300" dur="8s" repeatCount="indefinite" begin="1s"/>
      <animate attributeName="opacity" values="0.1;0.05;0" dur="8s" repeatCount="indefinite" begin="1s"/>
      <animate attributeName="r" values="3.5;7;10" dur="8s" repeatCount="indefinite" begin="1s"/>
    </circle>
  </svg>`
};
