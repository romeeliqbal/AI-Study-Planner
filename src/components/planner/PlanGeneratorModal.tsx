import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Sparkles, AlertCircle, RefreshCw, Loader2 } from 'lucide-react';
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
  pendingTopicsCount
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
      setErrorMsg(err.message || 'Failed to generate study plan via Gemini API. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Generate AI Study Plan">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="rounded-lg bg-indigo-50/70 p-3.5 border border-indigo-100 flex items-start space-x-3">
          <Sparkles className="h-5 w-5 text-indigo-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-indigo-950">
            <p className="font-semibold mb-0.5">Gemini AI Study Plan Generator</p>
            <p className="text-indigo-900">
              Analyzes {pendingTopicsCount} pending topics, difficulty ratings, deadlines, and study capacity to construct an optimized schedule.
            </p>
          </div>
        </div>

        {/* Error Alert with Retry button */}
        {errorMsg && (
          <div className="rounded-lg bg-rose-50 p-4 border border-rose-200 text-rose-800 text-xs flex flex-col gap-2">
            <div className="flex items-start space-x-2">
              <AlertCircle className="h-4 w-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1 font-medium">{errorMsg}</div>
            </div>
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => handleSubmit()}
                disabled={isGenerating}
                className="inline-flex items-center space-x-1.5 rounded bg-rose-600 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-700 focus:outline-none disabled:opacity-50"
              >
                <RefreshCw className={`h-3 w-3 ${isGenerating ? 'animate-spin' : ''}`} />
                <span>Retry Gemini Request</span>
              </button>
            </div>
          </div>
        )}

        {/* Planning Duration */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
            Schedule Time Horizon
          </label>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: '3 Days', value: 3, desc: 'Quick sprint' },
              { label: '7 Days', value: 7, desc: 'Recommended' },
              { label: '14 Days', value: 14, desc: 'Long range' }
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                disabled={isGenerating}
                onClick={() => setDays(option.value)}
                className={`flex flex-col items-center justify-center rounded-lg border p-3 text-center transition-all ${
                  days === option.value
                    ? 'border-indigo-600 bg-indigo-50/40 text-indigo-900 ring-1 ring-indigo-600'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span className="text-sm font-semibold">{option.label}</span>
                <span className="text-[11px] text-slate-500 mt-0.5">{option.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Daily Study Capacity Override */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Daily Study Capacity
            </label>
            <span className="text-xs font-bold text-indigo-600">{customHours} hours / day</span>
          </div>
          <input
            type="range"
            min="1"
            max="10"
            step="0.5"
            disabled={isGenerating}
            value={customHours}
            onChange={(e) => setCustomHours(parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 disabled:opacity-50"
          />
          <div className="flex justify-between text-[11px] text-slate-400 mt-1">
            <span>1 hour</span>
            <span>5 hours</span>
            <span>10 hours</span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            disabled={isGenerating}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isGenerating || pendingTopicsCount === 0}
            className="inline-flex items-center space-x-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-white" />
                <span>Generating AI Plan...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 text-indigo-200" />
                <span>Generate AI Study Plan</span>
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
};
