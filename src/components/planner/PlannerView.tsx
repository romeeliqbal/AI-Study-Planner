import React, { useState, useMemo } from 'react';
import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
} from '@dnd-kit/core';
import { motion, AnimatePresence } from 'motion/react';
import {
  Calendar as CalendarIcon,
  Clock,
  Check,
  Printer,
  Copy,
  RefreshCw,
  Trash2,
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Plus,
  Edit2,
  GripVertical,
  Lightbulb,
} from 'lucide-react';
import { StudyPlan, Subject, PlanSession } from '../../types';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { EmptyState } from '../common/EmptyState';
import { SessionModal } from './SessionModal';
import { ConfirmModal } from '../common/ConfirmModal';

type CalendarViewMode = 'week' | 'day' | 'month' | 'agenda';

interface PlannerViewProps {
  plan: StudyPlan | null;
  subjects: Subject[];
  onOpenGenerateModal: () => void;
  onToggleSessionComplete: (sessionId: string) => void;
  onSaveSession: (sessionData: Omit<PlanSession, 'id'>, editingId?: string) => void;
  onDeleteSession: (sessionId: string) => void;
  onMoveSessionDate: (sessionId: string, newDate: string) => void;
  onClearPlan: () => void;
  onNotify?: (type: 'success' | 'error' | 'info', message: string) => void;
}

const formatDateISO = (d: Date): string => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const addDays = (dateStr: string, days: number): string => {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return formatDateISO(d);
};

const getWeekStart = (dateStr: string): string => {
  const d = new Date(dateStr + 'T00:00:00');
  const day = d.getDay(); // 0 = Sun
  const diff = day === 0 ? -6 : 1 - day; // Monday start
  d.setDate(d.getDate() + diff);
  return formatDateISO(d);
};

