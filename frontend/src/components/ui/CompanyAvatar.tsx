import React from 'react';

const PALETTE = [
  { bg: 'rgba(255, 112, 67, 0.14)', text: '#FF7043', border: 'rgba(255, 112, 67, 0.3)' },
  { bg: 'rgba(56, 189, 248, 0.13)', text: '#38BDF8', border: 'rgba(56, 189, 248, 0.28)' },
  { bg: 'rgba(34, 197, 94, 0.13)', text: '#22C55E', border: 'rgba(34, 197, 94, 0.28)' },
  { bg: 'rgba(245, 158, 11, 0.13)', text: '#F59E0B', border: 'rgba(245, 158, 11, 0.28)' },
  { bg: 'rgba(161, 161, 170, 0.14)', text: '#D4D4D8', border: 'rgba(161, 161, 170, 0.28)' },
];

export const CompanyAvatar: React.FC<{ company: string; size?: 'sm' | 'md' | 'lg' }> = ({
  company,
  size = 'md',
}) => {
  const clean = (company || 'JW').trim();
  const initials = clean
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('') || 'JW';

  const hash = clean.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const style = PALETTE[hash % PALETTE.length];

  const dims =
    size === 'sm'
      ? 'h-8 w-8 text-xs rounded-md'
      : size === 'lg'
      ? 'h-12 w-12 text-base rounded-lg'
      : 'h-10 w-10 text-sm rounded-lg';

  return (
    <div
      className={`flex shrink-0 items-center justify-center font-semibold tracking-tight ${dims}`}
      style={{
        backgroundColor: style.bg,
        color: style.text,
        border: `1px solid ${style.border}`,
      }}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
};
