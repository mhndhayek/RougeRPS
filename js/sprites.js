/**
 * SVG sprite definitions for enemies and UI elements.
 * Each sprite is a function returning an SVG string.
 */

export const ENEMY_SPRITES = {
  slime: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="sg" cx="40%" cy="35%"><stop offset="0%" stop-color="#86efac"/><stop offset="100%" stop-color="#22c55e"/></radialGradient></defs>
    <ellipse cx="32" cy="48" rx="26" ry="6" fill="#14532d" opacity="0.3"/>
    <path d="M8 42 Q8 20 32 18 Q56 20 56 42 Q56 52 32 54 Q8 52 8 42Z" fill="url(#sg)"/>
    <ellipse cx="22" cy="34" rx="6" ry="7" fill="white"/>
    <ellipse cx="42" cy="34" rx="6" ry="7" fill="white"/>
    <circle cx="24" cy="35" r="3" fill="#1e293b"><animate attributeName="cx" values="24;22.5;24;25.5;24" dur="3s" repeatCount="indefinite"/></circle>
    <circle cx="44" cy="35" r="3" fill="#1e293b"><animate attributeName="cx" values="44;42.5;44;45.5;44" dur="3s" repeatCount="indefinite"/></circle>
    <circle cx="25" cy="34" r="1" fill="white"><animate attributeName="cx" values="25;23.5;25;26.5;25" dur="3s" repeatCount="indefinite"/></circle>
    <circle cx="45" cy="34" r="1" fill="white"><animate attributeName="cx" values="45;43.5;45;46.5;45" dur="3s" repeatCount="indefinite"/></circle>
    <path d="M26 42 Q32 46 38 42" stroke="#15803d" stroke-width="1.5" fill="none" stroke-linecap="round"/>
  </svg>`,

  rat: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="rg" cx="45%" cy="40%"><stop offset="0%" stop-color="#a8a29e"/><stop offset="100%" stop-color="#78716c"/></radialGradient></defs>
    <ellipse cx="32" cy="52" rx="20" ry="4" fill="#1c1917" opacity="0.3"/>
    <ellipse cx="32" cy="38" rx="16" ry="12" fill="url(#rg)"/>
    <ellipse cx="32" cy="32" rx="12" ry="10" fill="url(#rg)"/>
    <ellipse cx="22" cy="22" rx="6" ry="8" fill="#a8a29e"/>
    <ellipse cx="22" cy="22" rx="4" ry="6" fill="#fca5a5"/>
    <ellipse cx="42" cy="22" rx="6" ry="8" fill="#a8a29e"/>
    <ellipse cx="42" cy="22" rx="4" ry="6" fill="#fca5a5"/>
    <circle cx="26" cy="30" r="3" fill="#ef4444"><animate attributeName="cx" values="26;24.5;26;27.5;26" dur="3s" repeatCount="indefinite"/></circle>
    <circle cx="38" cy="30" r="3" fill="#ef4444"><animate attributeName="cx" values="38;36.5;38;39.5;38" dur="3s" repeatCount="indefinite"/></circle>
    <circle cx="27" cy="29" r="1" fill="white"><animate attributeName="cx" values="27;25.5;27;28.5;27" dur="3s" repeatCount="indefinite"/></circle>
    <circle cx="39" cy="29" r="1" fill="white"><animate attributeName="cx" values="39;37.5;39;40.5;39" dur="3s" repeatCount="indefinite"/></circle>
    <ellipse cx="32" cy="35" rx="3" ry="2" fill="#f472b6"/>
    <line x1="10" y1="34" x2="24" y2="36" stroke="#a8a29e" stroke-width="1"/>
    <line x1="10" y1="38" x2="24" y2="38" stroke="#a8a29e" stroke-width="1"/>
    <line x1="54" y1="34" x2="40" y2="36" stroke="#a8a29e" stroke-width="1"/>
    <line x1="54" y1="38" x2="40" y2="38" stroke="#a8a29e" stroke-width="1"/>
    <path d="M16 46 Q10 52 6 48" stroke="#a8a29e" stroke-width="2" fill="none" stroke-linecap="round"/>
  </svg>`,

  bat: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="bg" cx="50%" cy="40%"><stop offset="0%" stop-color="#a78bfa"/><stop offset="100%" stop-color="#6d28d9"/></radialGradient></defs>
    <path d="M2 28 Q8 18 18 24 Q22 20 28 28 L32 32 L36 28 Q42 20 46 24 Q56 18 62 28 Q58 36 48 34 L32 42 L16 34 Q6 36 2 28Z" fill="url(#bg)"/>
    <ellipse cx="32" cy="34" rx="8" ry="7" fill="#7c3aed"/>
    <circle cx="28" cy="32" r="3" fill="#fbbf24"/>
    <circle cx="36" cy="32" r="3" fill="#fbbf24"/>
    <circle cx="28" cy="32" r="1.5" fill="#1e293b"><animate attributeName="cx" values="28;26.5;28;29.5;28" dur="3s" repeatCount="indefinite"/></circle>
    <circle cx="36" cy="32" r="1.5" fill="#1e293b"><animate attributeName="cx" values="36;34.5;36;37.5;36" dur="3s" repeatCount="indefinite"/></circle>
    <path d="M30 38 L32 40 L34 38" stroke="white" stroke-width="1" fill="none"/>
    <ellipse cx="22" cy="22" rx="4" ry="5" fill="#6d28d9"/>
    <ellipse cx="42" cy="22" rx="4" ry="5" fill="#6d28d9"/>
  </svg>`,

  goblin: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="gg" cx="45%" cy="35%"><stop offset="0%" stop-color="#86efac"/><stop offset="100%" stop-color="#16a34a"/></radialGradient></defs>
    <ellipse cx="32" cy="56" rx="16" ry="4" fill="#14532d" opacity="0.3"/>
    <rect x="18" y="34" rx="4" width="28" height="22" fill="#854d0e"/>
    <circle cx="32" cy="28" r="14" fill="url(#gg)"/>
    <polygon points="14,22 20,10 22,24" fill="#16a34a"/>
    <polygon points="50,22 44,10 42,24" fill="#16a34a"/>
    <circle cx="26" cy="26" r="4" fill="#fef08a"/>
    <circle cx="38" cy="26" r="4" fill="#fef08a"/>
    <circle cx="27" cy="27" r="2" fill="#1e293b"><animate attributeName="cx" values="27;25.5;27;28.5;27" dur="3s" repeatCount="indefinite"/></circle>
    <circle cx="39" cy="27" r="2" fill="#1e293b"><animate attributeName="cx" values="39;37.5;39;40.5;39" dur="3s" repeatCount="indefinite"/></circle>
    <ellipse cx="32" cy="34" rx="5" ry="3" fill="#15803d"/>
    <rect x="30" y="31" width="1.5" height="3" fill="white" rx="0.5"/>
    <rect x="33" y="31" width="1.5" height="3" fill="white" rx="0.5"/>
    <line x1="50" y1="20" x2="56" y2="44" stroke="#a8a29e" stroke-width="2"/>
    <line x1="54" y1="38" x2="60" y2="42" stroke="#a8a29e" stroke-width="2"/>
  </svg>`,

  skeleton: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="32" cy="56" rx="14" ry="4" fill="#1e293b" opacity="0.3"/>
    <rect x="26" y="32" rx="2" width="12" height="24" fill="#e2e8f0"/>
    <line x1="26" y1="40" x2="38" y2="40" stroke="#94a3b8" stroke-width="1"/>
    <line x1="26" y1="44" x2="38" y2="44" stroke="#94a3b8" stroke-width="1"/>
    <line x1="26" y1="48" x2="38" y2="48" stroke="#94a3b8" stroke-width="1"/>
    <circle cx="32" cy="24" r="12" fill="#f1f5f9"/>
    <circle cx="26" cy="22" r="4" fill="#0f172a"/>
    <circle cx="38" cy="22" r="4" fill="#0f172a"/>
    <circle cx="27" cy="21" r="1.5" fill="#ef4444"><animate attributeName="cx" values="27;25.5;27;28.5;27" dur="3s" repeatCount="indefinite"/></circle>
    <circle cx="39" cy="21" r="1.5" fill="#ef4444"><animate attributeName="cx" values="39;37.5;39;40.5;39" dur="3s" repeatCount="indefinite"/></circle>
    <polygon points="30,28 32,32 34,28" fill="#0f172a"/>
    <path d="M26 30 Q32 34 38 30" stroke="#0f172a" stroke-width="1.5" fill="none"/>
    <rect x="8" y="20" rx="1" width="18" height="3" fill="#a8a29e"/>
    <rect x="6" y="18" rx="1" width="4" height="7" fill="#a8a29e"/>
    <circle cx="32" cy="14" r="3" fill="#fbbf24"/>
  </svg>`,

  zombie: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="zg" cx="45%" cy="35%"><stop offset="0%" stop-color="#a3e635"/><stop offset="100%" stop-color="#65a30d"/></radialGradient></defs>
    <ellipse cx="32" cy="56" rx="14" ry="4" fill="#1e293b" opacity="0.3"/>
    <rect x="22" y="32" rx="3" width="20" height="24" fill="#475569"/>
    <circle cx="32" cy="26" r="13" fill="url(#zg)"/>
    <rect x="26" y="12" width="12" height="6" rx="2" fill="#475569"/>
    <circle cx="26" cy="24" r="4" fill="#fef9c3"/>
    <circle cx="38" cy="26" r="4" fill="#fef9c3"/>
    <circle cx="27" cy="25" r="2" fill="#1e293b"><animate attributeName="cx" values="27;25.5;27;28.5;27" dur="3s" repeatCount="indefinite"/></circle>
    <circle cx="39" cy="27" r="2" fill="#1e293b"><animate attributeName="cx" values="39;37.5;39;40.5;39" dur="3s" repeatCount="indefinite"/></circle>
    <path d="M26 32 Q29 35 32 32 Q35 35 38 32" stroke="#4d7c0f" stroke-width="1.5" fill="none"/>
    <line x1="18" y1="22" x2="22" y2="26" stroke="#dc2626" stroke-width="1.5"/>
    <line x1="20" y1="18" x2="22" y2="24" stroke="#dc2626" stroke-width="1"/>
    <rect x="42" y="36" rx="2" width="16" height="4" fill="#a3e635"/>
    <rect x="10" y="38" rx="2" width="12" height="4" fill="#a3e635"/>
  </svg>`,

  dark_mage: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="mg" cx="50%" cy="30%"><stop offset="0%" stop-color="#c084fc"/><stop offset="100%" stop-color="#7e22ce"/></radialGradient></defs>
    <ellipse cx="32" cy="56" rx="18" ry="5" fill="#3b0764" opacity="0.3"/>
    <path d="M14 56 L18 30 L46 30 L50 56Z" fill="#581c87"/>
    <polygon points="18,30 32,4 46,30" fill="url(#mg)"/>
    <circle cx="32" cy="30" r="8" fill="#fde68a"/>
    <circle cx="29" cy="28" r="2.5" fill="#7e22ce"><animate attributeName="cx" values="29;27.5;29;30.5;29" dur="3s" repeatCount="indefinite"/></circle>
    <circle cx="35" cy="28" r="2.5" fill="#7e22ce"><animate attributeName="cx" values="35;33.5;35;36.5;35" dur="3s" repeatCount="indefinite"/></circle>
    <circle cx="29" cy="28" r="1" fill="#e9d5ff"><animate attributeName="cx" values="29;27.5;29;30.5;29" dur="3s" repeatCount="indefinite"/></circle>
    <circle cx="35" cy="28" r="1" fill="#e9d5ff"><animate attributeName="cx" values="35;33.5;35;36.5;35" dur="3s" repeatCount="indefinite"/></circle>
    <path d="M30 33 Q32 35 34 33" stroke="#9333ea" stroke-width="1" fill="none"/>
    <circle cx="52" cy="24" r="5" fill="#a855f7" opacity="0.6"/>
    <circle cx="52" cy="24" r="3" fill="#e9d5ff" opacity="0.8"/>
    <line x1="44" y1="36" x2="52" y2="24" stroke="#6b21a8" stroke-width="2"/>
    <circle cx="20" cy="16" r="2" fill="#d8b4fe" opacity="0.5">
      <animate attributeName="opacity" values="0.3;0.8;0.3" dur="2s" repeatCount="indefinite"/>
    </circle>
    <circle cx="44" cy="12" r="1.5" fill="#d8b4fe" opacity="0.5">
      <animate attributeName="opacity" values="0.5;1;0.5" dur="1.5s" repeatCount="indefinite"/>
    </circle>
  </svg>`,

  orc: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="og" cx="45%" cy="35%"><stop offset="0%" stop-color="#6ee7b7"/><stop offset="100%" stop-color="#059669"/></radialGradient></defs>
    <ellipse cx="32" cy="58" rx="18" ry="5" fill="#064e3b" opacity="0.3"/>
    <rect x="16" y="32" rx="4" width="32" height="26" fill="#7c2d12"/>
    <rect x="20" y="28" rx="2" width="24" height="8" fill="#a8a29e"/>
    <circle cx="32" cy="24" r="16" fill="url(#og)"/>
    <circle cx="24" cy="22" r="4" fill="#fbbf24"/>
    <circle cx="40" cy="22" r="4" fill="#fbbf24"/>
    <circle cx="25" cy="23" r="2" fill="#7f1d1d"><animate attributeName="cx" values="25;23.5;25;26.5;25" dur="3s" repeatCount="indefinite"/></circle>
    <circle cx="41" cy="23" r="2" fill="#7f1d1d"><animate attributeName="cx" values="41;39.5;41;42.5;41" dur="3s" repeatCount="indefinite"/></circle>
    <rect x="22" y="30" width="4" height="6" rx="1" fill="white"/>
    <rect x="38" y="30" width="4" height="6" rx="1" fill="white"/>
    <line x1="8" y1="16" x2="20" y2="38" stroke="#78716c" stroke-width="3"/>
    <rect x="4" y="10" rx="2" width="10" height="8" fill="#78716c"/>
  </svg>`,

  vampire: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="vg" cx="50%" cy="35%"><stop offset="0%" stop-color="#fde68a"/><stop offset="100%" stop-color="#d4d4d8"/></radialGradient></defs>
    <path d="M8 56 L16 24 Q32 20 48 24 L56 56Z" fill="#7f1d1d"/>
    <path d="M4 56 L14 28 L20 32 L16 56Z" fill="#991b1b"/>
    <path d="M60 56 L50 28 L44 32 L48 56Z" fill="#991b1b"/>
    <circle cx="32" cy="24" r="11" fill="url(#vg)"/>
    <path d="M22 14 Q32 8 42 14 L40 16 Q32 12 24 16Z" fill="#1e293b"/>
    <circle cx="28" cy="22" r="3" fill="#dc2626"/>
    <circle cx="36" cy="22" r="3" fill="#dc2626"/>
    <circle cx="28" cy="22" r="1.5" fill="#fef2f2"><animate attributeName="cx" values="28;26.5;28;29.5;28" dur="3s" repeatCount="indefinite"/></circle>
    <circle cx="36" cy="22" r="1.5" fill="#fef2f2"><animate attributeName="cx" values="36;34.5;36;37.5;36" dur="3s" repeatCount="indefinite"/></circle>
    <path d="M28 30 L30 34 L32 30 L34 34 L36 30" stroke="white" stroke-width="1" fill="none"/>
    <line x1="30" y1="30" x2="29" y2="34" stroke="white" stroke-width="1.5"/>
    <line x1="34" y1="30" x2="35" y2="34" stroke="white" stroke-width="1.5"/>
  </svg>`,

  dragon: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="dg" cx="45%" cy="35%"><stop offset="0%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#dc2626"/></radialGradient>
      <radialGradient id="df" cx="50%" cy="0%"><stop offset="0%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#f97316" stop-opacity="0"/></radialGradient>
    </defs>
    <ellipse cx="32" cy="58" rx="22" ry="5" fill="#7f1d1d" opacity="0.3"/>
    <path d="M16 56 Q12 40 20 32 L32 28 L44 32 Q52 40 48 56Z" fill="url(#dg)"/>
    <ellipse cx="32" cy="26" rx="14" ry="12" fill="url(#dg)"/>
    <polygon points="18,20 10,6 22,18" fill="#dc2626"/>
    <polygon points="46,20 54,6 42,18" fill="#dc2626"/>
    <polygon points="14,8 10,6 16,12" fill="#fbbf24"/>
    <polygon points="50,8 54,6 48,12" fill="#fbbf24"/>
    <circle cx="26" cy="24" r="4" fill="#fef08a"/>
    <circle cx="38" cy="24" r="4" fill="#fef08a"/>
    <circle cx="27" cy="24" r="2" fill="#7f1d1d"><animate attributeName="cx" values="27;25.5;27;28.5;27" dur="3s" repeatCount="indefinite"/></circle>
    <circle cx="39" cy="24" r="2" fill="#7f1d1d"><animate attributeName="cx" values="39;37.5;39;40.5;39" dur="3s" repeatCount="indefinite"/></circle>
    <ellipse cx="32" cy="32" rx="4" ry="2" fill="#991b1b"/>
    <ellipse cx="30" cy="30" rx="1" ry="0.8" fill="#0f172a"/>
    <ellipse cx="34" cy="30" rx="1" ry="0.8" fill="#0f172a"/>
    <path d="M24 44 Q32 50 40 44" stroke="#fbbf24" stroke-width="1" fill="none"/>
    <path d="M28 44 L32 38 L36 44" fill="url(#df)" opacity="0.8">
      <animate attributeName="opacity" values="0.5;1;0.5" dur="0.8s" repeatCount="indefinite"/>
    </path>
    <path d="M6 36 Q2 32 8 28 L16 34Z" fill="#dc2626"/>
    <path d="M58 36 Q62 32 56 28 L48 34Z" fill="#dc2626"/>
  </svg>`,

  wraith: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="wrg" cx="50%" cy="30%"><stop offset="0%" stop-color="#94a3b8" stop-opacity="0.8"/><stop offset="100%" stop-color="#334155" stop-opacity="0.4"/></radialGradient></defs>
    <ellipse cx="32" cy="56" rx="16" ry="4" fill="#1e293b" opacity="0.2"/>
    <path d="M16 52 Q14 30 32 20 Q50 30 48 52 L44 48 L40 54 L36 46 L32 52 L28 46 L24 54 L20 48Z" fill="url(#wrg)"/>
    <circle cx="26" cy="32" r="4" fill="#0f172a"/>
    <circle cx="38" cy="32" r="4" fill="#0f172a"/>
    <circle cx="26" cy="31" r="2" fill="#60a5fa"><animate attributeName="opacity" values="0.5;1;0.5" dur="2s" repeatCount="indefinite"/></circle>
    <circle cx="38" cy="31" r="2" fill="#60a5fa"><animate attributeName="opacity" values="0.5;1;0.5" dur="2s" repeatCount="indefinite"/></circle>
    <path d="M28 40 Q32 42 36 40" stroke="#475569" stroke-width="1" fill="none"/>
  </svg>`,

  golem: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="glg" cx="40%" cy="35%"><stop offset="0%" stop-color="#a8a29e"/><stop offset="100%" stop-color="#57534e"/></radialGradient></defs>
    <ellipse cx="32" cy="58" rx="20" ry="5" fill="#292524" opacity="0.3"/>
    <rect x="14" y="28" rx="6" width="36" height="30" fill="url(#glg)"/>
    <rect x="20" y="16" rx="8" width="24" height="20" fill="#78716c"/>
    <rect x="10" y="32" rx="4" width="10" height="20" fill="#78716c"/>
    <rect x="44" y="32" rx="4" width="10" height="20" fill="#78716c"/>
    <circle cx="26" cy="24" r="3" fill="#fbbf24"><animate attributeName="cx" values="26;24.5;26;27.5;26" dur="4s" repeatCount="indefinite"/></circle>
    <circle cx="38" cy="24" r="3" fill="#fbbf24"><animate attributeName="cx" values="38;36.5;38;39.5;38" dur="4s" repeatCount="indefinite"/></circle>
    <line x1="22" y1="30" x2="42" y2="30" stroke="#44403c" stroke-width="2"/>
    <line x1="26" y1="38" x2="26" y2="48" stroke="#44403c" stroke-width="1"/>
    <line x1="38" y1="38" x2="38" y2="48" stroke="#44403c" stroke-width="1"/>
  </svg>`,

  harpy: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="hrg" cx="50%" cy="40%"><stop offset="0%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#b45309"/></radialGradient></defs>
    <path d="M4 32 Q10 18 20 26 L28 32 L32 28 L36 32 L44 26 Q54 18 60 32 Q56 40 46 36 L32 44 L18 36 Q8 40 4 32Z" fill="url(#hrg)"/>
    <circle cx="32" cy="30" r="8" fill="#fde68a"/>
    <circle cx="28" cy="28" r="2.5" fill="#7f1d1d"><animate attributeName="cx" values="28;26.5;28;29.5;28" dur="3s" repeatCount="indefinite"/></circle>
    <circle cx="36" cy="28" r="2.5" fill="#7f1d1d"><animate attributeName="cx" values="36;34.5;36;37.5;36" dur="3s" repeatCount="indefinite"/></circle>
    <circle cx="29" cy="27" r="1" fill="white"><animate attributeName="cx" values="29;27.5;29;30.5;29" dur="3s" repeatCount="indefinite"/></circle>
    <circle cx="37" cy="27" r="1" fill="white"><animate attributeName="cx" values="37;35.5;37;38.5;37" dur="3s" repeatCount="indefinite"/></circle>
    <polygon points="30,34 32,38 34,34" fill="#f59e0b"/>
    <ellipse cx="32" cy="44" rx="6" ry="10" fill="#d97706"/>
    <line x1="28" y1="54" x2="26" y2="60" stroke="#92400e" stroke-width="2"/>
    <line x1="36" y1="54" x2="38" y2="60" stroke="#92400e" stroke-width="2"/>
  </svg>`,

  lich: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="lcg" cx="50%" cy="30%"><stop offset="0%" stop-color="#a78bfa"/><stop offset="100%" stop-color="#4c1d95"/></radialGradient></defs>
    <ellipse cx="32" cy="56" rx="16" ry="4" fill="#2e1065" opacity="0.3"/>
    <path d="M16 56 L20 28 L44 28 L48 56Z" fill="#3b0764"/>
    <circle cx="32" cy="24" r="10" fill="#f5f5f4"/>
    <circle cx="28" cy="22" r="3" fill="#0f172a"/>
    <circle cx="36" cy="22" r="3" fill="#0f172a"/>
    <circle cx="28" cy="21" r="1.5" fill="#a855f7"><animate attributeName="opacity" values="0.6;1;0.6" dur="1.5s" repeatCount="indefinite"/></circle>
    <circle cx="36" cy="21" r="1.5" fill="#a855f7"><animate attributeName="opacity" values="0.6;1;0.6" dur="1.5s" repeatCount="indefinite"/></circle>
    <polygon points="29,28 32,32 35,28" fill="#0f172a"/>
    <polygon points="22,16 26,6 28,18" fill="#7c3aed"/>
    <polygon points="42,16 38,6 36,18" fill="#7c3aed"/>
    <circle cx="50" cy="20" r="6" fill="#a855f7" opacity="0.4"><animate attributeName="r" values="5;7;5" dur="2s" repeatCount="indefinite"/></circle>
    <line x1="44" y1="36" x2="50" y2="20" stroke="#6b21a8" stroke-width="2"/>
  </svg>`,

  demon_lord: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="dlg" cx="45%" cy="35%"><stop offset="0%" stop-color="#ef4444"/><stop offset="100%" stop-color="#7f1d1d"/></radialGradient></defs>
    <ellipse cx="32" cy="58" rx="20" ry="5" fill="#450a0a" opacity="0.4"/>
    <rect x="18" y="30" rx="4" width="28" height="28" fill="#450a0a"/>
    <circle cx="32" cy="26" r="14" fill="url(#dlg)"/>
    <polygon points="14,18 8,2 20,14" fill="#dc2626"/>
    <polygon points="50,18 56,2 44,14" fill="#dc2626"/>
    <circle cx="26" cy="24" r="4" fill="#fbbf24"/>
    <circle cx="38" cy="24" r="4" fill="#fbbf24"/>
    <circle cx="27" cy="24" r="2" fill="#0f172a"><animate attributeName="cx" values="27;25.5;27;28.5;27" dur="3s" repeatCount="indefinite"/></circle>
    <circle cx="39" cy="24" r="2" fill="#0f172a"><animate attributeName="cx" values="39;37.5;39;40.5;39" dur="3s" repeatCount="indefinite"/></circle>
    <path d="M26 34 Q32 38 38 34" stroke="#fbbf24" stroke-width="1.5" fill="none"/>
    <rect x="28" y="32" width="2" height="3" rx="0.5" fill="white"/>
    <rect x="34" y="32" width="2" height="3" rx="0.5" fill="white"/>
    <path d="M20 44 Q32 54 44 44" fill="#f97316" opacity="0.6"><animate attributeName="opacity" values="0.3;0.8;0.3" dur="1s" repeatCount="indefinite"/></path>
  </svg>`,

  ice_elemental: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="ieg" cx="50%" cy="40%"><stop offset="0%" stop-color="#bae6fd"/><stop offset="100%" stop-color="#0284c7"/></radialGradient></defs>
    <ellipse cx="32" cy="56" rx="14" ry="4" fill="#0c4a6e" opacity="0.3"/>
    <polygon points="32,8 48,28 44,56 20,56 16,28" fill="url(#ieg)"/>
    <polygon points="32,8 26,20 38,20" fill="#e0f2fe" opacity="0.5"/>
    <polygon points="16,28 10,22 22,26" fill="#7dd3fc"/>
    <polygon points="48,28 54,22 42,26" fill="#7dd3fc"/>
    <circle cx="26" cy="30" r="3" fill="white"/>
    <circle cx="38" cy="30" r="3" fill="white"/>
    <circle cx="27" cy="30" r="1.5" fill="#0369a1"><animate attributeName="cx" values="27;25.5;27;28.5;27" dur="3s" repeatCount="indefinite"/></circle>
    <circle cx="39" cy="30" r="1.5" fill="#0369a1"><animate attributeName="cx" values="39;37.5;39;40.5;39" dur="3s" repeatCount="indefinite"/></circle>
    <line x1="24" y1="40" x2="40" y2="40" stroke="#0c4a6e" stroke-width="1.5"/>
    <polygon points="28,46 32,42 36,46" fill="#bae6fd" opacity="0.4"><animate attributeName="opacity" values="0.2;0.6;0.2" dur="2s" repeatCount="indefinite"/></polygon>
  </svg>`,

  assassin: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="asg" cx="50%" cy="40%"><stop offset="0%" stop-color="#475569"/><stop offset="100%" stop-color="#1e293b"/></radialGradient></defs>
    <ellipse cx="32" cy="56" rx="12" ry="4" fill="#0f172a" opacity="0.3"/>
    <rect x="22" y="30" rx="3" width="20" height="26" fill="#1e293b"/>
    <path d="M14 56 L20 32 Q32 26 44 32 L50 56Z" fill="url(#asg)"/>
    <circle cx="32" cy="22" r="10" fill="#334155"/>
    <path d="M22 18 Q32 12 42 18 L40 20 Q32 16 24 20Z" fill="#0f172a"/>
    <circle cx="28" cy="22" r="2" fill="#ef4444"><animate attributeName="cx" values="28;26.5;28;29.5;28" dur="3s" repeatCount="indefinite"/></circle>
    <circle cx="36" cy="22" r="2" fill="#ef4444"><animate attributeName="cx" values="36;34.5;36;37.5;36" dur="3s" repeatCount="indefinite"/></circle>
    <line x1="50" y1="24" x2="58" y2="18" stroke="#94a3b8" stroke-width="2"/>
    <line x1="56" y1="16" x2="60" y2="20" stroke="#94a3b8" stroke-width="1.5"/>
    <line x1="56" y1="20" x2="60" y2="16" stroke="#94a3b8" stroke-width="1.5"/>
  </svg>`,

  chimera: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="chg" cx="45%" cy="35%"><stop offset="0%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/></radialGradient></defs>
    <ellipse cx="32" cy="58" rx="20" ry="5" fill="#451a03" opacity="0.3"/>
    <ellipse cx="32" cy="42" rx="18" ry="14" fill="url(#chg)"/>
    <circle cx="22" cy="22" r="8" fill="#d97706"/>
    <circle cx="32" cy="18" r="7" fill="#16a34a"/>
    <circle cx="42" cy="22" r="8" fill="#9333ea"/>
    <circle cx="19" cy="20" r="2" fill="#fbbf24"><animate attributeName="cx" values="19;17.5;19;20.5;19" dur="3s" repeatCount="indefinite"/></circle>
    <circle cx="25" cy="20" r="2" fill="#fbbf24"><animate attributeName="cx" values="25;23.5;25;26.5;25" dur="3s" repeatCount="indefinite"/></circle>
    <circle cx="30" cy="16" r="2" fill="#ef4444"><animate attributeName="cx" values="30;28.5;30;31.5;30" dur="2.5s" repeatCount="indefinite"/></circle>
    <circle cx="34" cy="16" r="2" fill="#ef4444"><animate attributeName="cx" values="34;32.5;34;35.5;34" dur="2.5s" repeatCount="indefinite"/></circle>
    <circle cx="39" cy="20" r="2" fill="#c084fc"><animate attributeName="cx" values="39;37.5;39;40.5;39" dur="3.5s" repeatCount="indefinite"/></circle>
    <circle cx="45" cy="20" r="2" fill="#c084fc"><animate attributeName="cx" values="45;43.5;45;46.5;45" dur="3.5s" repeatCount="indefinite"/></circle>
    <path d="M18 26 Q22 30 26 26" stroke="#92400e" stroke-width="1" fill="none"/>
    <path d="M38 26 Q42 30 46 26" stroke="#6b21a8" stroke-width="1" fill="none"/>
    <path d="M30 22 L32 26 L34 22" stroke="#15803d" stroke-width="1.5" fill="none"/>
  </svg>`,

  death_knight: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="dkg" cx="45%" cy="35%"><stop offset="0%" stop-color="#4b5563"/><stop offset="100%" stop-color="#1f2937"/></radialGradient></defs>
    <ellipse cx="32" cy="58" rx="16" ry="4" fill="#111827" opacity="0.3"/>
    <rect x="20" y="30" rx="3" width="24" height="26" fill="url(#dkg)"/>
    <rect x="22" y="28" rx="2" width="20" height="6" fill="#6b7280"/>
    <circle cx="32" cy="22" r="12" fill="#374151"/>
    <path d="M20 16 Q32 8 44 16 L42 20 Q32 14 22 20Z" fill="#1f2937"/>
    <rect x="24" y="16" width="16" height="4" rx="2" fill="#6b7280"/>
    <line x1="32" y1="14" x2="32" y2="20" stroke="#6b7280" stroke-width="1.5"/>
    <circle cx="27" cy="24" r="3" fill="#0f172a"/>
    <circle cx="37" cy="24" r="3" fill="#0f172a"/>
    <circle cx="27" cy="23" r="1.5" fill="#ef4444"><animate attributeName="opacity" values="0.5;1;0.5" dur="1.5s" repeatCount="indefinite"/></circle>
    <circle cx="37" cy="23" r="1.5" fill="#ef4444"><animate attributeName="opacity" values="0.5;1;0.5" dur="1.5s" repeatCount="indefinite"/></circle>
    <line x1="6" y1="18" x2="22" y2="36" stroke="#9ca3af" stroke-width="3"/>
    <rect x="2" y="12" rx="2" width="10" height="8" fill="#9ca3af"/>
  </svg>`,

  chaos_dragon: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="cdg" cx="45%" cy="35%"><stop offset="0%" stop-color="#c084fc"/><stop offset="100%" stop-color="#7f1d1d"/></radialGradient>
      <radialGradient id="cdf" cx="50%" cy="0%"><stop offset="0%" stop-color="#a855f7"/><stop offset="100%" stop-color="#ef4444" stop-opacity="0"/></radialGradient>
    </defs>
    <ellipse cx="32" cy="58" rx="24" ry="5" fill="#4c1d95" opacity="0.3"/>
    <path d="M14 56 Q10 38 18 30 L32 26 L46 30 Q54 38 50 56Z" fill="url(#cdg)"/>
    <ellipse cx="32" cy="24" rx="16" ry="14" fill="url(#cdg)"/>
    <polygon points="16,18 6,2 22,16" fill="#9333ea"/>
    <polygon points="48,18 58,2 42,16" fill="#9333ea"/>
    <polygon points="12,6 6,2 14,10" fill="#c084fc"/>
    <polygon points="52,6 58,2 50,10" fill="#c084fc"/>
    <circle cx="24" cy="22" r="5" fill="#fef08a"/>
    <circle cx="40" cy="22" r="5" fill="#fef08a"/>
    <circle cx="25" cy="22" r="2.5" fill="#4c1d95"><animate attributeName="cx" values="25;23.5;25;26.5;25" dur="3s" repeatCount="indefinite"/></circle>
    <circle cx="41" cy="22" r="2.5" fill="#4c1d95"><animate attributeName="cx" values="41;39.5;41;42.5;41" dur="3s" repeatCount="indefinite"/></circle>
    <ellipse cx="32" cy="32" rx="5" ry="2.5" fill="#581c87"/>
    <path d="M22 44 Q32 52 42 44" stroke="#a855f7" stroke-width="1.5" fill="none"/>
    <path d="M26 44 L32 36 L38 44" fill="url(#cdf)" opacity="0.8">
      <animate attributeName="opacity" values="0.4;1;0.4" dur="0.6s" repeatCount="indefinite"/>
    </path>
    <path d="M4 34 Q0 30 6 26 L14 32Z" fill="#9333ea"/>
    <path d="M60 34 Q64 30 58 26 L50 32Z" fill="#9333ea"/>
    <circle cx="20" cy="12" r="2" fill="#c084fc" opacity="0.5"><animate attributeName="opacity" values="0.3;0.8;0.3" dur="2s" repeatCount="indefinite"/></circle>
    <circle cx="44" cy="10" r="1.5" fill="#e9d5ff" opacity="0.5"><animate attributeName="opacity" values="0.5;1;0.5" dur="1.5s" repeatCount="indefinite"/></circle>
  </svg>`,
};

