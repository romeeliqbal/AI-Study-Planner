import React, { useState } from 'react';
import {
  BookOpen,
  Plus,
  Edit2,
  Trash2,
  CheckSquare,
  Square,
  Clock,
  Calendar as CalendarIcon,
  Search,
  Filter,
  AlertCircle
} from 'lucide-react';
import { Subject, Topic, Difficulty, Priority } from '../../types';
import { Badge } from '../common/Badge';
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
  onToggleTopicComplete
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

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-900">Manage Course Subjects & Topics</h2>
          <p className="text-xs text-slate-500">
            {subjects.length} subjects • {topics.length} total topics listed
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={() => onOpenSubjectModal()}
            className="inline-flex items-center space-x-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <Plus className="h-4 w-4 text-slate-500" />
            <span>New Subject</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenTopicModal()}
            className="inline-flex items-center space-x-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <Plus className="h-4 w-4 text-indigo-200" />
            <span>New Topic</span>
          </button>
        </div>
      </div>

      {/* Subjects Overview Grid */}
      {subjects.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No Subjects Created"
          description="Add your first course subject (e.g. Mathematics, History, Physics) to start organizing study topics."
          actionLabel="Add Subject"
          onAction={() => onOpenSubjectModal()}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {subjects.map((subject) => {
            const subTopics = topics.filter((t) => t.subjectId === subject.id);
            const pendingCount = subTopics.filter((t) => !t.completed).length;
            const totalHours = subTopics.reduce((acc, t) => acc + t.estimatedHours, 0);

            return (
              <div
                key={subject.id}
                className={`relative flex flex-col justify-between rounded-xl border p-4 transition-all ${
                  selectedSubjectId === subject.id
                    ? 'border-indigo-600 bg-indigo-50/30 ring-1 ring-indigo-600'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span
                        className="h-3 w-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: subject.color || '#4f46e5' }}
                      />
                      <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                        {subject.targetGrade ? `Target: ${subject.targetGrade}` : 'Subject'}
                      </span>
                    </div>

                    <div className="flex items-center space-x-1">
                      <button
                        type="button"
                        onClick={() => onOpenSubjectModal(subject)}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 focus:outline-none"
                        title="Edit Subject"
                        aria-label="Edit Subject"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSubject(subject.id)}
                        className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 focus:outline-none"
                        title="Delete Subject"
                        aria-label="Delete Subject"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="mt-2 text-base font-bold text-slate-900 line-clamp-1">{subject.name}</h3>
                  {subject.description && (
                    <p className="mt-1 text-xs text-slate-500 line-clamp-2">{subject.description}</p>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>{pendingCount} pending / {subTopics.length} total</span>
                  <span className="font-medium text-slate-700">{totalHours}h workload</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Filter and Search Toolbar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search topics by title or notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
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
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="all">All Difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="all">All Priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending Only</option>
              <option value="completed">Completed Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Topics List Table / Cards */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Study Topics List ({filteredTopics.length})</h3>
        </div>

        {filteredTopics.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500">
            No topics match the selected criteria.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredTopics.map((topic) => {
              const subject = subjectMap.get(topic.subjectId);
              const isOverdue = !topic.completed && topic.deadline < todayStr;
              const diffDays = Math.ceil((new Date(topic.deadline).getTime() - new Date(todayStr).getTime()) / (1000 * 3600 * 24));
              const isUrgent = !topic.completed && !isOverdue && diffDays <= 3;

              return (
                <div
                  key={topic.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 transition-colors ${
                    topic.completed ? 'bg-slate-50/60' : 'bg-white hover:bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-start space-x-3.5">
                    <button
                      type="button"
                      onClick={() => onToggleTopicComplete(topic.id)}
                      className="mt-1 text-slate-400 hover:text-indigo-600 focus:outline-none"
                      aria-label={topic.completed ? 'Mark topic pending' : 'Mark topic complete'}
                    >
                      {topic.completed ? (
                        <CheckSquare className="h-5 w-5 text-emerald-600" />
                      ) : (
                        <Square className="h-5 w-5 text-slate-300" />
                      )}
                    </button>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-sm font-semibold ${
                            topic.completed ? 'line-through text-slate-500' : 'text-slate-900'
                          }`}
                        >
                          {topic.title}
                        </span>
                        <Badge type="difficulty" value={topic.difficulty} />
                        <Badge type="priority" value={topic.priority} />
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                        {subject && (
                          <span
                            className="font-semibold text-xs px-2 py-0.5 rounded"
                            style={{
                              backgroundColor: `${subject.color || '#4f46e5'}15`,
                              color: subject.color || '#4f46e5'
                            }}
                          >
                            {subject.name}
                          </span>
                        )}
                        <span className="flex items-center space-x-1">
                          <Clock className="h-3.5 w-3.5" />
                          <span>{topic.estimatedHours}h est.</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <CalendarIcon className="h-3.5 w-3.5" />
                          <span
                            className={
                              isOverdue
                                ? 'font-bold text-rose-600'
                                : isUrgent
                                ? 'font-semibold text-amber-600'
                                : 'text-slate-600'
                            }
                          >
                            Due {topic.deadline} {isOverdue ? '(Overdue)' : isUrgent ? '(Soon)' : ''}
                          </span>
                        </span>
                      </div>

                      {topic.notes && (
                        <p className="mt-1.5 text-xs text-slate-500 italic max-w-2xl line-clamp-2">
                          {topic.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 sm:mt-0 flex items-center space-x-2 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => onOpenTopicModal(topic)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 focus:outline-none"
                      title="Edit Topic"
                      aria-label="Edit Topic"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTopic(topic.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 focus:outline-none"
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
