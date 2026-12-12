import React from 'react';
import { Menu, Plus, CalendarPlus, Sun, Moon } from 'lucide-react';
import { ActiveTab } from '../../types';
import { Button } from '../common/Button';

interface HeaderProps {
  activeTab: ActiveTab;
  onOpenMobileMenu: () => void;
  onQuickAddTopic: () => void;
  onQuickGeneratePlan: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onOpenMobileMenu,
  onQuickAddTopic,
  onQuickGeneratePlan,
  theme,
  onToggleTheme,
}) => {
  const getTabInfo = (tab: ActiveTab) => {
    switch (tab) {
      case 'dashboard':
        return {
          title: 'Overview',
          desc: 'Daily schedule, workload capacity, and upcoming deadlines.',
        };
      case 'planner':
        return {
          title: 'Study Planner',
          desc: 'Structured academic calendar, study blocks, and plan management.',
        };
      case 'subjects':
        return {
          title: 'Subjects & Topics',
          desc: 'Organize courses, priority levels, estimated hours, and deadlines.',
        };
      case 'analytics':
        return {
          title: 'Analytics',
          desc: 'Real-time workload distribution, completion rates, and planned hours.',
        };
      case 'settings':
        return {
          title: 'Settings',
          desc: 'Configure daily capacity, session cadence, AI engine, and backups.',
        };
    }
  };

  const currentInfo = getTabInfo(activeTab);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-surface/90 backdrop-blur-md px-4 sm:px-6 no-print">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-md p-2 text-ink-secondary hover:bg-subtle hover:text-ink-primary lg:hidden"
          aria-label="Open sidebar navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h1 className="font-display text-base font-bold tracking-tight text-ink-primary sm:text-lg truncate">
            {currentInfo.title}
          </h1>
          <p className="hidden text-xs text-ink-secondary sm:block truncate">
            {currentInfo.desc}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line bg-surface text-ink-secondary hover:bg-subtle hover:text-ink-primary transition-colors"
          title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
        >
          {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={onQuickAddTopic}
          className="h-8"
        >
          <Plus className="h-3.5 w-3.5 text-ink-secondary" />
          <span className="hidden sm:inline">Add Topic</span>
          <span className="sm:hidden">Topic</span>
        </Button>

        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={onQuickGeneratePlan}
          className="h-8"
        >
          <CalendarPlus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Generate Plan</span>
          <span className="sm:hidden">Plan</span>
        </Button>
      </div>
    </header>
  );
};