// ─── RPS Weapon SVG Icons ────────────────────────────────────────────
export const WEAPON_SPRITES = {
  // Normal weapons
  rock_normal: `<svg viewBox="0 0 48 48"><defs><radialGradient id="rn" cx="35%" cy="35%"><stop offset="0%" stop-color="#a8a29e"/><stop offset="100%" stop-color="#57534e"/></radialGradient></defs><ellipse cx="24" cy="26" rx="18" ry="16" fill="url(#rn)"/><ellipse cx="20" cy="22" rx="6" ry="4" fill="#d6d3d1" opacity="0.4"/></svg>`,
  paper_normal: `<svg viewBox="0 0 48 48"><rect x="10" y="6" rx="2" width="28" height="36" fill="#f5f5f4"/><rect x="10" y="6" rx="2" width="28" height="36" fill="none" stroke="#d6d3d1" stroke-width="1.5"/><line x1="16" y1="14" x2="32" y2="14" stroke="#d4d4d8" stroke-width="1.5"/><line x1="16" y1="20" x2="32" y2="20" stroke="#d4d4d8" stroke-width="1.5"/><line x1="16" y1="26" x2="28" y2="26" stroke="#d4d4d8" stroke-width="1.5"/></svg>`,
  scissors_normal: `<svg viewBox="0 0 48 48"><circle cx="16" cy="36" r="6" fill="none" stroke="#a8a29e" stroke-width="2.5"/><circle cx="32" cy="36" r="6" fill="none" stroke="#a8a29e" stroke-width="2.5"/><line x1="18" y1="31" x2="34" y2="10" stroke="#a8a29e" stroke-width="3" stroke-linecap="round"/><line x1="30" y1="31" x2="14" y2="10" stroke="#a8a29e" stroke-width="3" stroke-linecap="round"/></svg>`,

  // Fire weapons
  rock_fire: `<svg viewBox="0 0 48 48"><defs><radialGradient id="rf" cx="35%" cy="35%"><stop offset="0%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#dc2626"/></radialGradient></defs><ellipse cx="24" cy="26" rx="18" ry="16" fill="url(#rf)"/><ellipse cx="20" cy="22" rx="6" ry="4" fill="#fde68a" opacity="0.5"/><path d="M16 16 Q20 6 24 14 Q28 4 32 16" fill="#f97316" opacity="0.7"><animate attributeName="d" values="M16 16 Q20 6 24 14 Q28 4 32 16;M16 14 Q20 4 24 12 Q28 2 32 14;M16 16 Q20 6 24 14 Q28 4 32 16" dur="0.6s" repeatCount="indefinite"/></path></svg>`,
  paper_fire: `<svg viewBox="0 0 48 48"><rect x="10" y="6" rx="2" width="28" height="36" fill="#fef3c7"/><rect x="10" y="6" rx="2" width="28" height="36" fill="none" stroke="#f59e0b" stroke-width="1.5"/><path d="M14 38 Q18 30 22 36 Q26 28 30 36 Q34 30 38 38" fill="#ef4444" opacity="0.6"><animate attributeName="opacity" values="0.4;0.8;0.4" dur="0.8s" repeatCount="indefinite"/></path><line x1="16" y1="14" x2="32" y2="14" stroke="#f59e0b" stroke-width="1.5"/><line x1="16" y1="20" x2="32" y2="20" stroke="#f59e0b" stroke-width="1.5"/></svg>`,
  scissors_fire: `<svg viewBox="0 0 48 48"><circle cx="16" cy="36" r="6" fill="none" stroke="#ef4444" stroke-width="2.5"/><circle cx="32" cy="36" r="6" fill="none" stroke="#ef4444" stroke-width="2.5"/><line x1="18" y1="31" x2="34" y2="10" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/><line x1="30" y1="31" x2="14" y2="10" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="18" r="4" fill="#fbbf24" opacity="0.5"><animate attributeName="r" values="3;5;3" dur="0.7s" repeatCount="indefinite"/></circle></svg>`,

  // Ice weapons
  rock_ice: `<svg viewBox="0 0 48 48"><defs><radialGradient id="ri" cx="35%" cy="35%"><stop offset="0%" stop-color="#bae6fd"/><stop offset="100%" stop-color="#0284c7"/></radialGradient></defs><ellipse cx="24" cy="26" rx="18" ry="16" fill="url(#ri)"/><polygon points="18,14 22,8 26,14" fill="#e0f2fe" opacity="0.6"/><polygon points="26,12 30,4 34,12" fill="#e0f2fe" opacity="0.5"/><ellipse cx="20" cy="22" rx="6" ry="4" fill="#e0f2fe" opacity="0.4"/></svg>`,
  paper_ice: `<svg viewBox="0 0 48 48"><rect x="10" y="6" rx="2" width="28" height="36" fill="#e0f2fe"/><rect x="10" y="6" rx="2" width="28" height="36" fill="none" stroke="#38bdf8" stroke-width="1.5"/><line x1="16" y1="14" x2="32" y2="14" stroke="#7dd3fc" stroke-width="1.5"/><line x1="16" y1="20" x2="32" y2="20" stroke="#7dd3fc" stroke-width="1.5"/><polygon points="24,28 20,36 28,36" fill="#38bdf8" opacity="0.4"/></svg>`,
  scissors_ice: `<svg viewBox="0 0 48 48"><circle cx="16" cy="36" r="6" fill="none" stroke="#38bdf8" stroke-width="2.5"/><circle cx="32" cy="36" r="6" fill="none" stroke="#38bdf8" stroke-width="2.5"/><line x1="18" y1="31" x2="34" y2="10" stroke="#0ea5e9" stroke-width="3" stroke-linecap="round"/><line x1="30" y1="31" x2="14" y2="10" stroke="#0ea5e9" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="20" r="3" fill="#bae6fd" opacity="0.5"/></svg>`,

  // Thunder weapons
  rock_thunder: `<svg viewBox="0 0 48 48"><defs><radialGradient id="rt" cx="35%" cy="35%"><stop offset="0%" stop-color="#fde68a"/><stop offset="100%" stop-color="#a16207"/></radialGradient></defs><ellipse cx="24" cy="26" rx="18" ry="16" fill="url(#rt)"/><polygon points="22,6 18,18 24,16 20,28" fill="#fbbf24" opacity="0.8"><animate attributeName="opacity" values="0.5;1;0.5" dur="0.4s" repeatCount="indefinite"/></polygon></svg>`,
  paper_thunder: `<svg viewBox="0 0 48 48"><rect x="10" y="6" rx="2" width="28" height="36" fill="#fef9c3"/><rect x="10" y="6" rx="2" width="28" height="36" fill="none" stroke="#eab308" stroke-width="1.5"/><polygon points="26,10 20,24 28,22 22,36" fill="#eab308" opacity="0.6"/></svg>`,
  scissors_thunder: `<svg viewBox="0 0 48 48"><circle cx="16" cy="36" r="6" fill="none" stroke="#eab308" stroke-width="2.5"/><circle cx="32" cy="36" r="6" fill="none" stroke="#eab308" stroke-width="2.5"/><line x1="18" y1="31" x2="34" y2="10" stroke="#ca8a04" stroke-width="3" stroke-linecap="round"/><line x1="30" y1="31" x2="14" y2="10" stroke="#ca8a04" stroke-width="3" stroke-linecap="round"/><polygon points="24,8 22,16 26,14 24,22" fill="#fbbf24"><animate attributeName="opacity" values="0.4;1;0.4" dur="0.5s" repeatCount="indefinite"/></polygon></svg>`,

  // Shadow weapons
  rock_shadow: `<svg viewBox="0 0 48 48"><defs><radialGradient id="rs" cx="35%" cy="35%"><stop offset="0%" stop-color="#6b21a8"/><stop offset="100%" stop-color="#1e1b4b"/></radialGradient></defs><ellipse cx="24" cy="26" rx="18" ry="16" fill="url(#rs)"/><ellipse cx="20" cy="22" rx="6" ry="4" fill="#a855f7" opacity="0.3"/><circle cx="24" cy="24" r="6" fill="#0f172a" opacity="0.4"><animate attributeName="r" values="5;7;5" dur="2s" repeatCount="indefinite"/></circle></svg>`,
  paper_shadow: `<svg viewBox="0 0 48 48"><rect x="10" y="6" rx="2" width="28" height="36" fill="#2e1065"/><rect x="10" y="6" rx="2" width="28" height="36" fill="none" stroke="#7c3aed" stroke-width="1.5"/><line x1="16" y1="14" x2="32" y2="14" stroke="#6d28d9" stroke-width="1.5"/><line x1="16" y1="20" x2="32" y2="20" stroke="#6d28d9" stroke-width="1.5"/></svg>`,
  scissors_shadow: `<svg viewBox="0 0 48 48"><circle cx="16" cy="36" r="6" fill="none" stroke="#7c3aed" stroke-width="2.5"/><circle cx="32" cy="36" r="6" fill="none" stroke="#7c3aed" stroke-width="2.5"/><line x1="18" y1="31" x2="34" y2="10" stroke="#6d28d9" stroke-width="3" stroke-linecap="round"/><line x1="30" y1="31" x2="14" y2="10" stroke="#6d28d9" stroke-width="3" stroke-linecap="round"/></svg>`,
};

// ─── Biome Backgrounds (CSS class names) ─────────────────────────────
export const BIOME_DATA = {
  forest: { floors: [1, 2, 3, 4], className: 'biome-forest', label: 'Dark Forest' },
  cave: { floors: [5, 6, 7, 8], className: 'biome-cave', label: 'Underground Cave' },
  ruins: { floors: [9, 10, 11, 12], className: 'biome-ruins', label: 'Haunted Ruins' },
  fortress: { floors: [13, 14, 15, 16], className: 'biome-fortress', label: 'Dark Fortress' },
  peak: { floors: [17, 18, 19, 20], className: 'biome-peak', label: "Dragon's Peak" },
};

export function getBiomeForFloor(floor) {
  const normalized = ((floor - 1) % 20) + 1;
  for (const biome of Object.values(BIOME_DATA)) {
    if (biome.floors.includes(normalized)) return biome;
  }
  return BIOME_DATA.forest;
}
