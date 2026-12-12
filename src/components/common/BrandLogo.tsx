import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

/**
 * Original geometric StudyFlow brand mark:
 * Three ascending rhythmic time-blocks representing structured study cadence.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, className = '' }) => {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-accent text-white shadow-card">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <rect x="3" y="13" width="4.5" height="8" rx="1.25" fill="currentColor" fillOpacity="0.65" />
          <rect x="9.75" y="8" width="4.5" height="13" rx="1.25" fill="currentColor" fillOpacity="0.85" />
          <rect x="16.5" y="3" width="4.5" height="18" rx="1.25" fill="currentColor" />
        </svg>
      </div>
      {!compact && (
        <div className="flex items-baseline gap-1.5">
          <span className="font-display text-[17px] font-bold tracking-tight text-ink-primary">
            StudyFlow
          </span>
        </div>
      )}
    </div>
  );
};
