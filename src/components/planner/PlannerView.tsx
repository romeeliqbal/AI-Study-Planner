import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  CheckSquare,
  Square,
  Printer,
  Copy,
  Check,
  RefreshCw,
  Trash2,
  Filter,
  Search,
  AlertTriangle,
  Lightbulb
} from 'lucide-react';
import { StudyPlan, Subject, PlanSession } from '../../types';
import { Badge } from '../common/Badge';
import { EmptyState } from '../common/EmptyState';

interface PlannerViewProps {
  plan: StudyPlan | null;
  subjects: Subject[];
  onOpenGenerateModal: () => void;
  onToggleSessionComplete: (sessionId: string) => void;
  onClearPlan: () => void;
}

export const PlannerView: React.FC<PlannerViewProps> = ({
  plan,
  subjects,
  onOpenGenerateModal,
  onToggleSessionComplete,
  onClearPlan
}) => {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  if (!plan || plan.sessions.length === 0) {
    return (
      <div className="py-8">
        <EmptyState
          icon={CalendarIcon}
          title="No Active Study Plan"
          description="Generate an AI study summary and structured schedule based on your course subjects, difficulty ratings, deadlines, and daily study capacity."
          actionLabel="Generate AI Study Plan"
          onAction={onOpenGenerateModal}
        />
      </div>
    );
  }

  // Group sessions by date
  const filteredSessions = plan.sessions.filter((session) => {
    const matchesSubject = selectedSubjectId === 'all' || session.subjectId === selectedSubjectId;
    const matchesSearch =
      searchQuery === '' ||
      session.topicTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      session.subjectName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSubject && matchesSearch;
  });

  const sessionsByDate: Record<string, PlanSession[]> = {};
  filteredSessions.forEach((sess) => {
    if (!sessionsByDate[sess.date]) {
      sessionsByDate[sess.date] = [];
    }
    sessionsByDate[sess.date].push(sess);
  });

  const totalSessionsCount = plan.sessions.length;
  const completedSessionsCount = plan.sessions.filter((s) => s.completed).length;
  const progressPercent = totalSessionsCount > 0 ? Math.round((completedSessionsCount / totalSessionsCount) * 100) : 0;

  const handleCopySchedule = () => {
    const lines: string[] = [`StudyFlow AI Plan (${plan.startDate} to ${plan.endDate})`, '---', `Summary: ${plan.summary}`, ''];
    Object.entries(sessionsByDate).forEach(([date, list]) => {
      lines.push(`📅 Date: ${date}`);
      list.forEach((s) => {
        lines.push(`  • [${s.startTime} - ${s.endTime}] ${s.subjectName}: ${s.topicTitle} (${s.durationMinutes}m) [${s.completed ? 'COMPLETED' : 'PENDING'}]`);
      });
    });
    navigator.clipboard.writeText(lines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Summary Header */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-lg font-bold text-slate-900">AI Study Summary & Plan</h2>
              <span className="rounded bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                {plan.startDate} → {plan.endDate}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-600 max-w-3xl leading-relaxed">{plan.summary}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <button
              type="button"
              onClick={handleCopySchedule}
              className="inline-flex items-center space-x-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 focus:outline-none"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4 text-slate-500" />}
              <span>{copied ? 'Copied!' : 'Copy Plan'}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center space-x-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 focus:outline-none"
            >
              <Printer className="h-4 w-4 text-slate-500" />
              <span>Print Schedule</span>
            </button>

            <button
              type="button"
              onClick={onOpenGenerateModal}
              className="inline-flex items-center space-x-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Regenerate AI Plan</span>
            </button>

            <button
              type="button"
              onClick={onClearPlan}
              className="inline-flex items-center p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 focus:outline-none"
              title="Clear active plan"
              aria-label="Clear active plan"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* AI Diagnostic Highlights: Priority Subjects & Urgent Topics */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          {plan.highestPrioritySubjects && plan.highestPrioritySubjects.length > 0 && (
            <div className="rounded-lg bg-slate-50 p-3.5 border border-slate-200/80">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                Highest-Priority Subjects
              </span>
              <div className="flex flex-wrap gap-1.5">
                {plan.highestPrioritySubjects.map((sub, idx) => (
                  <span key={idx} className="inline-flex items-center rounded-md bg-indigo-50 border border-indigo-200 px-2.5 py-1 text-xs font-medium text-indigo-700">
                    {sub}
                  </span>
                ))}
              </div>
            </div>
          )}

          {plan.topicsNeedingAttention && plan.topicsNeedingAttention.length > 0 && (
            <div className="rounded-lg bg-slate-50 p-3.5 border border-slate-200/80">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                Topics Needing Most Attention
              </span>
              <div className="flex flex-wrap gap-1.5">
                {plan.topicsNeedingAttention.map((top, idx) => (
                  <span key={idx} className="inline-flex items-center space-x-1 rounded-md bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-medium text-amber-800">
                    <AlertTriangle className="h-3 w-3 text-amber-600" />
                    <span>{top}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Progress Bar & Recommendations */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-lg bg-slate-50 p-3.5 border border-slate-200/80">
            <div className="flex justify-between items-center text-xs mb-1.5">
              <span className="font-semibold text-slate-700">Schedule Completion</span>
              <span className="font-bold text-slate-900">{completedSessionsCount} / {totalSessionsCount} sessions ({progressPercent}%)</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <div className="md:col-span-2 rounded-lg bg-indigo-50/50 p-3.5 border border-indigo-100 space-y-1">
            <div className="flex items-center space-x-1.5 text-xs font-semibold text-indigo-900">
              <Lightbulb className="h-4 w-4 text-indigo-600 flex-shrink-0" />
              <span>Practical Study Recommendations</span>
            </div>
            <ul className="text-xs text-indigo-950 space-y-0.5 pl-5 list-disc">
              {plan.recommendations.map((rec, idx) => (
                <li key={idx}>{rec}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search session title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-slate-400" />
            <select
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="all">All Subjects</option>
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Timeline Sessions List */}
      <div className="space-y-6">
        {Object.keys(sessionsByDate).length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No sessions match your search filter.
          </div>
        ) : (
          Object.entries(sessionsByDate).map(([dateStr, sessionList]) => {
            const dateObj = new Date(dateStr + 'T00:00:00');
            const formattedDate = dateObj.toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'short',
              day: 'numeric'
            });

            const dateTotalMins = sessionList.reduce((acc, s) => acc + s.durationMinutes, 0);
            const dateTotalHours = (dateTotalMins / 60).toFixed(1);

            return (
              <div key={dateStr} className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                {/* Date Header */}
                <div className="flex items-center justify-between bg-slate-50/80 px-6 py-3 border-b border-slate-200">
                  <div className="flex items-center space-x-2.5">
                    <CalendarIcon className="h-4 w-4 text-indigo-600" />
                    <h3 className="text-sm font-bold text-slate-900">{formattedDate}</h3>
                    <span className="text-xs text-slate-500">({dateStr})</span>
                  </div>
                  <div className="text-xs font-medium text-slate-500">
                    {sessionList.length} session{sessionList.length > 1 ? 's' : ''} • {dateTotalHours}h total
                  </div>
                </div>

                {/* Sessions in Date */}
                <div className="divide-y divide-slate-100">
                  {sessionList.map((session) => (
                    <div
                      key={session.id}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 transition-colors ${
                        session.completed ? 'bg-slate-50/60 text-slate-400' : 'bg-white hover:bg-slate-50/50'
                      }`}
                    >
                      <div className="flex items-start space-x-3.5">
                        <button
                          type="button"
                          onClick={() => onToggleSessionComplete(session.id)}
                          className="mt-0.5 text-slate-400 hover:text-indigo-600 focus:outline-none"
                          aria-label={session.completed ? 'Mark incomplete' : 'Mark complete'}
                        >
                          {session.completed ? (
                            <CheckSquare className="h-5 w-5 text-emerald-600" />
                          ) : (
                            <Square className="h-5 w-5 text-slate-300" />
                          )}
                        </button>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`text-sm font-semibold ${
                                session.completed ? 'line-through text-slate-500' : 'text-slate-900'
                              }`}
                            >
                              {session.topicTitle}
                            </span>
                            <Badge type="focus" value={session.focusType} />
                          </div>

                          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                            <span className="font-medium text-slate-700">{session.subjectName}</span>
                            <span>•</span>
                            <span className="flex items-center space-x-1">
                              <Clock className="h-3 w-3" />
                              <span>
                                {session.startTime} - {session.endTime} ({session.durationMinutes}m)
                              </span>
                            </span>
                          </div>

                          {session.notes && (
                            <p className="mt-1.5 text-xs text-slate-500 italic bg-slate-50 px-2.5 py-1 rounded border border-slate-100 inline-block">
                              {session.notes}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
