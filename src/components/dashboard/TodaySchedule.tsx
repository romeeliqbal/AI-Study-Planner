import React from 'react';
import { Calendar, Clock, CheckSquare, Square, ArrowRight, Sparkles } from 'lucide-react';
import { StudyPlan, PlanSession } from '../../types';
import { Badge } from '../common/Badge';

interface TodayScheduleProps {
  plan: StudyPlan | null;
  onToggleSessionComplete: (sessionId: string) => void;
  onGoToPlanner: () => void;
  onGeneratePlan: () => void;
}

export const TodaySchedule: React.FC<TodayScheduleProps> = ({
  plan,
  onToggleSessionComplete,
  onGoToPlanner,
  onGeneratePlan
}) => {
  const todayStr = new Date().toISOString().split('T')[0];

  // Get sessions for today or nearest upcoming date
  let displaySessions: PlanSession[] = [];
  let displayDateTitle = "Today's Schedule";

  if (plan && plan.sessions.length > 0) {
    const todaySessions = plan.sessions.filter((s) => s.date === todayStr);
    if (todaySessions.length > 0) {
      displaySessions = todaySessions;
      displayDateTitle = "Today's Study Sessions";
    } else {
      // Find earliest future sessions
      const futureSessions = plan.sessions.filter((s) => s.date >= todayStr);
      if (futureSessions.length > 0) {
        const nextDate = futureSessions[0].date;
        displaySessions = plan.sessions.filter((s) => s.date === nextDate);
        displayDateTitle = `Upcoming Sessions (${nextDate})`;
      } else {
        displaySessions = plan.sessions.slice(0, 4);
        displayDateTitle = 'Recent Plan Sessions';
      }
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
        <div className="flex items-center space-x-2">
          <Calendar className="h-5 w-5 text-indigo-600" />
          <h2 className="text-base font-semibold text-slate-900">{displayDateTitle}</h2>
        </div>
        {plan && (
          <button
            type="button"
            onClick={onGoToPlanner}
            className="inline-flex items-center space-x-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 focus:outline-none"
          >
            <span>Full Planner</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {!plan || displaySessions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400 mb-3">
            <Clock className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium text-slate-900">No active study plan generated</p>
          <p className="mt-1 text-xs text-slate-500 max-w-sm">
            Generate an AI-structured schedule based on your current subjects and deadline priorities.
          </p>
          <button
            type="button"
            onClick={onGeneratePlan}
            className="mt-4 inline-flex items-center space-x-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-200" />
            <span>Generate Study Schedule</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {displaySessions.map((session) => (
            <div
              key={session.id}
              className={`flex flex-col sm:flex-row sm:items-center justify-between rounded-lg border p-3.5 transition-colors ${
                session.completed
                  ? 'border-slate-200 bg-slate-50/70 text-slate-400'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-start space-x-3">
                <button
                  type="button"
                  onClick={() => onToggleSessionComplete(session.id)}
                  className="mt-0.5 text-slate-400 hover:text-indigo-600 focus:outline-none"
                  aria-label={session.completed ? 'Mark session incomplete' : 'Mark session complete'}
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
                      className={`text-sm font-medium ${
                        session.completed ? 'line-through text-slate-500' : 'text-slate-900'
                      }`}
                    >
                      {session.topicTitle}
                    </span>
                    <Badge type="focus" value={session.focusType} />
                  </div>
                  <div className="mt-1 flex items-center space-x-3 text-xs text-slate-500">
                    <span className="font-medium text-slate-700">{session.subjectName}</span>
                    <span>•</span>
                    <span className="flex items-center space-x-1">
                      <Clock className="h-3 w-3" />
                      <span>
                        {session.startTime} - {session.endTime} ({session.durationMinutes}m)
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
