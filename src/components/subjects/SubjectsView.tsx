import React, { useState } from 'react';
import {
  BookOpen,
  Plus,
  Edit2,
  Trash2,
  Check,
  Clock,
  Calendar as CalendarIcon,
  Search,
} from 'lucide-react';
import { Subject, Topic } from '../../types';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { EmptyState } from '../common/EmptyState';

interface SubjectsViewProps {
  subjects: Subject[];
  topics: Topic[];
  onOpenSubjectModal: (subject?: Subject) => void;
  onDeleteSubject: (subjectId: string) => void;
  onOpenTopicModal: (topic?: Topic, subjectId?: string) => void;
  onDeleteTopic: (topicId: string) => void;
  onToggleTopicComplete: (topicId: string) => void;
}

export const SubjectsView: React.FC<SubjectsViewProps> = ({
  subjects,
  topics,
  onOpenSubjectModal,
  onDeleteSubject,
  onOpenTopicModal,
  onDeleteTopic,
  onToggleTopicComplete,
}) => {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const todayStr = new Date().toISOString().split('T')[0];

  const filteredTopics = topics.filter((topic) => {
    if (selectedSubjectId !== 'all' && topic.subjectId !== selectedSubjectId) return false;
    if (difficultyFilter !== 'all' && topic.difficulty !== difficultyFilter) return false;
    if (priorityFilter !== 'all' && topic.priority !== priorityFilter) return false;
    if (statusFilter === 'pending' && topic.completed) return false;
    if (statusFilter === 'completed' && !topic.completed) return false;
    if (
      searchQuery !== '' &&
      !topic.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !topic.notes.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const subjectMap = new Map<string, Subject>();
  subjects.forEach((s) => subjectMap.set(s.id, s));

  const selectClass =
    'h-8 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink-primary focus:border-accent focus:outline-none';

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-bold text-ink-primary">
            Course Subjects & Study Topics
          </h2>
          <p className="text-xs text-ink-secondary tabular-nums">
            {subjects.length} {subjects.length === 1 ? 'subject' : 'subjects'} ·{' '}
            {topics.length} total {topics.length === 1 ? 'topic' : 'topics'}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => onOpenSubjectModal()}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Subject</span>
          </Button>

          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => onOpenTopicModal(undefined, selectedSubjectId !== 'all' ? selectedSubjectId : undefined)}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Topic</span>
          </Button>
        </div>
      </div>

      {/* Subjects Grid */}
      {subjects.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No Subjects Created"
          description="Add your first course subject (e.g. Calculus II, Computer Science) to organize study topics and deadlines."
          actionLabel="Add Subject"
          onAction={() => onOpenSubjectModal()}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {subjects.map((subject) => {
            const subTopics = topics.filter((t) => t.subjectId === subject.id);
            const completedCount = subTopics.filter((t) => t.completed).length;
            const pendingCount = subTopics.length - completedCount;
            const totalHours = subTopics.reduce((acc, t) => acc + t.estimatedHours, 0);
            const progress =
              subTopics.length > 0 ? Math.round((completedCount / subTopics.length) * 100) : 0;
            const isSelected = selectedSubjectId === subject.id;

            return (
              <div
                key={subject.id}
                onClick={() =>
                  setSelectedSubjectId(isSelected ? 'all' : subject.id)
                }
                className={`group relative flex cursor-pointer flex-col justify-between rounded-xl border p-4 transition-all shadow-card ${
                  isSelected
                    ? 'border-accent bg-accent-soft/60 ring-1 ring-accent/40'
                    : 'border-line bg-surface hover:border-accent/40'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: subject.color || '#526B85' }}
                      />
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                        {subject.targetGrade ? `Target ${subject.targetGrade}` : 'Course'}
                      </span>
                    </div>

                    <div
                      className="flex items-center gap-0.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => onOpenSubjectModal(subject)}
                        className="rounded p-1 text-ink-muted hover:bg-subtle hover:text-ink-primary"
                        title="Edit Subject"
                        aria-label="Edit Subject"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSubject(subject.id)}
                        className="rounded p-1 text-ink-muted hover:bg-status-danger-bg hover:text-status-danger"
                        title="Delete Subject"
                        aria-label="Delete Subject"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="mt-2.5 font-display text-sm font-bold text-ink-primary line-clamp-1">
                    {subject.name}
                  </h3>
                  {subject.description && (
                    <p className="mt-1 text-xs text-ink-secondary line-clamp-2 leading-relaxed">
                      {subject.description}
                    </p>
                  )}
                </div>

                <div className="mt-4 space-y-2">
                  <div className="h-1 w-full overflow-hidden rounded-full bg-subtle">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${progress}%`,
                        backgroundColor: subject.color || '#526B85',
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-ink-secondary tabular-nums">
                    <span>
                      {pendingCount} pending / {subTopics.length}
                    </span>
                    <span className="font-semibold text-ink-primary">{totalHours}h</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Filter & Topics List */}
      <div className="rounded-xl border border-line bg-surface shadow-card overflow-hidden">
        <div className="border-b border-line px-5 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h3 className="font-display text-sm font-semibold text-ink-primary">
              Study Topics
            </h3>
            <span className="rounded bg-subtle px-2 py-0.5 text-[11px] font-semibold text-ink-secondary tabular-nums">
              {filteredTopics.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-56">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-ink-muted" />
              <input
                type="text"
                placeholder="Search topics or notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-8 w-full rounded-lg border border-line bg-surface pl-8 pr-3 text-xs text-ink-primary placeholder:text-ink-muted focus:border-accent focus:outline-none"
              />
            </div>

            <select
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(e.target.value)}
              className={selectClass}
            >
              <option value="all">All Subjects</option>
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                </option>
              ))}
            </select>

            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className={selectClass}
            >
              <option value="all">All Difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className={selectClass}
            >
              <option value="all">All Priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={selectClass}
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        {filteredTopics.length === 0 ? (
          <div className="py-12 text-center text-xs text-ink-secondary">
            No topics match your current filters.
          </div>
        ) : (
          <div className="divide-y divide-line">
            {filteredTopics.map((topic) => {
              const subject = subjectMap.get(topic.subjectId);
              const isOverdue = !topic.completed && topic.deadline < todayStr;
              const diffDays = Math.ceil(
                (new Date(topic.deadline).getTime() - new Date(todayStr).getTime()) /
                  (1000 * 3600 * 24)
              );
              const isUrgent = !topic.completed && !isOverdue && diffDays <= 3;

              return (
                <div
                  key={topic.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 transition-colors ${
                    topic.completed ? 'bg-subtle/40' : 'hover:bg-subtle/30'
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => onToggleTopicComplete(topic.id)}
                      className={`mt-0.5 flex h-[18px] w-[18px] flex-shrink-0 items-center justify-center rounded border transition-colors ${
                        topic.completed
                          ? 'border-status-success bg-status-success text-white'
                          : 'border-line bg-surface hover:border-accent'
                      }`}
                      aria-label={
                        topic.completed ? 'Mark topic pending' : 'Mark topic complete'
                      }
                    >
                      {topic.completed && <Check className="h-3 w-3 stroke-[2.5]" />}
                    </button>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[13px] font-semibold ${
                            topic.completed
                              ? 'line-through text-ink-muted'
                              : 'text-ink-primary'
                          }`}
                        >
                          {topic.title}
                        </span>
                        <Badge type="difficulty" value={topic.difficulty} />
                        <Badge type="priority" value={topic.priority} />
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-ink-secondary">
                        {subject && (
                          <Badge label={subject.name} color={subject.color} />
                        )}
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock className="h-3.5 w-3.5 text-ink-muted" />
                          {topic.estimatedHours}h est.
                        </span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <CalendarIcon className="h-3.5 w-3.5 text-ink-muted" />
                          <span
                            className={
                              isOverdue
                                ? 'font-semibold text-status-danger'
                                : isUrgent
                                ? 'font-semibold text-status-warning'
                                : 'text-ink-secondary'
                            }
                          >
                            Due {topic.deadline}
                            {isOverdue ? ' (Overdue)' : isUrgent ? ' (Soon)' : ''}
                          </span>
                        </span>
                      </div>

                      {topic.notes && (
                        <p className="mt-1.5 text-xs text-ink-secondary max-w-2xl line-clamp-2 leading-relaxed">
                          {topic.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 self-end sm:self-center flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenTopicModal(topic)}
                      className="rounded-md p-1.5 text-ink-muted hover:bg-subtle hover:text-ink-primary transition-colors"
                      title="Edit Topic"
                      aria-label="Edit Topic"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTopic(topic.id)}
                      className="rounded-md p-1.5 text-ink-muted hover:bg-status-danger-bg hover:text-status-danger transition-colors"
                      title="Delete Topic"
                      aria-label="Delete Topic"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
