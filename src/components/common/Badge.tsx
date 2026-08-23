import React from 'react';
import { Difficulty, Priority, FocusType } from '../../types';

interface BadgeProps {
  type?: 'difficulty' | 'priority' | 'focus' | 'custom';
  value?: Difficulty | Priority | FocusType | string;
  label?: string;
  color?: string;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ type = 'custom', value, label, color, className = '' }) => {
  let bgStyle = 'bg-slate-100 text-slate-700 border-slate-200';
  let displayLabel = label || value || '';

  if (type === 'difficulty') {
    switch (value) {
      case 'easy':
        bgStyle = 'bg-emerald-50 text-emerald-700 border-emerald-200';
        displayLabel = 'Easy';
        break;
      case 'medium':
        bgStyle = 'bg-amber-50 text-amber-700 border-amber-200';
        displayLabel = 'Medium';
        break;
      case 'hard':
        bgStyle = 'bg-rose-50 text-rose-700 border-rose-200';
        displayLabel = 'Hard';
        break;
    }
  } else if (type === 'priority') {
    switch (value) {
      case 'low':
        bgStyle = 'bg-slate-100 text-slate-600 border-slate-200';
        displayLabel = 'Low Priority';
        break;
      case 'medium':
        bgStyle = 'bg-sky-50 text-sky-700 border-sky-200';
        displayLabel = 'Medium Priority';
        break;
      case 'high':
        bgStyle = 'bg-rose-50 text-rose-700 border-rose-200 font-medium';
        displayLabel = 'High Priority';
        break;
    }
  } else if (type === 'focus') {
    switch (value) {
      case 'concept':
        bgStyle = 'bg-indigo-50 text-indigo-700 border-indigo-200';
        displayLabel = 'Concept';
        break;
      case 'practice':
        bgStyle = 'bg-purple-50 text-purple-700 border-purple-200';
        displayLabel = 'Practice';
        break;
      case 'review':
        bgStyle = 'bg-teal-50 text-teal-700 border-teal-200';
        displayLabel = 'Review';
        break;
    }
  } else if (color) {
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${className}`}
        style={{ backgroundColor: `${color}15`, color: color, borderColor: `${color}30` }}
      >
        {displayLabel}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${bgStyle} ${className}`}
    >
      {displayLabel}
    </span>
  );
};
