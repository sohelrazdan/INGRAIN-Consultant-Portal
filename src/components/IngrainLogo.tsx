import React from 'react';

interface LogoProps {
  className?: string;
  height?: number | string;
  width?: number | string;
}

export const IngrainLogo: React.FC<LogoProps> = ({
  className = 'h-7 w-auto',
  height = 30,
}) => {
  return (
    <svg
      viewBox="0 0 540 140"
      height={height}
      className={`inline-block shrink-0 ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="INGRAIN"
    >
      {/* 
        Official INGRAIN Logo Vector Representation
        Letters: i - n - g - r - a - i - n
        Color: Charcoal #34383B
        Orange Dot: #FF7900 positioned between 'g' and 'r'
      */}

      {/* First 'i' */}
      {/* Dot on first 'i' */}
      <circle cx="40" cy="45" r="11" fill="#34383B" />
      {/* Stem of first 'i' */}
      <rect x="29" y="68" width="22" height="46" rx="11" fill="#34383B" />

      {/* 'n' */}
      <path
        d="M84 68 C84 68 84 80 84 114
           M84 68 H106 C124 68 136 78 136 94 V114"
        stroke="#34383B"
        strokeWidth="22"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* 'g' */}
      <path
        d="M174 91 C174 78 185 68 200 68 C215 68 226 78 226 91 C226 104 215 114 200 114 C185 114 174 104 174 91 Z
           M226 68 V110 C226 126 214 136 195 136 H175"
        stroke="#34383B"
        strokeWidth="21"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Orange dot between 'g' and 'r' */}
      <circle cx="254" cy="107" r="11" fill="#FF7900" />

      {/* 'r' */}
      <path
        d="M285 114 V68
           M285 78 C285 78 296 68 314 68"
        stroke="#34383B"
        strokeWidth="22"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* 'a' */}
      <path
        d="M344 91 C344 78 355 68 370 68 C385 68 396 78 396 91 C396 104 385 114 370 114 C355 114 344 104 344 91 Z
           M396 68 V114"
        stroke="#34383B"
        strokeWidth="21"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Second 'i' */}
      {/* Dot on second 'i' */}
      <circle cx="432" cy="45" r="11" fill="#34383B" />
      {/* Stem of second 'i' */}
      <rect x="421" y="68" width="22" height="46" rx="11" fill="#34383B" />

      {/* Second 'n' */}
      <path
        d="M466 68 C466 68 466 80 466 114
           M466 68 H488 C506 68 518 78 518 94 V114"
        stroke="#34383B"
        strokeWidth="22"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
};
