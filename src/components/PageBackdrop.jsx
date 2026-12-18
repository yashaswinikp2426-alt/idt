import React from 'react';

export default function PageBackdrop({ isDark = false, variant = 'landing' }) {
  const isLogin = variant === 'login';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none fixed inset-0 overflow-hidden z-0"
    >
      {/* Tactile Clay Sky Wash */}
      <div
        className={`absolute inset-0 transition-colors duration-300 ${
          isDark
            ? 'bg-[radial-gradient(ellipse_at_top_right,#172e58_0%,#0a152b_50%,#060c1a_100%)]'
            : 'bg-[radial-gradient(ellipse_at_top_left,#f7faff_0%,#eaf1fa_52%,#dfe9f5_100%)]'
        }`}
      />

      {/* For Login Screen: Uncluttered Perimeter Clay-Cartoon Streetlight Scene */}
      {isLogin ? (
        <svg
          viewBox="-80 -50 1600 1000"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="loginHillBack" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isDark ? '#142647' : '#d5e4f5'} />
              <stop offset="100%" stopColor={isDark ? '#0b162c' : '#c3d7ee'} />
            </linearGradient>
            <linearGradient id="loginRoad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isDark ? '#182640' : '#cfd9e8'} />
              <stop offset="100%" stopColor={isDark ? '#0b1324' : '#bcc9dc'} />
            </linearGradient>
            <linearGradient id="loginCone" x1="0.5" y1="0" x2="0.5" y2="1">
              <stop offset="0%" stopColor="#fde047" stopOpacity={isDark ? '0.48' : '0.32'} />
              <stop offset="60%" stopColor="#f59e0b" stopOpacity={isDark ? '0.15' : '0.09'} />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="loginLampHalo" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor="#fef08a" stopOpacity={isDark ? '0.95' : '0.78'} />
              <stop offset="50%" stopColor="#f59e0b" stopOpacity={isDark ? '0.32' : '0.22'} />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="loginSunOrb" cx="0.35" cy="0.35" r="0.65">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="55%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#f59e0b" />
            </radialGradient>
            <filter id="loginClayShadow" x="-15%" y="-15%" width="130%" height="130%">
              <feDropShadow
                dx="0"
                dy="10"
                stdDeviation="12"
                floodColor={isDark ? '#020617' : '#64748b'}
                floodOpacity={isDark ? '0.52' : '0.2'}
              />
            </filter>
          </defs>

          {/* Upper-Right Clay Celestial Body + Rotating Light Rays / Dark Mode Stars */}
          {isDark ? (
            <>
              <g fill="#fef08a">
                <circle className="bg-star-twinkle" cx="290" cy="95" r="3.5" />
                <circle className="bg-star-twinkle bg-delay-1" cx="560" cy="75" r="2.8" />
                <circle className="bg-star-twinkle bg-delay-2" cx="890" cy="88" r="3.2" />
                <circle className="bg-star-twinkle bg-delay-3" cx="1050" cy="60" r="2.6" />
                <circle className="bg-star-twinkle bg-delay-1" cx="1365" cy="210" r="3" />
              </g>
              <g transform="translate(1220 135)" filter="url(#loginClayShadow)">
                <circle className="bg-celestial-aura" cx="0" cy="0" r="76" fill="#fde68a" opacity="0.22" />
                <g className="bg-sun-rays" opacity="0.22">
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                    <polygon
                      key={deg}
                      points="-6,-56 6,-56 12,-98 -12,-98"
                      fill="#fde68a"
                      transform={`rotate(${deg})`}
                    />
                  ))}
                </g>
                <circle cx="0" cy="0" r="46" fill="#fde68a" />
                <circle cx="18" cy="-12" r="38" fill="#112242" />
              </g>
            </>
          ) : (
            <g transform="translate(1235 130)">
              <circle className="bg-celestial-aura" cx="0" cy="0" r="84" fill="#fde68a" opacity="0.42" />
              <g className="bg-sun-rays" opacity="0.52">
                {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                  <rect
                    key={deg}
                    x="-4.5"
                    y="-82"
                    width="9"
                    height="26"
                    rx="4.5"
                    fill="#fbbf24"
                    transform={`rotate(${deg})`}
                  />
                ))}
              </g>
              <circle cx="0" cy="0" r="44" fill="url(#loginSunOrb)" filter="url(#loginClayShadow)" />
            </g>
          )}

          {/* Continuously Gliding Puffy Clay Clouds */}
          <g
            fill={isDark ? '#1a2f56' : '#ffffff'}
            opacity={isDark ? '0.48' : '0.94'}
            filter="url(#loginClayShadow)"
          >
            <g transform="translate(180 120)">
              <g className="bg-cloud-drift bg-cloud-offset-1">
                <rect x="0" y="18" width="142" height="44" rx="22" />
                <circle cx="42" cy="20" r="26" />
                <circle cx="88" cy="14" r="32" />
              </g>
            </g>
            <g transform="translate(920 195)">
              <g className="bg-cloud-drift-slow bg-cloud-offset-2">
                <rect x="0" y="16" width="124" height="38" rx="19" />
                <circle cx="38" cy="18" r="22" />
                <circle cx="76" cy="12" r="26" />
              </g>
            </g>
            <g transform="translate(520 92)">
              <g className="bg-cloud-drift-slow bg-cloud-offset-3">
                <rect x="0" y="14" width="108" height="34" rx="17" />
                <circle cx="34" cy="15" r="19" />
                <circle cx="68" cy="10" r="22" />
              </g>
            </g>
          </g>

          {/* Rolling Clay Horizon Hills */}
          <path
            d="M-120 695 C 240 610, 560 660, 860 690 C 1140 715, 1320 620, 1560 650 L1560 1020 L-120 1020 Z"
            fill="url(#loginHillBack)"
            filter="url(#loginClayShadow)"
          />

          {/* Soft Curved Clay Street */}
          <path
            d="M-120 760 C 320 715, 1080 715, 1560 760 L1560 1020 L-120 1020 Z"
            fill="url(#loginRoad)"
          />
          <path
            d="M40 838 Q 720 795 1400 838"
            fill="none"
            stroke={isDark ? '#334155' : '#ffffff'}
            strokeWidth="6"
            strokeDasharray="28 24"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* Left Perimeter Clay Streetlamp (Strictly Left of Center Card + Volumetric Light Rays) */}
          <g filter="url(#loginClayShadow)">
            <polygon className="bg-lamp-cone" points="198,370 246,370 318,770 128,770" fill="url(#loginCone)" />
            <polygon className="bg-lamp-ray" points="208,370 226,370 218,770 156,770" fill="url(#loginCone)" />
            <polygon className="bg-lamp-ray bg-delay-2" points="222,370 238,370 296,770 232,770" fill="url(#loginCone)" />
            <ellipse
              className="bg-lamp-pool"
              cx="222"
              cy="772"
              rx="96"
              ry="17"
              fill="#fbbf24"
              opacity={isDark ? '0.28' : '0.3'}
            />
            <circle className="bg-lamp-halo" cx="222" cy="366" r="56" fill="url(#loginLampHalo)" />
            <circle className="bg-mote-rise" cx="204" cy="570" r="3.8" fill="#fef08a" />
            <circle className="bg-mote-rise bg-delay-2" cx="242" cy="625" r="3.2" fill="#fde047" />
            <path
              d="M148 770 L148 415 C148 362 178 345 222 362"
              fill="none"
              stroke={isDark ? '#64748b' : '#475569'}
              strokeWidth="12"
              strokeLinecap="round"
            />
            <rect x="132" y="754" width="32" height="24" rx="8" fill={isDark ? '#475569' : '#64748b'} />
            <rect x="194" y="354" width="54" height="16" rx="8" fill={isDark ? '#e2e8f0' : '#1e293b'} />
            <ellipse cx="221" cy="370" rx="18" ry="5" fill="#fbbf24" />
          </g>

          {/* Right Perimeter Clay Streetlamp (Strictly Right of Center Card + Volumetric Light Rays) */}
          <g filter="url(#loginClayShadow)">
            <polygon className="bg-lamp-cone bg-delay-1" points="1186,335 1244,335 1335,775 1095,775" fill="url(#loginCone)" />
            <polygon className="bg-lamp-ray bg-delay-1" points="1196,335 1218,335 1204,775 1134,775" fill="url(#loginCone)" />
            <polygon className="bg-lamp-ray bg-delay-3" points="1214,335 1236,335 1304,775 1226,775" fill="url(#loginCone)" />
            <ellipse
              className="bg-lamp-pool bg-delay-1"
              cx="1215"
              cy="777"
              rx="118"
              ry="20"
              fill="#fbbf24"
              opacity={isDark ? '0.32' : '0.32'}
            />
            <circle className="bg-lamp-halo bg-delay-1" cx="1215" cy="332" r="64" fill="url(#loginLampHalo)" />
            <circle className="bg-mote-rise bg-delay-1" cx="1192" cy="550" r="3.8" fill="#fef08a" />
            <circle className="bg-mote-rise bg-delay-3" cx="1236" cy="605" r="3.2" fill="#fde047" />
            <path
              d="M1302 775 L1302 385 C1302 326 1268 308 1215 326"
              fill="none"
              stroke={isDark ? '#94a3b8' : '#334155'}
              strokeWidth="13"
              strokeLinecap="round"
            />
            <rect x="1284" y="756" width="36" height="26" rx="9" fill={isDark ? '#475569' : '#64748b'} />
            <rect x="1182" y="318" width="64" height="18" rx="9" fill={isDark ? '#f1f5f9' : '#1e293b'} />
            <ellipse cx="1214" cy="336" rx="22" ry="6" fill="#fbbf24" />
          </g>
        </svg>
      ) : (
        /* For Landing Page: Soft Tactile Clay Horizon Glows (Hero Right Side Holds the Unframed Clay Streetlight Scene) */
        <>
          <div
            className={`absolute -top-28 right-0 h-[520px] w-[680px] rounded-full blur-3xl ${
              isDark ? 'bg-amber-400/10' : 'bg-sky-200/40'
            }`}
          />
          <div
            className={`absolute top-1/2 -left-24 h-[460px] w-[580px] rounded-full blur-3xl ${
              isDark ? 'bg-blue-500/10' : 'bg-amber-100/45'
            }`}
          />
        </>
      )}

      {/* Fine Matte Clay Surface Grain */}
      <div
        className={`absolute inset-0 ${isDark ? 'opacity-[0.035]' : 'opacity-[0.04]'}`}
        style={{
          backgroundImage:
            'radial-gradient(rgba(15, 23, 42, 0.45) 0.75px, transparent 0.75px)',
          backgroundSize: '18px 18px',
        }}
      />
    </div>
  );
}
