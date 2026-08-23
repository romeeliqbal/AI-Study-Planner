import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Topic, Subject, Difficulty, Priority } from '../../types';

interface TopicModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (topicData: Omit<Topic, 'id' | 'createdAt'>, editingId?: string) => void;
  subjects: Subject[];
  editingTopic?: Topic | null;
  defaultSubjectId?: string;
}

export const TopicModal: React.FC<TopicModalProps> = ({
  isOpen,
  onClose,
  onSave,
  subjects,
  editingTopic,
  defaultSubjectId
}) => {
  const [title, setTitle] = useState<string>('');
  const [subjectId, setSubjectId] = useState<string>('');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [priority, setPriority] = useState<Priority>('medium');
  const [deadline, setDeadline] = useState<string>('');
  const [estimatedHours, setEstimatedHours] = useState<number>(3);
  const [notes, setNotes] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (editingTopic) {
      setTitle(editingTopic.title);
      setSubjectId(editingTopic.subjectId);
      setDifficulty(editingTopic.difficulty);
      setPriority(editingTopic.priority);
      setDeadline(editingTopic.deadline);
      setEstimatedHours(editingTopic.estimatedHours);
      setNotes(editingTopic.notes || '');
    } else {
      setTitle('');
      setSubjectId(defaultSubjectId || (subjects.length > 0 ? subjects[0].id : ''));
      setDifficulty('medium');
      setPriority('medium');
      // Default deadline = 5 days from now
      const defaultDate = new Date();
      defaultDate.setDate(defaultDate.getDate() + 5);
      setDeadline(defaultDate.toISOString().split('T')[0]);
      setEstimatedHours(3);
      setNotes('');
    }
    setError('');
  }, [editingTopic, isOpen, subjects, defaultSubjectId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Topic title is required.');
      return;
    }
    if (!subjectId) {
      setError('Please select a subject.');
      return;
    }
    if (!deadline) {
      setError('Please set a target deadline.');
      return;
    }
    if (estimatedHours <= 0) {
      setError('Estimated study hours must be greater than 0.');
      return;
    }

    onSave(
      {
        title: title.trim(),
        subjectId,
        difficulty,
        priority,
        deadline,
        estimatedHours,
        completed: editingTopic ? editingTopic.completed : false,
        notes: notes.trim()
      },
      editingTopic ? editingTopic.id : undefined
    );
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingTopic ? 'Edit Study Topic' : 'Add New Study Topic'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg bg-rose-50 p-3 text-xs text-rose-700 font-medium">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
            Topic Title *
          </label>
          <input
            type="text"
            placeholder="e.g. Binary Search Trees, Nucleophilic Substitution"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            autoFocus
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
              Subject *
            </label>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
              Target Deadline *
            </label>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
              Difficulty
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as Difficulty)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
              Est. Hours
            </label>
            <input
              type="number"
              min="0.5"
              step="0.5"
              value={estimatedHours}
              onChange={(e) => setEstimatedHours(parseFloat(e.target.value) || 1)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
            Notes & Key Concepts (Optional)
          </label>
          <textarea
            rows={2}
            placeholder="Important formulas, textbook chapters, or focus areas..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            {editingTopic ? 'Update Topic' : 'Create Topic'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
