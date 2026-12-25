import React from 'react';

export interface JobWiseLogoProps {
  variant?: 'horizontal' | 'symbol' | 'compact';
  tone?: 'auto' | 'light' | 'dark';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SYMBOL_SIZES: Record<NonNullable<JobWiseLogoProps['size']>, number> = {
  xs: 20,
  sm: 24,
  md: 28,
  lg: 34,
  xl: 48,
};

const TEXT_CLASSES: Record<NonNullable<JobWiseLogoProps['size']>, string> = {
  xs: 'text-[13px]',
  sm: 'text-[15px]',
  md: 'text-[16px]',
  lg: 'text-[19px]',
  xl: 'text-[24px]',
};

export const ForwardPathSymbol: React.FC<{ size?: number; className?: string }> = ({
  size = 28,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`shrink-0 ${className}`}
    aria-hidden="true"
  >
    <path
      d="M5 12.5L11.5 6H20L13.5 12.5H5Z"
      fill="#FF7043"
      fillOpacity="0.72"
    />
    <path
      d="M21.5 6H27V18.5C27 23.1944 23.1944 27 18.5 27H11.5C7.91015 27 5 24.0899 5 20.5V19H10.5V20.2C10.5 21.1941 11.3059 22 12.3 22H18.2C20.0225 22 21.5 20.5225 21.5 18.7V6Z"
      fill="#FF7043"
    />
  </svg>
);

export const JobWiseLogo: React.FC<JobWiseLogoProps> = ({
  variant = 'horizontal',
  tone = 'auto',
  size = 'md',
  className = '',
}) => {
  const iconPx = SYMBOL_SIZES[size];
  const textColor =
    tone === 'light'
      ? '#F5F3EF'
      : tone === 'dark'
      ? '#101114'
      : 'var(--text-main)';

  if (variant === 'symbol') {
    return (
      <span
        className={`inline-flex items-center justify-center ${className}`}
        aria-label="JobWise"
      >
        <ForwardPathSymbol size={iconPx} />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-2.5 select-none ${className}`}
      aria-label="JobWise"
    >
      <ForwardPathSymbol size={iconPx} />
      <span
        className={`font-semibold tracking-[-0.03em] leading-none ${TEXT_CLASSES[size]} ${
          variant === 'compact' ? 'hidden sm:inline' : ''
        }`}
        style={{ color: textColor }}
      >
        JobWise
      </span>
    </span>
  );
};
