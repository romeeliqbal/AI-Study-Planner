import React from 'react';
import { Difficulty, Priority, FocusType } from '../../types';

interface BadgeProps {
  type?: 'difficulty' | 'priority' | 'focus' | 'custom';
  value?: Difficulty | Priority | FocusType | string;
  label?: string;
  color?: string;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  type = 'custom',
  value,
  label,
  color,
  className = '',
}) => {
  let bgStyle = 'bg-subtle text-ink-secondary border-line';
  let displayLabel = label || value || '';

  if (type === 'difficulty') {
    switch (value) {
      case 'easy':
        bgStyle = 'bg-status-success-bg text-status-success border-transparent';
        displayLabel = 'Easy';
        break;
      case 'medium':
        bgStyle = 'bg-status-warning-bg text-status-warning border-transparent';
        displayLabel = 'Medium';
        break;
      case 'hard':
        bgStyle = 'bg-status-danger-bg text-status-danger border-transparent';
        displayLabel = 'Hard';
        break;
    }
  } else if (type === 'priority') {
    switch (value) {
      case 'low':
        bgStyle = 'bg-subtle text-ink-secondary border-line';
        displayLabel = 'Low';
        break;
      case 'medium':
        bgStyle = 'bg-accent-soft text-accent border-transparent';
        displayLabel = 'Medium';
        break;
      case 'high':
        bgStyle = 'bg-status-danger-bg text-status-danger border-transparent';
        displayLabel = 'High';
        break;
    }
  } else if (type === 'focus') {
    switch (value) {
      case 'concept':
        bgStyle = 'bg-accent-soft text-accent border-transparent';
        displayLabel = 'Concept';
        break;
      case 'practice':
        bgStyle = 'bg-status-warning-bg text-status-warning border-transparent';
        displayLabel = 'Practice';
        break;
      case 'review':
        bgStyle = 'bg-status-success-bg text-status-success border-transparent';
        displayLabel = 'Review';
        break;
    }
  } else if (color) {
    return (
      <span
        className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border ${className}`}
        style={{
          backgroundColor: `${color}14`,
          color: color,
          borderColor: `${color}28`,
        }}
      >
        {displayLabel}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border ${bgStyle} ${className}`}
    >
      {displayLabel}
    </span>
  );
};
