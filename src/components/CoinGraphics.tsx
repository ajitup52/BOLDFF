import React, { useState } from 'react';

export function GoldCoinIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="16" cy="16" r="15" fill="url(#coinOuter)" stroke="#B45309" strokeWidth="1.5" />
      <circle cx="16" cy="16" r="11.2" fill="url(#coinInner)" stroke="#FEF08A" strokeWidth="1.2" />
      <path
        d="M16 9.5V22.5M19.2 12.6C18.5 11.7 17.3 11.2 16 11.2C14.1 11.2 12.8 12.2 12.8 13.6C12.8 15 14 15.6 16 16.1C18.1 16.6 19.4 17.2 19.4 18.8C19.4 20.3 18 21.3 15.9 21.3C14.3 21.3 13 20.7 12.3 19.7"
        stroke="#92400E"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient id="coinOuter" x1="3" y1="3" x2="29" y2="29" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FDE047" />
          <stop offset="0.55" stopColor="#F59E0B" />
          <stop offset="1" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id="coinInner" x1="6" y1="6" x2="26" y2="26" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FEF08A" />
          <stop offset="0.5" stopColor="#FBBF24" />
          <stop offset="1" stopColor="#EA580C" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function GoldenEagleBadge({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="30" fill="url(#eagleBg)" stroke="#FDE047" strokeWidth="2.5" />
      <circle cx="32" cy="32" r="24.5" stroke="#FEF9C3" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="3 3" />
      {/* Stylized Golden Eagle Wings */}
      <path
        d="M32 39L12 24C14.5 22.5 18 23.2 21.5 25.5L15 19.5C18.5 18.2 22.5 19.5 26 22.8L22 17.5C25.5 17 28.5 19 30.8 22.5L32 24.5L33.2 22.5C35.5 19 38.5 17 42 17.5L38 22.8C41.5 19.5 45.5 18.2 49 19.5L42.5 25.5C46 23.2 49.5 22.5 52 24L32 39Z"
        fill="url(#eagleGold)"
        stroke="#78350F"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Eagle Head & Crest */}
      <path
        d="M28.5 23C28.5 18.8 31 16 34.2 16C36.6 16 38.3 17.4 39.2 19.5C37.5 19.2 36.2 19.6 35.5 20.5C36.6 20.8 37.5 21.8 37.5 23.2C36 22.4 34.5 22.4 33.4 23.4L32 28L28.5 23Z"
        fill="#FEF08A"
        stroke="#78350F"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      {/* Gold Shield & Coin Emblem */}
      <path
        d="M25.5 34H38.5L36.5 45.5L32 49L27.5 45.5L25.5 34Z"
        fill="url(#eagleShield)"
        stroke="#78350F"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="40.5" r="3.4" fill="#FEF08A" stroke="#92400E" strokeWidth="1.2" />
      <defs>
        <linearGradient id="eagleBg" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3B0764" />
          <stop offset="0.55" stopColor="#581C87" />
          <stop offset="1" stopColor="#1E1B4B" />
        </linearGradient>
        <linearGradient id="eagleGold" x1="12" y1="17" x2="52" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FEF08A" />
          <stop offset="0.5" stopColor="#FBBF24" />
          <stop offset="1" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id="eagleShield" x1="25" y1="34" x2="39" y2="49" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FDE047" />
          <stop offset="1" stopColor="#EA580C" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function GoldCoinsClusterGraphic({ className = 'w-24 h-20' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 112 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Subtle glow halo */}
      <ellipse cx="62" cy="46" rx="42" ry="32" fill="#FEF08A" fillOpacity="0.22" />
      {/* Back coin stack */}
      <ellipse cx="36" cy="66" rx="18" ry="6.5" fill="#B45309" />
      <rect x="18" y="59" width="36" height="7" fill="#D97706" />
      <ellipse cx="36" cy="59" rx="18" ry="6.5" fill="#FBBF24" stroke="#B45309" strokeWidth="1.2" />
      <rect x="18" y="51" width="36" height="8" fill="#D97706" />
      <ellipse cx="36" cy="51" rx="18" ry="6.5" fill="#FDE047" stroke="#B45309" strokeWidth="1.2" />
      <rect x="18" y="43" width="36" height="8" fill="#EA580C" />
      <ellipse cx="36" cy="43" rx="18" ry="6.5" fill="#FEF08A" stroke="#B45309" strokeWidth="1.2" />

      {/* Center large upright gold coin with eagle star */}
      <circle cx="67" cy="44" r="24" fill="url(#clusterGoldOuter)" stroke="#92400E" strokeWidth="2" />
      <circle cx="67" cy="44" r="18.2" fill="url(#clusterGoldInner)" stroke="#FEF9C3" strokeWidth="1.6" />
      {/* Mini winged crest inside coin */}
      <path
        d="M67 34.5L70.2 40.5L76.8 41.2L71.8 45.6L73.2 52L67 48.6L60.8 52L62.2 45.6L57.2 41.2L63.8 40.5L67 34.5Z"
        fill="#FEF9C3"
        stroke="#92400E"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />

      {/* Front floating coin */}
      <circle cx="91" cy="63" r="13.5" fill="url(#clusterGoldOuter)" stroke="#92400E" strokeWidth="1.6" />
      <circle cx="91" cy="63" r="9.8" fill="url(#clusterGoldInner)" stroke="#FEF9C3" strokeWidth="1.1" />
      <text
        x="91"
        y="67.5"
        textAnchor="middle"
        fill="#92400E"
        fontSize="12"
        fontWeight="800"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        $
      </text>

      {/* Crisp geometric sparkles */}
      <path d="M22 22L24 16L26 22L32 24L26 26L24 32L22 26L16 24L22 22Z" fill="#FEF9C3" />
      <path d="M94 20L95.5 15.5L97 20L101.5 21.5L97 23L95.5 27.5L94 23L89.5 21.5L94 20Z" fill="#FEF08A" />

      <defs>
        <linearGradient id="clusterGoldOuter" x1="43" y1="20" x2="91" y2="68" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FEF08A" />
          <stop offset="0.5" stopColor="#F59E0B" />
          <stop offset="1" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id="clusterGoldInner" x1="49" y1="26" x2="85" y2="62" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FEF9C3" />
          <stop offset="0.55" stopColor="#FBBF24" />
          <stop offset="1" stopColor="#D97706" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function PodiumNavIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* 2nd place left step */}
      <rect x="2.5" y="12" width="5.5" height="9" rx="1.4" stroke="currentColor" strokeWidth="1.9" />
      {/* 1st place center highest step */}
      <rect x="9.25" y="6.5" width="5.5" height="14.5" rx="1.4" stroke="currentColor" strokeWidth="1.9" />
      {/* 3rd place right step */}
      <rect x="16" y="15" width="5.5" height="6" rx="1.4" stroke="currentColor" strokeWidth="1.9" />
      {/* Mini crown accent over #1 */}
      <path d="M10.5 4.2L12 2.5L13.5 4.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function GoogleLogoSvg({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

interface UserAvatarProps {
  src?: string | null;
  name: string;
  sizeClass?: string;
  ringClass?: string;
}

export function UserAvatar({
  src,
  name,
  sizeClass = 'w-10 h-10',
  ringClass = 'ring-2 ring-white shadow-sm',
}: UserAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const initials = (name || 'CC')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  if (src && !imgFailed) {
    return (
      <img
        src={src}
        alt={`${name} profile`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${sizeClass} rounded-full object-cover shrink-0 bg-purple-100 ${ringClass}`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-full shrink-0 bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-600 text-white font-bold flex items-center justify-center text-xs select-none ${ringClass}`}
      aria-label={`${name} avatar`}
    >
      {initials || 'CC'}
    </div>
  );
}
