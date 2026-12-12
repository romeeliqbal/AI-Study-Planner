import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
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
  defaultSubjectId,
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
        notes: notes.trim(),
      },
      editingTopic ? editingTopic.id : undefined
    );
    onClose();
  };

  const inputClass =
    'w-full rounded-lg border border-line bg-surface px-3 py-2 text-[13px] text-ink-primary placeholder:text-ink-muted focus:border-accent focus:outline-none';
  const labelClass =
    'block text-[11px] font-semibold uppercase tracking-wider text-ink-secondary mb-1.5';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingTopic ? 'Edit Study Topic' : 'Add Study Topic'}
      subtitle="Define scope, difficulty, priority, and target deadline."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg bg-status-danger-bg px-3 py-2.5 text-xs font-medium text-status-danger">
            {error}
          </div>
        )}

        <div>
          <label className={labelClass}>Topic Title *</label>
          <input
            type="text"
            placeholder="e.g. Binary Search Trees, Nucleophilic Substitution"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputClass}
            autoFocus
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Subject *</label>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className={inputClass}
            >
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Target Deadline *</label>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className={labelClass}>Difficulty</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as Difficulty)}
              className={inputClass}
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className={inputClass}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Est. Hours</label>
            <input
              type="number"
              min="0.5"
              step="0.5"
              value={estimatedHours}
              onChange={(e) => setEstimatedHours(parseFloat(e.target.value) || 1)}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>Notes & Key Concepts (Optional)</label>
          <textarea
            rows={2}
            placeholder="Important formulas, textbook chapters, or focus areas..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-4 border-t border-line">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {editingTopic ? 'Update Topic' : 'Create Topic'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
