import React from 'react';
import { BookOpen, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Subject, Topic, UserSettings } from '../../types';

interface MetricsOverviewProps {
  subjects: Subject[];
  topics: Topic[];
  settings: UserSettings;
}

export const MetricsOverview: React.FC<MetricsOverviewProps> = ({
  subjects,
  topics,
  settings,
}) => {
  const totalTopics = topics.length;
  const completedTopics = topics.filter((t) => t.completed).length;
  const pendingTopics = totalTopics - completedTopics;
  const completionPercentage =
    totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  const todayStr = new Date().toISOString().split('T')[0];
  const urgentCount = topics.filter((t) => {
    if (t.completed) return false;
    const diffDays = Math.ceil(
      (new Date(t.deadline).getTime() - new Date(todayStr).getTime()) / (1000 * 3600 * 24)
    );
    return diffDays <= 3;
  }).length;

  const totalPendingHours = topics
    .filter((t) => !t.completed)
    .reduce((sum, t) => sum + t.estimatedHours, 0);

  const weeklyCapacity = settings.dailyStudyHours * 7;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div className="rounded-xl border border-line bg-surface p-5 shadow-card">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
            Pending Topics
          </span>
          <BookOpen className="h-4 w-4 text-accent" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-display text-2xl font-bold text-ink-primary tabular-nums">
            {pendingTopics}
          </span>
          <span className="text-xs text-ink-secondary tabular-nums">
            of {totalTopics} total
          </span>
        </div>
        <p className="mt-1.5 text-xs text-ink-muted">
          Across {subjects.length} active {subjects.length === 1 ? 'subject' : 'subjects'}
        </p>
      </div>

      <div className="rounded-xl border border-line bg-surface p-5 shadow-card">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
            Remaining Workload
          </span>
          <Clock className="h-4 w-4 text-accent" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-display text-2xl font-bold text-ink-primary tabular-nums">
            {totalPendingHours}h
          </span>
          <span className="text-xs text-ink-secondary tabular-nums">
            / {weeklyCapacity}h weekly cap
          </span>
        </div>
        <p className="mt-1.5 text-xs text-ink-muted tabular-nums">
          {settings.dailyStudyHours}h daily target capacity
        </p>
      </div>

      <div className="rounded-xl border border-line bg-surface p-5 shadow-card">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
            Urgent Deadlines
          </span>
          <AlertCircle
            className={`h-4 w-4 ${
              urgentCount > 0 ? 'text-status-warning' : 'text-status-success'
            }`}
          />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-display text-2xl font-bold text-ink-primary tabular-nums">
            {urgentCount}
          </span>
          <span className="text-xs text-ink-secondary">due within 3 days</span>
        </div>
        <p className="mt-1.5 text-xs text-ink-muted">
          {urgentCount > 0 ? 'Prioritize in upcoming sessions' : 'All deadlines on track'}
        </p>
      </div>

      <div className="rounded-xl border border-line bg-surface p-5 shadow-card">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
            Completion Rate
          </span>
          <CheckCircle2 className="h-4 w-4 text-status-success" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-display text-2xl font-bold text-ink-primary tabular-nums">
            {completionPercentage}%
          </span>
          <span className="text-xs text-ink-secondary tabular-nums">
            {completedTopics} completed
          </span>
        </div>
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-subtle">
          <div
            className="h-full rounded-full bg-accent transition-all duration-300"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>
      </div>
    </div>
  );
};
