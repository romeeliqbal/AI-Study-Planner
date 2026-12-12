import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Subject } from '../../types';

interface SubjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (subjectData: Omit<Subject, 'id' | 'createdAt'>, editingId?: string) => void;
  editingSubject?: Subject | null;
}

const COLOR_OPTIONS = [
  '#526B85', // Slate Blue
  '#4F46E5', // Indigo
  '#2563EB', // Cobalt
  '#0D9488', // Teal
  '#2A7254', // Forest Green
  '#D97706', // Amber
  '#B44141', // Crimson
  '#7C3AED', // Violet
];

export const SubjectModal: React.FC<SubjectModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingSubject,
}) => {
  const [name, setName] = useState<string>('');
  const [color, setColor] = useState<string>('#526B85');
  const [targetGrade, setTargetGrade] = useState<string>('A');
  const [description, setDescription] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (editingSubject) {
      setName(editingSubject.name);
      setColor(editingSubject.color || '#526B85');
      setTargetGrade(editingSubject.targetGrade || 'A');
      setDescription(editingSubject.description || '');
    } else {
      setName('');
      setColor('#526B85');
      setTargetGrade('A');
      setDescription('');
    }
    setError('');
  }, [editingSubject, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Subject name is required.');
      return;
    }
    onSave(
      {
        name: name.trim(),
        color,
        targetGrade: targetGrade.trim(),
        description: description.trim(),
      },
      editingSubject ? editingSubject.id : undefined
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
      title={editingSubject ? 'Edit Subject' : 'Add Subject'}
      subtitle="Organize your coursework with a distinct color tag."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg bg-status-danger-bg px-3 py-2.5 text-xs font-medium text-status-danger">
            {error}
          </div>
        )}

        <div>
          <label className={labelClass}>Subject Name *</label>
          <input
            type="text"
            placeholder="e.g. Organic Chemistry, Computer Science 101"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
            autoFocus
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Target Grade</label>
            <input
              type="text"
              placeholder="e.g. A, A+, Pass"
              value={targetGrade}
              onChange={(e) => setTargetGrade(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Color Tag</label>
            <div className="flex flex-wrap items-center gap-2 pt-1.5">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`h-6 w-6 rounded-full transition-transform ${
                    color === c
                      ? 'ring-2 ring-accent ring-offset-2 ring-offset-surface scale-110'
                      : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: c }}
                  aria-label={`Select color ${c}`}
                />
              ))}
            </div>
          </div>
        </div>

        <div>
          <label className={labelClass}>Description (Optional)</label>
          <textarea
            rows={2}
            placeholder="Brief course description or syllabus notes..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-4 border-t border-line">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {editingSubject ? 'Update Subject' : 'Create Subject'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
