import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
} from 'recharts';
import { Clock, CheckCircle2, Layers, TrendingUp, CalendarPlus } from 'lucide-react';
import { Subject, Topic, StudyPlan, AIAnalysisReport } from '../../types';
import { Button } from '../common/Button';

interface AnalyticsViewProps {
  subjects: Subject[];
  topics: Topic[];
  plan: StudyPlan | null;
  analysisReport: AIAnalysisReport | null;
  onGeneratePlan: () => void;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  subjects,
  topics,
  plan,
  analysisReport,
  onGeneratePlan,
}) => {
  // 1. Subject Hours Breakdown (Pending vs Completed) - 100% real topic data
  const subjectChartData = subjects.map((sub) => {
    const subTopics = topics.filter((t) => t.subjectId === sub.id);
    const pendingHours = subTopics
      .filter((t) => !t.completed)
      .reduce((acc, t) => acc + t.estimatedHours, 0);
    const completedHours = subTopics
      .filter((t) => t.completed)
      .reduce((acc, t) => acc + t.estimatedHours, 0);

    return {
      name: sub.name.length > 16 ? `${sub.name.slice(0, 15)}…` : sub.name,
      fullName: sub.name,
      pendingHours: Number(pendingHours.toFixed(1)),
      completedHours: Number(completedHours.toFixed(1)),
      color: sub.color,
    };
  });

  // 2. Planned vs Completed Study Hours by Date - 100% real plan data
  const dailyPlanData = React.useMemo(() => {
    if (!plan || plan.sessions.length === 0) return [];
    const byDate: Record<string, { date: string; planned: number; completed: number }> = {};

    plan.sessions.forEach((s) => {
      if (!byDate[s.date]) {
        byDate[s.date] = { date: s.date, planned: 0, completed: 0 };
      }
      const hours = s.durationMinutes / 60;
      byDate[s.date].planned += hours;
      if (s.completed) {
        byDate[s.date].completed += hours;
      }
    });

    return Object.values(byDate)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((entry) => ({
        label: new Date(entry.date + 'T00:00:00').toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        }),
        plannedHours: Number(entry.planned.toFixed(2)),
        completedHours: Number(entry.completed.toFixed(2)),
      }));
  }, [plan]);

  // 3. Difficulty Breakdown - 100% real topic data
  const difficultyData = (['easy', 'medium', 'hard'] as const).map((level) => {
    const matching = topics.filter((t) => t.difficulty === level);
    return {
      difficulty: level.charAt(0).toUpperCase() + level.slice(1),
      pending: matching.filter((t) => !t.completed).length,
      completed: matching.filter((t) => t.completed).length,
    };
  });

  // Real KPI summary
  const totalEstimatedHours = topics.reduce((acc, t) => acc + t.estimatedHours, 0);
  const completedEstimatedHours = topics
    .filter((t) => t.completed)
    .reduce((acc, t) => acc + t.estimatedHours, 0);

  const totalSessions = plan?.sessions.length || 0;
  const completedSessions = plan?.sessions.filter((s) => s.completed).length || 0;
  const avgSessionMins =
    totalSessions > 0
      ? Math.round(
          plan!.sessions.reduce((acc, s) => acc + s.durationMinutes, 0) / totalSessions
        )
      : 0;

  const capacityRatio =
    analysisReport && analysisReport.availableCapacityHours > 0
      ? Math.round(
          (analysisReport.overallWorkloadHours / analysisReport.availableCapacityHours) * 100
        )
      : 0;

  return (
    <div className="space-y-6">
      {/* Real-Data KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-line bg-surface p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
              Total Syllabus Hours
            </span>
            <Clock className="h-4 w-4 text-accent" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-ink-primary tabular-nums">
              {totalEstimatedHours}h
            </span>
            <span className="text-xs text-ink-secondary tabular-nums">
              {completedEstimatedHours}h completed
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
              Scheduled Sessions
            </span>
            <CheckCircle2 className="h-4 w-4 text-status-success" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-ink-primary tabular-nums">
              {completedSessions} / {totalSessions}
            </span>
            <span className="text-xs text-ink-secondary">
              {totalSessions > 0
                ? `${Math.round((completedSessions / totalSessions) * 100)}% done`
                : 'No active plan'}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
              Avg. Session Block
            </span>
            <Layers className="h-4 w-4 text-accent" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-ink-primary tabular-nums">
              {avgSessionMins > 0 ? `${avgSessionMins}m` : '—'}
            </span>
            <span className="text-xs text-ink-secondary">per scheduled session</span>
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
              7-Day Capacity Load
            </span>
            <TrendingUp className="h-4 w-4 text-accent" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-ink-primary tabular-nums">
              {capacityRatio}%
            </span>
            <span className="text-xs text-ink-secondary tabular-nums">
              {analysisReport?.overallWorkloadHours ?? 0}h /{' '}
              {analysisReport?.availableCapacityHours ?? 0}h
            </span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Subject Workload Chart */}
        <div className="rounded-xl border border-line bg-surface p-5 shadow-card">
          <div className="mb-4">
            <h2 className="font-display text-sm font-semibold text-ink-primary">
              Hours by Subject
            </h2>
            <p className="text-xs text-ink-secondary">
              Estimated pending vs. completed study hours per course
            </p>
          </div>

          {subjectChartData.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-xs text-ink-muted">
              Add subjects and topics to view workload distribution.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={subjectChartData}
                  margin={{ top: 8, right: 12, left: -16, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
                    axisLine={{ stroke: 'var(--border-color)' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    unit="h"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-color)',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: 'var(--text-primary)',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar
                    dataKey="pendingHours"
                    name="Pending Hours"
                    fill="#526B85"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={36}
                  />
                  <Bar
                    dataKey="completedHours"
                    name="Completed Hours"
                    fill="#2A7254"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={36}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Planned vs Completed Daily Hours */}
        <div className="rounded-xl border border-line bg-surface p-5 shadow-card">
          <div className="mb-4">
            <h2 className="font-display text-sm font-semibold text-ink-primary">
              Scheduled Study Hours by Day
            </h2>
            <p className="text-xs text-ink-secondary">
              Planned vs. completed session hours from your active study plan
            </p>
          </div>

          {dailyPlanData.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center text-center px-4">
              <p className="text-xs text-ink-secondary mb-3">
                No active study plan found. Generate a plan to track daily scheduled hours.
              </p>
              <Button type="button" variant="secondary" size="sm" onClick={onGeneratePlan}>
                <CalendarPlus className="h-3.5 w-3.5" />
                <span>Generate Study Plan</span>
              </Button>
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={dailyPlanData}
                  margin={{ top: 8, right: 12, left: -16, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
                    axisLine={{ stroke: 'var(--border-color)' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    unit="h"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-color)',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: 'var(--text-primary)',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar
                    dataKey="plannedHours"
                    name="Planned Hours"
                    fill="#94A3B8"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={32}
                  />
                  <Bar
                    dataKey="completedHours"
                    name="Completed Hours"
                    fill="#526B85"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={32}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Topic Difficulty & Completion Breakdown */}
      <div className="rounded-xl border border-line bg-surface p-5 shadow-card">
        <div className="mb-4">
          <h2 className="font-display text-sm font-semibold text-ink-primary">
            Topic Difficulty Breakdown
          </h2>
          <p className="text-xs text-ink-secondary">
            Count of pending and completed topics grouped by difficulty rating
          </p>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={difficultyData}
              layout="vertical"
              margin={{ top: 4, right: 24, left: 10, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" horizontal={false} />
              <XAxis
                type="number"
                allowDecimals={false}
                tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
                axisLine={{ stroke: 'var(--border-color)' }}
                tickLine={false}
              />
              <YAxis
                dataKey="difficulty"
                type="category"
                tick={{ fill: 'var(--text-primary)', fontSize: 12, fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
                width={70}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-color)',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: 'var(--text-primary)',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <Bar dataKey="pending" name="Pending Topics" stackId="a" fill="#526B85" barSize={20}>
                {difficultyData.map((_, idx) => (
                  <Cell key={idx} />
                ))}
              </Bar>
              <Bar dataKey="completed" name="Completed Topics" stackId="a" fill="#2A7254" barSize={20} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
