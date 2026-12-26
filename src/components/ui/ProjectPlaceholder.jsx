import React, { memo, useId, useMemo } from 'react';

/**
 * Professional generated cover for projects that have no image yet.
 * Pure CSS/SVG — no stock photo, no external asset to load.
 * Matches the site theme via CSS variables, so it adapts to
 * light/dark and to AdminOS appearance settings automatically.
 */
const getInitials = (title) => {
  const words = String(title || 'Project')
    .replace(/[^a-zA-Z0-9\s-]/g, ' ')
    .split(/[\s-]+/)
    .filter(Boolean);
  if (words.length === 0) return 'PR';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
};

const ProjectPlaceholder = ({ title, technologies = [], className = '' }) => {
  const initials = useMemo(() => getInitials(title), [title]);
  const gridId = `project-cover-grid-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const techLine = technologies.slice(0, 3).join(' · ');

  return (
    <div
      role="img"
      aria-label={title ? `${title} — project cover` : 'Project cover'}
      className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden ${className}`}
      style={{
        background:
          'radial-gradient(120% 140% at 20% 0%, color-mix(in srgb, var(--theme-accent) 32%, transparent) 0%, transparent 55%), ' +
          'linear-gradient(135deg, var(--theme-surface-soft, rgba(25,30,45,0.6)) 0%, var(--theme-bg) 100%)',
      }}
    >
      {/* subtle grid, terminal-cover feel */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.14]" aria-hidden="true">
        <defs>
          <pattern id={gridId} width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M28 0H0v28" fill="none" stroke="var(--theme-accent)" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${gridId})`} />
      </svg>

      <div
        className="relative flex h-16 w-16 items-center justify-center rounded-2xl border text-xl font-black tracking-widest"
        style={{
          borderColor: 'color-mix(in srgb, var(--theme-accent) 55%, transparent)',
          color: 'var(--theme-accent)',
          background: 'color-mix(in srgb, var(--theme-accent) 12%, transparent)',
          boxShadow: '0 10px 30px -12px color-mix(in srgb, var(--theme-accent) 65%, transparent)',
        }}
      >
        {initials}
      </div>

      <div className="relative mt-3 max-w-[85%] truncate text-center font-mono text-[11px] uppercase tracking-[0.25em] text-[var(--theme-text-secondary)]">
        {title || 'Project'}
      </div>
      {techLine ? (
        <div className="relative mt-1 max-w-[85%] truncate text-center font-mono text-[10px] tracking-wider text-[var(--theme-accent)] opacity-80">
          {techLine}
        </div>
      ) : null}
    </div>
  );
};

export default memo(ProjectPlaceholder);
