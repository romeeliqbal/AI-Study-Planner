import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { PlanSession, Subject, FocusType } from '../../types';

interface SessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (sessionData: Omit<PlanSession, 'id'>, editingId?: string) => void;
  subjects: Subject[];
  editingSession?: PlanSession | null;
  defaultDate?: string;
}

export const SessionModal: React.FC<SessionModalProps> = ({
  isOpen,
  onClose,
  onSave,
  subjects,
  editingSession,
  defaultDate,
}) => {
  const [topicTitle, setTopicTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('09:00 AM');
  const [endTime, setEndTime] = useState('09:45 AM');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [focusType, setFocusType] = useState<FocusType>('concept');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingSession) {
      setTopicTitle(editingSession.topicTitle);
      setSubjectId(editingSession.subjectId || subjects[0]?.id || '');
      setDate(editingSession.date);
      setStartTime(editingSession.startTime);
      setEndTime(editingSession.endTime);
      setDurationMinutes(editingSession.durationMinutes);
      setFocusType(editingSession.focusType);
      setNotes(editingSession.notes || '');
    } else {
      setTopicTitle('');
      setSubjectId(subjects[0]?.id || '');
      setDate(defaultDate || new Date().toISOString().split('T')[0]);
      setStartTime('09:00 AM');
      setEndTime('09:45 AM');
      setDurationMinutes(45);
      setFocusType('concept');
      setNotes('');
    }
    setError('');
  }, [editingSession, isOpen, subjects, defaultDate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicTitle.trim()) {
      setError('Session topic title is required.');
      return;
    }
    if (!date) {
      setError('Please select a date.');
      return;
    }
    if (durationMinutes <= 0) {
      setError('Duration must be greater than 0 minutes.');
      return;
    }

    const matchedSubject = subjects.find((s) => s.id === subjectId);

    onSave(
      {
        date,
        startTime: startTime.trim() || '09:00 AM',
        endTime: endTime.trim() || '09:45 AM',
        topicId: editingSession?.topicId || `custom-${Date.now()}`,
        topicTitle: topicTitle.trim(),
        subjectId: matchedSubject?.id || subjectId || 'general',
        subjectName: matchedSubject?.name || editingSession?.subjectName || 'General',
        durationMinutes,
        completed: editingSession ? editingSession.completed : false,
        focusType,
        notes: notes.trim(),
      },
      editingSession?.id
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
      title={editingSession ? 'Edit Study Session' : 'Add Study Session'}
      subtitle="Schedule or adjust a study block on your calendar."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg bg-status-danger-bg px-3 py-2.5 text-xs font-medium text-status-danger">
            {error}
          </div>
        )}

        <div>
          <label className={labelClass}>Topic / Session Title *</label>
          <input
            type="text"
            value={topicTitle}
            onChange={(e) => setTopicTitle(e.target.value)}
            placeholder="e.g. Review AVL Tree Rotations"
            className={inputClass}
            autoFocus
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Subject</label>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className={inputClass}
            >
              {subjects.length === 0 && <option value="general">General</option>}
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Date *</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className={labelClass}>Start Time</label>
            <input
              type="text"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              placeholder="09:00 AM"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>End Time</label>
            <input
              type="text"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              placeholder="09:45 AM"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Minutes</label>
            <input
              type="number"
              min="10"
              max="360"
              step="5"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(parseInt(e.target.value, 10) || 45)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Focus Type</label>
            <select
              value={focusType}
              onChange={(e) => setFocusType(e.target.value as FocusType)}
              className={inputClass}
            >
              <option value="concept">Concept</option>
              <option value="practice">Practice</option>
              <option value="review">Review</option>
            </select>
          </div>
        </div>

        <div>
          <label className={labelClass}>Session Notes (Optional)</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Goals, chapters, or problem sets for this session..."
            className={inputClass}
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-4 border-t border-line">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {editingSession ? 'Save Changes' : 'Add Session'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
