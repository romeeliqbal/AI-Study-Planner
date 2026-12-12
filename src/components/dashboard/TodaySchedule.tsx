import React from 'react';
import { CalendarDays, Clock, Check, ArrowRight, CalendarPlus } from 'lucide-react';
import { StudyPlan, PlanSession, Subject } from '../../types';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';

interface TodayScheduleProps {
  plan: StudyPlan | null;
  subjects: Subject[];
  onToggleSessionComplete: (sessionId: string) => void;
  onGoToPlanner: () => void;
  onGeneratePlan: () => void;
}

export const TodaySchedule: React.FC<TodayScheduleProps> = ({
  plan,
  subjects,
  onToggleSessionComplete,
  onGoToPlanner,
  onGeneratePlan,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const subjectColorMap = new Map(subjects.map((s) => [s.id, s.color]));

  let displaySessions: PlanSession[] = [];
  let displayDateTitle = "Today's Schedule";
  let subtitle = 'Scheduled study blocks';

  if (plan && plan.sessions.length > 0) {
    const todaySessions = plan.sessions.filter((s) => s.date === todayStr);
    if (todaySessions.length > 0) {
      displaySessions = todaySessions;
      displayDateTitle = "Today's Study Sessions";
      subtitle = `${todaySessions.filter((s) => s.completed).length} of ${todaySessions.length} completed`;
    } else {
      const futureSessions = plan.sessions.filter((s) => s.date >= todayStr);
      if (futureSessions.length > 0) {
        const nextDate = futureSessions[0].date;
        displaySessions = plan.sessions.filter((s) => s.date === nextDate);
        displayDateTitle = `Upcoming: ${new Date(nextDate + 'T00:00:00').toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        })}`;
        subtitle = `${displaySessions.length} scheduled sessions`;
      } else {
        displaySessions = plan.sessions.slice(0, 4);
        displayDateTitle = 'Recent Plan Sessions';
        subtitle = 'From your latest study plan';
      }
    }
  }

  return (
    <div className="rounded-xl border border-line bg-surface shadow-card overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-subtle text-accent">
            <CalendarDays className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display text-sm font-semibold text-ink-primary">
              {displayDateTitle}
            </h2>
            <p className="text-[11px] text-ink-secondary">{subtitle}</p>
          </div>
        </div>
        {plan && (
          <Button type="button" variant="ghost" size="sm" onClick={onGoToPlanner}>
            <span>Open Planner</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>

      {!plan || displaySessions.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-subtle text-ink-muted mb-3">
            <Clock className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium text-ink-primary">No active study schedule</p>
          <p className="mt-1 text-xs text-ink-secondary max-w-xs leading-relaxed">
            Generate a structured schedule tailored to your subject priorities, deadlines, and daily capacity.
          </p>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onGeneratePlan}
            className="mt-4"
          >
            <CalendarPlus className="h-3.5 w-3.5" />
            <span>Generate Study Plan</span>
          </Button>
        </div>
      ) : (
        <div className="divide-y divide-line">
          {displaySessions.map((session) => {
            const subjectColor = subjectColorMap.get(session.subjectId) || '#526B85';
            return (
              <div
                key={session.id}
                className={`group flex items-center justify-between gap-3 px-5 py-3.5 transition-colors ${
                  session.completed ? 'bg-subtle/40' : 'hover:bg-subtle/30'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => onToggleSessionComplete(session.id)}
                    className={`mt-0.5 flex h-[18px] w-[18px] flex-shrink-0 items-center justify-center rounded border transition-colors ${
                      session.completed
                        ? 'border-status-success bg-status-success text-white'
                        : 'border-line bg-surface hover:border-accent'
                    }`}
                    aria-label={
                      session.completed ? 'Mark session incomplete' : 'Mark session complete'
                    }
                  >
                    {session.completed && <Check className="h-3 w-3 stroke-[2.5]" />}
                  </button>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[13px] font-medium truncate ${
                          session.completed
                            ? 'line-through text-ink-muted'
                            : 'text-ink-primary'
                        }`}
                      >
                        {session.topicTitle}
                      </span>
                      <Badge type="focus" value={session.focusType} />
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
                      <span className="inline-flex items-center gap-1.5 font-medium text-ink-primary">
                        <span
                          className="h-2 w-2 rounded-full flex-shrink-0"
                          style={{ backgroundColor: subjectColor }}
                        />
                        {session.subjectName}
                      </span>
                      <span className="text-ink-muted">·</span>
                      <span className="tabular-nums">
                        {session.startTime} – {session.endTime} ({session.durationMinutes}m)
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
