import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutGrid,
  CalendarDays,
  BookOpen,
  BarChart3,
  Settings as SettingsIcon,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { ActiveTab } from '../../types';
import { BrandLogo } from '../common/BrandLogo';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  pendingTopicsCount: number;
  plannedSessionsCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isMobileOpen,
  onCloseMobile,
  isCollapsed,
  onToggleCollapse,
  pendingTopicsCount,
  plannedSessionsCount,
}) => {
  const navItems = [
    {
      id: 'dashboard' as ActiveTab,
      label: 'Overview',
      icon: LayoutGrid,
      badge: null,
    },
    {
      id: 'planner' as ActiveTab,
      label: 'Study Planner',
      icon: CalendarDays,
      badge: plannedSessionsCount > 0 ? plannedSessionsCount : null,
    },
    {
      id: 'subjects' as ActiveTab,
      label: 'Subjects & Topics',
      icon: BookOpen,
      badge: pendingTopicsCount > 0 ? pendingTopicsCount : null,
    },
    {
      id: 'analytics' as ActiveTab,
      label: 'Analytics',
      icon: BarChart3,
      badge: null,
    },
    {
      id: 'settings' as ActiveTab,
      label: 'Settings',
      icon: SettingsIcon,
      badge: null,
    },
  ];

  const handleNavClick = (tab: ActiveTab) => {
    setActiveTab(tab);
    onCloseMobile();
  };

  const renderSidebarBody = (collapsed: boolean, isMobile = false) => (
    <div className="flex h-full flex-col justify-between bg-surface border-r border-line">
      <div>
        {/* Brand Header */}
        <div
          className={`flex h-16 items-center border-b border-line ${
            collapsed ? 'justify-center px-3' : 'justify-between px-5'
          }`}
        >
          <BrandLogo compact={collapsed} />

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-md p-1.5 text-ink-muted hover:bg-subtle hover:text-ink-primary lg:hidden"
              aria-label="Close navigation menu"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            !collapsed && (
              <button
                type="button"
                onClick={onToggleCollapse}
                className="hidden lg:inline-flex rounded-md p-1.5 text-ink-muted hover:bg-subtle hover:text-ink-primary transition-colors"
                title="Collapse sidebar"
                aria-label="Collapse sidebar"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            )
          )}
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1 px-3 py-4" aria-label="Main Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                title={collapsed ? item.label : undefined}
                className={`group relative flex w-full items-center ${
                  collapsed ? 'justify-center px-2 py-2.5' : 'justify-between px-3 py-2'
                } rounded-lg text-[13px] font-medium transition-colors duration-150 ${
                  isActive
                    ? 'text-ink-primary'
                    : 'text-ink-secondary hover:bg-subtle/70 hover:text-ink-primary'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId={isMobile ? 'mobile-nav-active' : 'desktop-nav-active'}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0 rounded-lg bg-accent-soft border border-accent/15"
                    aria-hidden="true"
                  />
                )}

                <div className="relative z-10 flex items-center gap-3">
                  <Icon
                    className={`h-[18px] w-[18px] flex-shrink-0 transition-colors ${
                      isActive
                        ? 'text-accent'
                        : 'text-ink-muted group-hover:text-ink-primary'
                    }`}
                  />
                  {!collapsed && <span>{item.label}</span>}
                </div>

                {!collapsed && item.badge !== null && (
                  <span
                    className={`relative z-10 rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                      isActive
                        ? 'bg-accent text-white'
                        : 'bg-subtle text-ink-secondary'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Controls */}
      <div className="border-t border-line p-3">
        {collapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="flex w-full items-center justify-center rounded-lg p-2 text-ink-muted hover:bg-subtle hover:text-ink-primary transition-colors"
            title="Expand sidebar"
            aria-label="Expand sidebar"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        ) : (
          <div className="rounded-lg bg-subtle/80 px-3.5 py-3 border border-line">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                Workspace
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-status-success">
                <span className="h-1.5 w-1.5 rounded-full bg-status-success" />
                Local Sync
              </span>
            </div>
            <p className="mt-1 text-[11px] text-ink-muted leading-relaxed">
              Schedules & subjects persist automatically in your browser.
            </p>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:flex-col transition-[width] duration-200 no-print ${
          isCollapsed ? 'lg:w-[68px]' : 'lg:w-60'
        }`}
      >
        {renderSidebarBody(isCollapsed, false)}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMobileOpen && (
          <div className="relative z-50 lg:hidden no-print" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="fixed inset-0 bg-[#141A24]/40 backdrop-blur-[2px]"
              onClick={onCloseMobile}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-y-0 left-0 flex w-64 max-w-full"
            >
              <div className="w-full">{renderSidebarBody(false, true)}</div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
