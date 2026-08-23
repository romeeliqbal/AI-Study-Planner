import React from 'react';
import { BookOpen, Clock, AlertCircle, CheckCircle2, TrendingUp } from 'lucide-react';
import { Subject, Topic, UserSettings, StudyPlan } from '../../types';

interface MetricsOverviewProps {
  subjects: Subject[];
  topics: Topic[];
  settings: UserSettings;
  plan: StudyPlan | null;
}

export const MetricsOverview: React.FC<MetricsOverviewProps> = ({
  subjects,
  topics,
  settings,
  plan
}) => {
  const totalTopics = topics.length;
  const completedTopics = topics.filter((t) => t.completed).length;
  const pendingTopics = totalTopics - completedTopics;
  const completionPercentage = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  const todayStr = new Date().toISOString().split('T')[0];
  const urgentCount = topics.filter((t) => {
    if (t.completed) return false;
    const diffDays = Math.ceil((new Date(t.deadline).getTime() - new Date(todayStr).getTime()) / (1000 * 3600 * 24));
    return diffDays <= 3;
  }).length;

  const totalPendingHours = topics
    .filter((t) => !t.completed)
    .reduce((sum, t) => sum + t.estimatedHours, 0);

  const dailyCapHours = settings.dailyStudyHours;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* Pending Workload Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Subjects & Topics</span>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <BookOpen className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-3">
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold text-slate-900">{pendingTopics}</span>
            <span className="text-xs font-medium text-slate-500">pending of {totalTopics}</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">{subjects.length} active subjects enrolled</p>
        </div>
      </div>

      {/* Daily Capacity & Workload Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Study Capacity</span>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
            <Clock className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-3">
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold text-slate-900">{totalPendingHours}h</span>
            <span className="text-xs font-medium text-slate-500">total workload</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">{dailyCapHours}h / day target capacity</p>
        </div>
      </div>

      {/* Deadlines Risk Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Urgent Deadlines</span>
          <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${urgentCount > 0 ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'}`}>
            <AlertCircle className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-3">
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold text-slate-900">{urgentCount}</span>
            <span className="text-xs font-medium text-slate-500">due within 3 days</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">{urgentCount > 0 ? 'Action needed soon' : 'All deadlines on track'}</p>
        </div>
      </div>

      {/* Completion Progress Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Completion Rate</span>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-3">
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold text-slate-900">{completionPercentage}%</span>
            <span className="text-xs font-medium text-slate-500">completed</span>
          </div>
          {/* Progress bar */}
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
