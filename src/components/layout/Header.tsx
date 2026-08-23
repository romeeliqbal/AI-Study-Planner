import React from 'react';
import { Menu, Plus, Sparkles, BookOpen, Calendar, Settings as SettingsIcon, LayoutDashboard } from 'lucide-react';
import { ActiveTab } from '../../types';

interface HeaderProps {
  activeTab: ActiveTab;
  onOpenMobileMenu: () => void;
  onQuickAddTopic: () => void;
  onQuickGeneratePlan: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onOpenMobileMenu,
  onQuickAddTopic,
  onQuickGeneratePlan
}) => {
  const getTabTitle = (tab: ActiveTab) => {
    switch (tab) {
      case 'dashboard':
        return { title: 'Dashboard', desc: 'Overview of your study workload and upcoming schedule.' };
      case 'planner':
        return { title: 'Study Planner', desc: 'AI-structured daily schedule and focus sessions.' };
      case 'subjects':
        return { title: 'Subjects & Topics', desc: 'Manage your courses, topics, difficulty, and deadlines.' };
      case 'settings':
        return { title: 'Settings', desc: 'Customize study capacity, preferences, and AI options.' };
    }
  };

  const currentInfo = getTabTitle(activeTab);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 backdrop-blur-md px-4 sm:px-6">
      <div className="flex items-center space-x-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 lg:hidden focus:outline-none focus:ring-2 focus:ring-indigo-500"
          aria-label="Open sidebar navigation menu"
        >
          <Menu className="h-6 w-6" />
        </button>

        <div>
          <h1 className="text-lg font-bold text-slate-900 sm:text-xl">{currentInfo.title}</h1>
          <p className="hidden text-xs text-slate-500 sm:block">{currentInfo.desc}</p>
        </div>
      </div>

      <div className="flex items-center space-x-2 sm:space-x-3">
        <button
          type="button"
          onClick={onQuickAddTopic}
          className="inline-flex items-center space-x-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:text-sm"
        >
          <Plus className="h-4 w-4 text-slate-500" />
          <span className="hidden sm:inline">Add</span> Topic
        </button>

        <button
          type="button"
          onClick={onQuickGeneratePlan}
          className="inline-flex items-center space-x-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:text-sm"
        >
          <Sparkles className="h-4 w-4 text-indigo-200" />
          <span>Generate Plan</span>
        </button>
      </div>
    </header>
  );
};
