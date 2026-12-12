import React from 'react';
import { Calendar, CheckCircle2, Clock, Plus, ArrowRight } from 'lucide-react';
import { MetricsOverview } from './MetricsOverview';
import { TodaySchedule } from './TodaySchedule';
import { AIInsightsCard } from './AIInsightsCard';
import { Subject, Topic, UserSettings, StudyPlan, AIAnalysisReport } from '../../types';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';

interface DashboardViewProps {
  subjects: Subject[];
  topics: Topic[];
  settings: UserSettings;
  plan: StudyPlan | null;
  analysisReport: AIAnalysisReport | null;
  onToggleSessionComplete: (sessionId: string) => void;
  onGoToPlanner: () => void;
  onGoToSubjects: () => void;
  onAddTopic: () => void;
  onGeneratePlan: () => void;
  onRefreshAnalysis: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  subjects,
  topics,
  settings,
  plan,
  analysisReport,
  onToggleSessionComplete,
  onGoToPlanner,
  onGoToSubjects,
  onAddTopic,
  onGeneratePlan,
  onRefreshAnalysis,
}) => {
  const now = new Date();
  const hour = now.getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const formattedDate = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const todayStr = now.toISOString().split('T')[0];
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  // Upcoming deadlines (incomplete topics sorted by deadline)
  const upcomingDeadlines = [...topics]
    .filter((t) => !t.completed)
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .slice(0, 4);

  // Recently completed sessions or topics
  const completedSessions = plan
    ? plan.sessions.filter((s) => s.completed).slice(0, 4)
    : [];
  const completedTopics = topics.filter((t) => t.completed).slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Greeting & Quick Actions Strip */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-ink-secondary">{formattedDate}</p>
          <h2 className="mt-0.5 font-display text-xl font-bold tracking-tight text-ink-primary sm:text-2xl">
            {greeting}, ready to focus
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={onAddTopic}>
            <Plus className="h-3.5 w-3.5" />
            <span>New Topic</span>
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={onGoToPlanner}>
            <Calendar className="h-3.5 w-3.5" />
            <span>View Calendar</span>
          </Button>
        </div>
      </div>

      {/* Top KPI Strip */}
      <MetricsOverview subjects={subjects} topics={topics} settings={settings} />

      {/* Main Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Primary Column: Today's Schedule + Upcoming Deadlines + Recent Progress */}
        <div className="lg:col-span-7 space-y-6">
          <TodaySchedule
            plan={plan}
            subjects={subjects}
            onToggleSessionComplete={onToggleSessionComplete}
            onGoToPlanner={onGoToPlanner}
            onGeneratePlan={onGeneratePlan}
          />

          {/* Upcoming Deadlines */}
          <div className="rounded-xl border border-line bg-surface shadow-card overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h2 className="font-display text-sm font-semibold text-ink-primary">
                  Upcoming Deadlines
                </h2>
                <p className="text-[11px] text-ink-secondary">
                  Next pending topics ordered by target date
                </p>
              </div>
              <Button type="button" variant="ghost" size="sm" onClick={onGoToSubjects}>
                <span>All Topics</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>

            {upcomingDeadlines.length === 0 ? (
              <div className="px-5 py-8 text-center text-xs text-ink-secondary">
                All topics are completed. Add a new topic to keep planning.
              </div>
            ) : (
              <div className="divide-y divide-line">
                {upcomingDeadlines.map((topic) => {
                  const subject = subjectMap.get(topic.subjectId);
                  const isOverdue = topic.deadline < todayStr;
                  const diffDays = Math.ceil(
                    (new Date(topic.deadline).getTime() - new Date(todayStr).getTime()) /
                      (1000 * 3600 * 24)
                  );
                  const isUrgent = !isOverdue && diffDays <= 3;

                  return (
                    <div
                      key={topic.id}
                      className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-subtle/30 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2 w-2 rounded-full flex-shrink-0"
                            style={{ backgroundColor: subject?.color || '#526B85' }}
                          />
                          <span className="text-[13px] font-medium text-ink-primary truncate">
                            {topic.title}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center gap-2 text-xs text-ink-secondary pl-4">
                          <span>{subject?.name || 'General'}</span>
                          <span>·</span>
                          <span className="tabular-nums">{topic.estimatedHours}h est.</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Badge type="priority" value={topic.priority} />
                        <span
                          className={`text-xs font-medium tabular-nums ${
                            isOverdue
                              ? 'text-status-danger'
                              : isUrgent
                              ? 'text-status-warning'
                              : 'text-ink-secondary'
                          }`}
                        >
                          {isOverdue
                            ? 'Overdue'
                            : diffDays === 0
                            ? 'Today'
                            : diffDays === 1
                            ? 'Tomorrow'
                            : `${diffDays}d`}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recently Completed */}
          {(completedSessions.length > 0 || completedTopics.length > 0) && (
            <div className="rounded-xl border border-line bg-surface shadow-card overflow-hidden">
              <div className="border-b border-line px-5 py-3.5 flex items-center justify-between">
                <h2 className="font-display text-sm font-semibold text-ink-primary">
                  Recently Completed
                </h2>
                <CheckCircle2 className="h-4 w-4 text-status-success" />
              </div>
              <div className="divide-y divide-line">
                {completedSessions.length > 0
                  ? completedSessions.map((sess) => (
                      <div
                        key={sess.id}
                        className="flex items-center justify-between px-5 py-2.5 text-xs"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <CheckCircle2 className="h-3.5 w-3.5 text-status-success flex-shrink-0" />
                          <span className="font-medium text-ink-primary truncate">
                            {sess.topicTitle}
                          </span>
                          <span className="text-ink-muted truncate">· {sess.subjectName}</span>
                        </div>
                        <span className="text-ink-secondary tabular-nums flex items-center gap-1 flex-shrink-0">
                          <Clock className="h-3 w-3" />
                          {sess.durationMinutes}m
                        </span>
                      </div>
                    ))
                  : completedTopics.map((top) => {
                      const sub = subjectMap.get(top.subjectId);
                      return (
                        <div
                          key={top.id}
                          className="flex items-center justify-between px-5 py-2.5 text-xs"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <CheckCircle2 className="h-3.5 w-3.5 text-status-success flex-shrink-0" />
                            <span className="font-medium text-ink-primary truncate">
                              {top.title}
                            </span>
                            {sub && (
                              <span className="text-ink-muted truncate">· {sub.name}</span>
                            )}
                          </div>
                          <span className="text-ink-secondary tabular-nums flex-shrink-0">
                            {top.estimatedHours}h
                          </span>
                        </div>
                      );
                    })}
              </div>
            </div>
          )}
        </div>

        {/* Secondary Column: Workload & Strategy */}
        <div className="lg:col-span-5">
          <AIInsightsCard
            report={analysisReport}
            onRefreshAnalysis={onRefreshAnalysis}
            onGeneratePlan={onGeneratePlan}
          />
        </div>
      </div>
    </div>
  );
};
