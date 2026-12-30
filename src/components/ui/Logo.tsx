import React from 'react';

interface LogoProps {
  tone?: 'light' | 'dark';
  markSize?: number;
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  className?: string;
}

const WORDMARK_SIZE_CLASSES: Record<NonNullable<LogoProps['size']>, string> = {
  sm: 'text-[15px] sm:text-[16px] tracking-[0.07em]',
  md: 'text-[17px] sm:text-[19px] tracking-[0.08em]',
  lg: 'text-[20px] sm:text-[23px] tracking-[0.08em]',
};

export const Logo: React.FC<LogoProps> = ({
  tone = 'light',
  markSize = 24,
  size = 'md',
  showWordmark = true,
  className = '',
}) => {
  const strokeColor = tone === 'dark' ? '#F6F1E8' : '#202b2a';
  const textColor = tone === 'dark' ? 'text-[#F6F1E8]' : 'text-[#202b2a]';

  return (
    <span
      className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}
    >
      <svg
        width={markSize}
        height={markSize}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M4 22H10.5C15.5 22 16.5 10 22 10H28"
          stroke={strokeColor}
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeDasharray="3.2 2.4"
        />
        <circle cx="5.5" cy="22" r="2" fill={strokeColor} />
        <circle cx="26.5" cy="10" r="2.2" stroke={strokeColor} strokeWidth="1.8" />
      </svg>

      {showWordmark && (
        <span
          className={`font-wordmark font-bold uppercase leading-none whitespace-nowrap ${WORDMARK_SIZE_CLASSES[size]} ${textColor}`}
        >
          FINER DETOURS
        </span>
      )}
    </span>
  );
};
