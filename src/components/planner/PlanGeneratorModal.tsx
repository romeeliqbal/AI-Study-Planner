import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { CalendarPlus, AlertCircle, RefreshCw } from 'lucide-react';
import { UserSettings } from '../../types';

interface PlanGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (days: number, customHours?: number) => Promise<void>;
  settings: UserSettings;
  pendingTopicsCount: number;
}

export const PlanGeneratorModal: React.FC<PlanGeneratorModalProps> = ({
  isOpen,
  onClose,
  onGenerate,
  settings,
  pendingTopicsCount,
}) => {
  const [days, setDays] = useState<number>(7);
  const [customHours, setCustomHours] = useState<number>(settings.dailyStudyHours);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg(null);
    setIsGenerating(true);
    try {
      await onGenerate(days, customHours);
      onClose();
    } catch (err: any) {
      console.error('Plan generation failed:', err);
      setErrorMsg(
        err.message || 'Failed to generate study plan via Gemini API. Please try again.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Generate Study Plan"
      subtitle={`Constructs a structured schedule across ${pendingTopicsCount} pending ${
        pendingTopicsCount === 1 ? 'topic' : 'topics'
      }.`}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {errorMsg && (
          <div className="rounded-lg bg-status-danger-bg p-3.5 border border-status-danger/20 text-status-danger text-xs flex flex-col gap-2.5">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
              <div className="flex-1 font-medium leading-relaxed">{errorMsg}</div>
            </div>
            <div className="flex justify-end">
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={() => handleSubmit()}
                disabled={isGenerating}
              >
                <RefreshCw className={`h-3 w-3 ${isGenerating ? 'animate-spin' : ''}`} />
                <span>Retry Request</span>
              </Button>
            </div>
          </div>
        )}

        {/* Planning Duration */}
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-ink-secondary mb-2">
            Schedule Horizon
          </label>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: '3 Days', value: 3, desc: 'Short sprint' },
              { label: '7 Days', value: 7, desc: 'Recommended' },
              { label: '14 Days', value: 14, desc: 'Extended' },
            ].map((option) => {
              const selected = days === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  disabled={isGenerating}
                  onClick={() => setDays(option.value)}
                  className={`flex flex-col items-center justify-center rounded-lg border p-3 text-center transition-all ${
                    selected
                      ? 'border-accent bg-accent-soft text-ink-primary'
                      : 'border-line bg-surface text-ink-secondary hover:bg-subtle/60 hover:text-ink-primary'
                  }`}
                >
                  <span className="text-[13px] font-semibold">{option.label}</span>
                  <span className="text-[11px] text-ink-muted mt-0.5">{option.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Daily Study Capacity Override */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
              Daily Study Capacity
            </label>
            <span className="text-xs font-semibold text-accent tabular-nums">
              {customHours} hours / day
            </span>
          </div>
          <input
            type="range"
            min="1"
            max="10"
            step="0.5"
            disabled={isGenerating}
            value={customHours}
            onChange={(e) => setCustomHours(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-subtle rounded-lg appearance-none cursor-pointer accent-[#526B85] disabled:opacity-50"
          />
          <div className="flex justify-between text-[11px] text-ink-muted mt-1.5 tabular-nums">
            <span>1h</span>
            <span>5h</span>
            <span>10h</span>
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-4 border-t border-line">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={isGenerating}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            loading={isGenerating}
            disabled={pendingTopicsCount === 0}
          >
            {!isGenerating && <CalendarPlus className="h-3.5 w-3.5" />}
            <span>{isGenerating ? 'Generating Plan…' : 'Generate Plan'}</span>
          </Button>
        </div>
      </form>
    </Modal>
  );
};