// Draggable Session Card for Week View
const DraggableSessionCard: React.FC<{
  session: PlanSession;
  subjectColor: string;
  onToggleComplete: (id: string) => void;
  onEdit: (s: PlanSession) => void;
  onDelete: (id: string) => void;
}> = ({ session, subjectColor, onToggleComplete, onEdit, onDelete }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: session.id,
  });

  const style: React.CSSProperties = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        zIndex: 40,
      }
    : {};

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative rounded-lg border bg-surface p-2.5 transition-shadow ${
        isDragging
          ? 'border-accent shadow-elevated opacity-95'
          : session.completed
          ? 'border-line bg-subtle/40 opacity-75'
          : 'border-line hover:border-accent/40 shadow-card'
      }`}
    >
      {/* Left Subject Color Indicator */}
      <div
        className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r"
        style={{ backgroundColor: subjectColor }}
      />

      <div className="pl-2 space-y-1.5">
        <div className="flex items-start justify-between gap-1.5">
          <div className="flex items-start gap-1.5 min-w-0">
            <button
              type="button"
              onClick={() => onToggleComplete(session.id)}
              className={`mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded border transition-colors ${
                session.completed
                  ? 'border-status-success bg-status-success text-white'
                  : 'border-line bg-surface hover:border-accent'
              }`}
              aria-label={session.completed ? 'Mark incomplete' : 'Mark complete'}
            >
              {session.completed && <Check className="h-2.5 w-2.5 stroke-[2.5]" />}
            </button>
            <span
              className={`text-xs font-semibold leading-snug line-clamp-2 ${
                session.completed ? 'line-through text-ink-muted' : 'text-ink-primary'
              }`}
            >
              {session.topicTitle}
            </span>
          </div>

          <button
            type="button"
            {...listeners}
            {...attributes}
            className="cursor-grab active:cursor-grabbing rounded p-0.5 text-ink-muted opacity-0 group-hover:opacity-100 hover:text-ink-primary transition-opacity no-print"
            title="Drag to reschedule"
            aria-label="Drag to reschedule"
          >
            <GripVertical className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex items-center justify-between text-[11px] text-ink-secondary">
          <span className="truncate font-medium">{session.subjectName}</span>
          <span className="tabular-nums flex-shrink-0">{session.durationMinutes}m</span>
        </div>

        <div className="flex items-center justify-between pt-0.5">
          <span className="text-[10px] text-ink-muted tabular-nums">
            {session.startTime}
          </span>
          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity no-print">
            <button
              type="button"
              onClick={() => onEdit(session)}
              className="rounded p-1 text-ink-muted hover:bg-subtle hover:text-ink-primary"
              title="Edit session"
              aria-label="Edit session"
            >
              <Edit2 className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(session.id)}
              className="rounded p-1 text-ink-muted hover:bg-status-danger-bg hover:text-status-danger"
              title="Delete session"
              aria-label="Delete session"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Droppable Day Column / Cell
const DroppableDayContainer: React.FC<{
  dateStr: string;
  children: React.ReactNode;
  className?: string;
}> = ({ dateStr, children, className = '' }) => {
  const { isOver, setNodeRef } = useDroppable({ id: dateStr });

  return (
    <div
      ref={setNodeRef}
      className={`${className} transition-colors ${
        isOver ? 'bg-accent-soft/70 ring-1 ring-inset ring-accent/40' : ''
      }`}
    >
      {children}
    </div>
  );
};

export const PlannerView: React.FC<PlannerViewProps> = ({
  plan,
  subjects,
  onOpenGenerateModal,
  onToggleSessionComplete,
  onSaveSession,
  onDeleteSession,
  onMoveSessionDate,
  onClearPlan,
  onNotify,
}) => {
  const todayStr = formatDateISO(new Date());
  const [viewMode, setViewMode] = useState<CalendarViewMode>('week');
  const [anchorDate, setAnchorDate] = useState<string>(
    plan?.startDate && plan.startDate >= todayStr ? plan.startDate : todayStr
  );
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [isSummaryExpanded, setIsSummaryExpanded] = useState<boolean>(false);

  // Session Modal state
  const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<PlanSession | null>(null);
  const [modalDefaultDate, setModalDefaultDate] = useState<string>(todayStr);
  const [deletingSessionId, setDeletingSessionId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const subjectColorMap = useMemo(
    () => new Map(subjects.map((s) => [s.id, s.color])),
    [subjects]
  );

  const filteredSessions = useMemo(() => {
    if (!plan) return [];
    return plan.sessions.filter((session) => {
      const matchesSubject =
        selectedSubjectId === 'all' || session.subjectId === selectedSubjectId;
      const matchesSearch =
        searchQuery === '' ||
        session.topicTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        session.subjectName.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSubject && matchesSearch;
    });
  }, [plan, selectedSubjectId, searchQuery]);

  const sessionsByDate = useMemo(() => {
    const map: Record<string, PlanSession[]> = {};
    filteredSessions.forEach((sess) => {
      if (!map[sess.date]) map[sess.date] = [];
      map[sess.date].push(sess);
    });
    return map;
  }, [filteredSessions]);

  // Deduplicate recommendations & topics needing attention
  const uniqueAttentionTopics = useMemo(() => {
    if (!plan?.topicsNeedingAttention) return [];
    return Array.from(new Set(plan.topicsNeedingAttention.map((t) => t.trim()))).filter(Boolean);
  }, [plan]);

  const uniquePrioritySubjects = useMemo(() => {
    if (!plan?.highestPrioritySubjects) return [];
    return Array.from(new Set(plan.highestPrioritySubjects.map((s) => s.trim()))).filter(Boolean);
  }, [plan]);

  if (!plan || plan.sessions.length === 0) {
    return (
      <div className="py-6 space-y-4">
        <EmptyState
          icon={CalendarIcon}
          title="No Active Study Plan"
          description="Generate an AI-structured schedule based on your subjects, topic difficulty, deadlines, and daily study capacity—or add a custom session manually."
          actionLabel="Generate Study Plan"
          onAction={onOpenGenerateModal}
        />
        <div className="flex justify-center">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              setEditingSession(null);
              setModalDefaultDate(todayStr);
              setIsSessionModalOpen(true);
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Manual Session</span>
          </Button>
        </div>

        <SessionModal
          isOpen={isSessionModalOpen}
          onClose={() => setIsSessionModalOpen(false)}
          onSave={onSaveSession}
          subjects={subjects}
          editingSession={editingSession}
          defaultDate={modalDefaultDate}
        />
      </div>
    );
  }

  const totalSessionsCount = plan.sessions.length;
  const completedSessionsCount = plan.sessions.filter((s) => s.completed).length;
  const progressPercent =
    totalSessionsCount > 0
      ? Math.round((completedSessionsCount / totalSessionsCount) * 100)
      : 0;

  const handleCopySchedule = () => {
    const lines: string[] = [
      `StudyFlow Plan (${plan.startDate} to ${plan.endDate})`,
      '---',
      `Summary: ${plan.summary}`,
      '',
    ];
    Object.entries(sessionsByDate)
      .sort(([a], [b]) => a.localeCompare(b))
      .forEach(([date, list]) => {
        lines.push(`Date: ${date}`);
        list.forEach((s) => {
          lines.push(
            `  - [${s.startTime} - ${s.endTime}] ${s.subjectName}: ${s.topicTitle} (${s.durationMinutes}m) [${
              s.completed ? 'COMPLETED' : 'PENDING'
            }]`
          );
        });
      });
    navigator.clipboard.writeText(lines.join('\n'));
    setCopied(true);
    onNotify?.('success', 'Study schedule copied to clipboard.');
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    const sessionId = String(active.id);
    const targetDate = String(over.id);
    const currentSession = plan.sessions.find((s) => s.id === sessionId);
    if (currentSession && currentSession.date !== targetDate) {
      onMoveSessionDate(sessionId, targetDate);
    }
  };

  // Navigation helpers
  const handleNavigate = (dir: -1 | 1) => {
    if (viewMode === 'day') {
      setAnchorDate(addDays(anchorDate, dir));
    } else if (viewMode === 'week') {
      setAnchorDate(addDays(anchorDate, dir * 7));
    } else if (viewMode === 'month') {
      const d = new Date(anchorDate + 'T00:00:00');
      d.setMonth(d.getMonth() + dir);
      setAnchorDate(formatDateISO(d));
    }
  };

  // Week days array (Mon - Sun)
  const weekStart = getWeekStart(anchorDate);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  // Month grid days
  const monthDays = (() => {
    const d = new Date(anchorDate + 'T00:00:00');
    const year = d.getFullYear();
    const month = d.getMonth();
    const firstOfMonth = new Date(year, month, 1);
    const startOffset = firstOfMonth.getDay() === 0 ? 6 : firstOfMonth.getDay() - 1;
    const gridStart = new Date(year, month, 1 - startOffset);
    return Array.from({ length: 35 }, (_, i) => {
      const cell = new Date(gridStart);
      cell.setDate(gridStart.getDate() + i);
      return {
        dateStr: formatDateISO(cell),
        dayNum: cell.getDate(),
        inCurrentMonth: cell.getMonth() === month,
      };
    });
  })();

  const periodLabel = (() => {
    const d = new Date(anchorDate + 'T00:00:00');
    if (viewMode === 'day') {
      return d.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
    }
    if (viewMode === 'week') {
      const start = new Date(weekDays[0] + 'T00:00:00');
      const end = new Date(weekDays[6] + 'T00:00:00');
      return `${start.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })} – ${end.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })}`;
    }
    if (viewMode === 'month') {
      return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    }
    return `${plan.startDate} to ${plan.endDate}`;
  })();

  return (
    <div className="space-y-4">
      {/* Compact AI Summary & Plan Control Bar */}
      <div className="rounded-xl border border-line bg-surface shadow-card overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-4 min-w-0">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-semibold text-ink-primary">
                  Active Study Plan
                </span>
                <span className="rounded bg-subtle px-2 py-0.5 text-[11px] font-medium text-ink-secondary tabular-nums">
                  {plan.startDate} → {plan.endDate}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-ink-secondary line-clamp-1 max-w-xl">
                {plan.summary}
              </p>
            </div>

            {/* Compact Progress Pill */}
            <div className="flex items-center gap-2.5 rounded-lg bg-subtle/70 px-3 py-1.5 border border-line">
              <div className="w-20 h-1.5 rounded-full bg-surface overflow-hidden">
                <div
                  className="h-full bg-accent rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <span className="text-[11px] font-semibold text-ink-primary tabular-nums">
                {completedSessionsCount}/{totalSessionsCount} ({progressPercent}%)
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <button
              type="button"
              onClick={() => setIsSummaryExpanded((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-md border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:bg-subtle hover:text-ink-primary transition-colors"
            >
              <Lightbulb className="h-3.5 w-3.5 text-accent" />
              <span>Plan Brief</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  isSummaryExpanded ? 'rotate-180' : ''
                }`}
              />
            </button>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                setEditingSession(null);
                setModalDefaultDate(anchorDate);
                setIsSessionModalOpen(true);
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Session</span>
            </Button>

            <Button type="button" variant="secondary" size="sm" onClick={handleCopySchedule}>
              {copied ? (
                <Check className="h-3.5 w-3.5 text-status-success" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
            </Button>

            <Button type="button" variant="secondary" size="sm" onClick={() => window.print()}>
              <Printer className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Print</span>
            </Button>

            <Button type="button" variant="primary" size="sm" onClick={onOpenGenerateModal}>
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Regenerate</span>
            </Button>

            <button
              type="button"
              onClick={onClearPlan}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ink-muted hover:bg-status-danger-bg hover:text-status-danger transition-colors"
              title="Clear active plan"
              aria-label="Clear active plan"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Collapsible Plan Brief */}
        <AnimatePresence>
          {isSummaryExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="overflow-hidden border-t border-line bg-subtle/40"
            >
              <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-ink-secondary mb-2">
                    Priority Focus
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {uniquePrioritySubjects.length > 0 ? (
                      uniquePrioritySubjects.map((sub, i) => (
                        <Badge key={i} label={sub} />
                      ))
                    ) : (
                      <span className="text-ink-muted">Balanced across subjects</span>
                    )}
                  </div>
                  {uniqueAttentionTopics.length > 0 && (
                    <div className="mt-3">
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-ink-secondary mb-1.5">
                        Key Topics
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {uniqueAttentionTopics.map((top, i) => (
                          <span
                            key={i}
                            className="rounded bg-surface border border-line px-2 py-0.5 text-[11px] font-medium text-ink-primary"
                          >
                            {top}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="md:col-span-2">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-ink-secondary mb-2">
                    Study Recommendations
                  </span>
                  <ul className="space-y-1.5 text-ink-primary">
                    {plan.recommendations.map((rec, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 rounded-full bg-accent flex-shrink-0" />
                        <span className="leading-relaxed">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Calendar Navigation & Filter Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 no-print">
        <div className="flex flex-wrap items-center gap-2">
          {viewMode !== 'agenda' && (
            <div className="inline-flex items-center rounded-lg border border-line bg-surface p-0.5 shadow-card">
              <button
                type="button"
                onClick={() => handleNavigate(-1)}
                className="rounded-md p-1.5 text-ink-secondary hover:bg-subtle hover:text-ink-primary"
                aria-label="Previous period"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setAnchorDate(todayStr)}
                className="rounded-md px-2.5 py-1 text-xs font-medium text-ink-primary hover:bg-subtle"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => handleNavigate(1)}
                className="rounded-md p-1.5 text-ink-secondary hover:bg-subtle hover:text-ink-primary"
                aria-label="Next period"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          <h2 className="font-display text-sm font-semibold text-ink-primary px-1">
            {periodLabel}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search */}
          <div className="relative w-full sm:w-48">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-ink-muted" />
            <input
              type="text"
              placeholder="Filter sessions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-8 w-full rounded-lg border border-line bg-surface pl-8 pr-3 text-xs text-ink-primary placeholder:text-ink-muted focus:border-accent focus:outline-none"
            />
          </div>

          {/* Subject Filter */}
          <select
            value={selectedSubjectId}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
            className="h-8 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink-primary focus:border-accent focus:outline-none"
          >
            <option value="all">All Subjects</option>
            {subjects.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.name}
              </option>
            ))}
          </select>

          {/* View Mode Switcher */}
          <div className="inline-flex rounded-lg border border-line bg-surface p-0.5 shadow-card">
            {(['week', 'day', 'month', 'agenda'] as CalendarViewMode[]).map((mode) => {
              const active = viewMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setViewMode(mode)}
                  className={`relative rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                    active ? 'text-ink-primary' : 'text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="calendar-view-pill"
                      transition={{ duration: 0.16 }}
                      className="absolute inset-0 rounded-md bg-subtle"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{mode}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Calendar Body */}
      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        {/* WEEK VIEW */}
        {viewMode === 'week' && (
          <div className="rounded-xl border border-line bg-surface shadow-card overflow-x-auto">
            <div className="min-w-[840px] grid grid-cols-7 divide-x divide-line">
              {weekDays.map((dateStr) => {
                const d = new Date(dateStr + 'T00:00:00');
                const isToday = dateStr === todayStr;
                const daySessions = sessionsByDate[dateStr] || [];
                const totalMins = daySessions.reduce((acc, s) => acc + s.durationMinutes, 0);

                return (
                  <DroppableDayContainer
                    key={dateStr}
                    dateStr={dateStr}
                    className="flex flex-col min-h-[380px]"
                  >
                    {/* Day Column Header */}
                    <div
                      className={`border-b border-line px-3 py-2.5 flex items-center justify-between ${
                        isToday ? 'bg-accent-soft/70' : 'bg-subtle/40'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-semibold uppercase text-ink-secondary">
                          {d.toLocaleDateString('en-US', { weekday: 'short' })}
                        </span>
                        <span
                          className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold tabular-nums ${
                            isToday
                              ? 'bg-accent text-white'
                              : 'text-ink-primary'
                          }`}
                        >
                          {d.getDate()}
                        </span>
                      </div>
                      {totalMins > 0 && (
                        <span className="text-[10px] font-medium text-ink-muted tabular-nums">
                          {(totalMins / 60).toFixed(1)}h
                        </span>
                      )}
                    </div>

                    {/* Day Sessions */}
                    <div className="flex-1 p-2 space-y-2">
                      {daySessions.map((session) => (
                        <DraggableSessionCard
                          key={session.id}
                          session={session}
                          subjectColor={subjectColorMap.get(session.subjectId) || '#526B85'}
                          onToggleComplete={onToggleSessionComplete}
                          onEdit={(s) => {
                            setEditingSession(s);
                            setIsSessionModalOpen(true);
                          }}
                          onDelete={(id) => setDeletingSessionId(id)}
                        />
                      ))}

                      <button
                        type="button"
                        onClick={() => {
                          setEditingSession(null);
                          setModalDefaultDate(dateStr);
                          setIsSessionModalOpen(true);
                        }}
                        className="w-full rounded-md border border-dashed border-transparent py-1.5 text-[11px] font-medium text-ink-muted hover:border-line hover:bg-subtle/50 hover:text-ink-primary transition-colors no-print"
                      >
                        + Add
                      </button>
                    </div>
                  </DroppableDayContainer>
                );
              })}
            </div>
          </div>
        )}

        {/* DAY VIEW */}
        {viewMode === 'day' && (
          <div className="rounded-xl border border-line bg-surface shadow-card overflow-hidden">
            <div className="flex items-center justify-between border-b border-line bg-subtle/40 px-5 py-3.5">
              <div>
                <h3 className="font-display text-sm font-semibold text-ink-primary">
                  {new Date(anchorDate + 'T00:00:00').toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                  })}
                </h3>
                <p className="text-xs text-ink-secondary">
                  {(sessionsByDate[anchorDate] || []).length} scheduled sessions
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  setEditingSession(null);
                  setModalDefaultDate(anchorDate);
                  setIsSessionModalOpen(true);
                }}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Session</span>
              </Button>
            </div>

            {(sessionsByDate[anchorDate] || []).length === 0 ? (
              <div className="px-6 py-12 text-center text-xs text-ink-secondary">
                No study sessions scheduled for this day.
              </div>
            ) : (
              <div className="divide-y divide-line">
                {(sessionsByDate[anchorDate] || []).map((session) => {
                  const color = subjectColorMap.get(session.subjectId) || '#526B85';
                  return (
                    <div
                      key={session.id}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 ${
                        session.completed ? 'bg-subtle/40' : 'hover:bg-subtle/20'
                      }`}
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <button
                          type="button"
                          onClick={() => onToggleSessionComplete(session.id)}
                          className={`mt-0.5 flex h-[18px] w-[18px] flex-shrink-0 items-center justify-center rounded border transition-colors ${
                            session.completed
                              ? 'border-status-success bg-status-success text-white'
                              : 'border-line bg-surface hover:border-accent'
                          }`}
                          aria-label={session.completed ? 'Mark incomplete' : 'Mark complete'}
                        >
                          {session.completed && <Check className="h-3 w-3 stroke-[2.5]" />}
                        </button>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`text-sm font-semibold ${
                                session.completed
                                  ? 'line-through text-ink-muted'
                                  : 'text-ink-primary'
                              }`}
                            >
                              {session.topicTitle}
                            </span>
                            <Badge type="focus" value={session.focusType} />
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-2.5 text-xs text-ink-secondary">
                            <span className="inline-flex items-center gap-1.5 font-medium text-ink-primary">
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: color }}
                              />
                              {session.subjectName}
                            </span>
                            <span>·</span>
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Clock className="h-3 w-3" />
                              {session.startTime} – {session.endTime} ({session.durationMinutes}m)
                            </span>
                          </div>
                          {session.notes && (
                            <p className="mt-2 text-xs text-ink-secondary bg-subtle/60 px-2.5 py-1.5 rounded border border-line inline-block">
                              {session.notes}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 self-end sm:self-center no-print">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditingSession(session);
                            setIsSessionModalOpen(true);
                          }}
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeletingSessionId(session.id)}
                          className="text-ink-muted hover:text-status-danger"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* MONTH VIEW */}
        {viewMode === 'month' && (
          <div className="rounded-xl border border-line bg-surface shadow-card overflow-x-auto">
            <div className="min-w-[720px]">
              <div className="grid grid-cols-7 border-b border-line bg-subtle/40 text-center">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                  <div
                    key={d}
                    className="py-2 text-[11px] font-semibold uppercase tracking-wider text-ink-secondary"
                  >
                    {d}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 divide-x divide-y divide-line">
                {monthDays.map((cell) => {
                  const isToday = cell.dateStr === todayStr;
                  const cellSessions = sessionsByDate[cell.dateStr] || [];
                  return (
                    <DroppableDayContainer
                      key={cell.dateStr}
                      dateStr={cell.dateStr}
                      className={`min-h-[108px] p-2 ${
                        !cell.inCurrentMonth ? 'bg-subtle/30 opacity-60' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span
                          className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums ${
                            isToday
                              ? 'bg-accent text-white'
                              : 'text-ink-secondary'
                          }`}
                        >
                          {cell.dayNum}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSession(null);
                            setModalDefaultDate(cell.dateStr);
                            setIsSessionModalOpen(true);
                          }}
                          className="rounded p-0.5 text-ink-muted hover:bg-subtle hover:text-ink-primary opacity-0 hover:opacity-100 focus:opacity-100 no-print"
                          title="Add session"
                          aria-label={`Add session on ${cell.dateStr}`}
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <div className="space-y-1">
                        {cellSessions.slice(0, 3).map((sess) => {
                          const color = subjectColorMap.get(sess.subjectId) || '#526B85';
                          return (
                            <button
                              key={sess.id}
                              type="button"
                              onClick={() => {
                                setEditingSession(sess);
                                setIsSessionModalOpen(true);
                              }}
                              className={`w-full text-left rounded px-1.5 py-0.5 text-[10px] font-medium truncate border transition-colors ${
                                sess.completed
                                  ? 'bg-subtle text-ink-muted line-through border-line'
                                  : 'bg-surface text-ink-primary border-line hover:border-accent'
                              }`}
                              style={{ borderLeftWidth: '3px', borderLeftColor: color }}
                            >
                              {sess.startTime.replace(':00 ', '')} {sess.topicTitle}
                            </button>
                          );
                        })}
                        {cellSessions.length > 3 && (
                          <button
                            type="button"
                            onClick={() => {
                              setAnchorDate(cell.dateStr);
                              setViewMode('day');
                            }}
                            className="text-[10px] font-medium text-accent hover:underline pl-1"
                          >
                            +{cellSessions.length - 3} more
                          </button>
                        )}
                      </div>
                    </DroppableDayContainer>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* AGENDA VIEW */}
        {viewMode === 'agenda' && (
          <div className="space-y-4">
            {Object.keys(sessionsByDate).length === 0 ? (
              <div className="rounded-xl border border-line bg-surface p-8 text-center text-xs text-ink-secondary">
                No sessions match your search filter.
              </div>
            ) : (
              Object.entries(sessionsByDate)
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([dateStr, sessionList]) => {
                  const dateObj = new Date(dateStr + 'T00:00:00');
                  const formattedDate = dateObj.toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'short',
                    day: 'numeric',
                  });
                  const dateTotalMins = sessionList.reduce(
                    (acc, s) => acc + s.durationMinutes,
                    0
                  );

                  return (
                    <div
                      key={dateStr}
                      className="rounded-xl border border-line bg-surface shadow-card overflow-hidden print-break-inside-avoid"
                    >
                      <div className="flex items-center justify-between bg-subtle/50 px-5 py-3 border-b border-line">
                        <div className="flex items-center gap-2">
                          <CalendarIcon className="h-4 w-4 text-accent" />
                          <h3 className="font-display text-sm font-semibold text-ink-primary">
                            {formattedDate}
                          </h3>
                          <span className="text-xs text-ink-muted tabular-nums">
                            {dateStr}
                          </span>
                        </div>
                        <span className="text-xs font-medium text-ink-secondary tabular-nums">
                          {sessionList.length}{' '}
                          {sessionList.length === 1 ? 'session' : 'sessions'} ·{' '}
                          {(dateTotalMins / 60).toFixed(1)}h
                        </span>
                      </div>

                      <div className="divide-y divide-line">
                        {sessionList.map((session) => {
                          const color =
                            subjectColorMap.get(session.subjectId) || '#526B85';
                          return (
                            <div
                              key={session.id}
                              className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 ${
                                session.completed ? 'bg-subtle/40' : 'hover:bg-subtle/20'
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
                                    session.completed ? 'Mark incomplete' : 'Mark complete'
                                  }
                                >
                                  {session.completed && (
                                    <Check className="h-3 w-3 stroke-[2.5]" />
                                  )}
                                </button>

                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span
                                      className={`text-[13px] font-semibold ${
                                        session.completed
                                          ? 'line-through text-ink-muted'
                                          : 'text-ink-primary'
                                      }`}
                                    >
                                      {session.topicTitle}
                                    </span>
                                    <Badge type="focus" value={session.focusType} />
                                  </div>
                                  <div className="mt-1 flex flex-wrap items-center gap-2.5 text-xs text-ink-secondary">
                                    <span className="inline-flex items-center gap-1.5 font-medium text-ink-primary">
                                      <span
                                        className="h-2 w-2 rounded-full"
                                        style={{ backgroundColor: color }}
                                      />
                                      {session.subjectName}
                                    </span>
                                    <span>·</span>
                                    <span className="tabular-nums">
                                      {session.startTime} – {session.endTime} (
                                      {session.durationMinutes}m)
                                    </span>
                                  </div>
                                  {session.notes && (
                                    <p className="mt-1.5 text-xs text-ink-secondary">
                                      {session.notes}
                                    </p>
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center gap-1 self-end sm:self-center no-print">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingSession(session);
                                    setIsSessionModalOpen(true);
                                  }}
                                  className="rounded-md p-1.5 text-ink-muted hover:bg-subtle hover:text-ink-primary"
                                  aria-label="Edit session"
                                >
                                  <Edit2 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeletingSessionId(session.id)}
                                  className="rounded-md p-1.5 text-ink-muted hover:bg-status-danger-bg hover:text-status-danger"
                                  aria-label="Delete session"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        )}
      </DndContext>

      {/* Modals */}
      <SessionModal
        isOpen={isSessionModalOpen}
        onClose={() => setIsSessionModalOpen(false)}
        onSave={onSaveSession}
        subjects={subjects}
        editingSession={editingSession}
        defaultDate={modalDefaultDate}
      />

      <ConfirmModal
        isOpen={deletingSessionId !== null}
        onClose={() => setDeletingSessionId(null)}
        onConfirm={() => {
          if (deletingSessionId) onDeleteSession(deletingSessionId);
          setDeletingSessionId(null);
        }}
        title="Delete Study Session"
        message="Remove this study session from your active schedule? Your underlying subject and topic data will remain intact."
        confirmLabel="Delete Session"
        isDanger={true}
      />
    </div>
  );
};
