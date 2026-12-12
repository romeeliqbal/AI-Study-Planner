import React, { useState, useEffect } from 'react';
import { UserSettings, Subject, Topic, StudyPlan } from '../../types';
import {
  Clock,
  Key,
  Database,
  RotateCcw,
  Download,
  Upload,
  ShieldCheck,
  Check,
  Sun,
  Moon,
} from 'lucide-react';
import { Button } from '../common/Button';
import { ConfirmModal } from '../common/ConfirmModal';

interface SettingsViewProps {
  settings: UserSettings;
  onSaveSettings: (newSettings: UserSettings) => void;
  onResetData: () => void;
  subjects: Subject[];
  topics: Topic[];
  plan: StudyPlan | null;
  onImportData: (data: {
    subjects: Subject[];
    topics: Topic[];
    settings?: UserSettings;
  }) => void;
  onNotify?: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onSaveSettings,
  onResetData,
  subjects,
  topics,
  plan,
  onImportData,
  onNotify,
}) => {
  const [formData, setFormData] = useState<UserSettings>({ ...settings });
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState<boolean>(false);

  useEffect(() => {
    setFormData({ ...settings });
  }, [settings]);

  const handleChange = <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(formData);
    setSavedSuccess(true);
    onNotify?.('success', 'Preferences saved.');
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleExportData = () => {
    const dataToExport = {
      exportDate: new Date().toISOString(),
      subjects,
      topics,
      settings: formData,
      plan,
    };
    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `studyflow-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify?.('success', 'Backup exported as JSON.');
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.subjects && parsed.topics) {
          onImportData(parsed);
          onNotify?.('success', 'Backup restored successfully.');
        } else {
          onNotify?.('error', 'Invalid backup file structure.');
        }
      } catch {
        onNotify?.('error', 'Failed to parse backup JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const inputClass =
    'w-full rounded-lg border border-line bg-surface px-3 py-2 text-[13px] text-ink-primary focus:border-accent focus:outline-none';
  const labelClass =
    'block text-[11px] font-semibold uppercase tracking-wider text-ink-secondary mb-1.5';

  return (
    <div className="max-w-3xl space-y-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Study Capacity & Cadence */}
        <div className="rounded-xl border border-line bg-surface p-6 shadow-card">
          <div className="flex items-center gap-2.5 border-b border-line pb-4 mb-5">
            <Clock className="h-4 w-4 text-accent" />
            <div>
              <h2 className="font-display text-sm font-semibold text-ink-primary">
                Study Capacity & Cadence
              </h2>
              <p className="text-xs text-ink-secondary">
                Default daily limits and session intervals used when generating schedules.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={labelClass}>Daily Study Capacity (Hours)</label>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min="1"
                  max="12"
                  step="0.5"
                  value={formData.dailyStudyHours}
                  onChange={(e) =>
                    handleChange('dailyStudyHours', parseFloat(e.target.value) || 1)
                  }
                  className="w-24 rounded-lg border border-line bg-surface px-3 py-2 text-[13px] text-ink-primary tabular-nums focus:border-accent focus:outline-none"
                />
                <span className="text-xs text-ink-secondary">hours per day</span>
              </div>
            </div>

            <div>
              <label className={labelClass}>Preferred Peak Study Time</label>
              <select
                value={formData.preferredTime}
                onChange={(e) => handleChange('preferredTime', e.target.value as any)}
                className={inputClass}
              >
                <option value="morning">Morning (Starts 9:00 AM)</option>
                <option value="afternoon">Afternoon (Starts 1:00 PM)</option>
                <option value="evening">Evening (Starts 5:00 PM)</option>
                <option value="flexible">Flexible / Balanced</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Focus Session Block</label>
              <select
                value={formData.sessionLengthMinutes}
                onChange={(e) =>
                  handleChange('sessionLengthMinutes', parseInt(e.target.value, 10))
                }
                className={inputClass}
              >
                <option value={30}>30 Minutes (Short Sprint)</option>
                <option value={45}>45 Minutes (Recommended Pomodoro)</option>
                <option value={60}>60 Minutes (Standard Hour)</option>
                <option value={90}>90 Minutes (Deep Work)</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Rest Break Duration</label>
              <select
                value={formData.breakLengthMinutes}
                onChange={(e) =>
                  handleChange('breakLengthMinutes', parseInt(e.target.value, 10))
                }
                className={inputClass}
              >
                <option value={10}>10 Minutes</option>
                <option value={15}>15 Minutes</option>
                <option value={20}>20 Minutes</option>
              </select>
            </div>
          </div>
        </div>

        {/* Appearance */}
        <div className="rounded-xl border border-line bg-surface p-6 shadow-card">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-semibold text-ink-primary">
                Interface Theme
              </h2>
              <p className="text-xs text-ink-secondary">
                Light workspace is default; switch to dark mode if preferred.
              </p>
            </div>

            <div className="inline-flex rounded-lg border border-line bg-subtle p-0.5">
              <button
                type="button"
                onClick={() => handleChange('theme', 'light')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  (formData.theme || 'light') === 'light'
                    ? 'bg-surface text-ink-primary shadow-card'
                    : 'text-ink-secondary hover:text-ink-primary'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                <span>Light</span>
              </button>
              <button
                type="button"
                onClick={() => handleChange('theme', 'dark')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  formData.theme === 'dark'
                    ? 'bg-surface text-ink-primary shadow-card'
                    : 'text-ink-secondary hover:text-ink-primary'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                <span>Dark</span>
              </button>
            </div>
          </div>
        </div>

        {/* AI Engine & API Settings */}
        <div className="rounded-xl border border-line bg-surface p-6 shadow-card">
          <div className="flex items-center gap-2.5 border-b border-line pb-4 mb-5">
            <Key className="h-4 w-4 text-accent" />
            <div>
              <h2 className="font-display text-sm font-semibold text-ink-primary">
                AI Engine & API Configuration
              </h2>
              <p className="text-xs text-ink-secondary">
                Select how study plans are generated.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  id: 'smart-local',
                  title: 'Built-in Server Engine',
                  desc: 'Uses the configured StudyFlow backend.',
                },
                {
                  id: 'openai',
                  title: 'OpenAI GPT-4o',
                  desc: 'Requires custom OpenAI API key.',
                },
                {
                  id: 'gemini',
                  title: 'Google Gemini',
                  desc: 'Requires custom Gemini API key.',
                },
              ].map((option) => {
                const selected = formData.aiModel === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => handleChange('aiModel', option.id as any)}
                    className={`flex flex-col p-3.5 text-left rounded-lg border transition-all ${
                      selected
                        ? 'border-accent bg-accent-soft text-ink-primary'
                        : 'border-line bg-surface hover:bg-subtle/60 text-ink-secondary'
                    }`}
                  >
                    <span className="text-xs font-semibold text-ink-primary">
                      {option.title}
                    </span>
                    <span className="text-[11px] text-ink-secondary mt-1">
                      {option.desc}
                    </span>
                  </button>
                );
              })}
            </div>

            {formData.aiModel !== 'smart-local' && (
              <div>
                <label className={labelClass}>Custom API Key</label>
                <input
                  type="password"
                  placeholder="sk-..."
                  value={formData.apiKey}
                  onChange={(e) => handleChange('apiKey', e.target.value)}
                  className={inputClass}
                />
                <div className="mt-2 flex items-center gap-1.5 text-xs text-ink-secondary">
                  <ShieldCheck className="h-3.5 w-3.5 text-status-success" />
                  <span>
                    Saved exclusively in local browser storage and never uploaded.
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button type="submit" variant="primary" size="md">
            {savedSuccess && <Check className="h-3.5 w-3.5" />}
            <span>{savedSuccess ? 'Preferences Saved' : 'Save Preferences'}</span>
          </Button>
        </div>
      </form>

      {/* Backup & Data Management */}
      <div className="rounded-xl border border-line bg-surface p-6 shadow-card">
        <div className="flex items-center gap-2.5 border-b border-line pb-4 mb-5">
          <Database className="h-4 w-4 text-accent" />
          <div>
            <h2 className="font-display text-sm font-semibold text-ink-primary">
              Backup & Data Management
            </h2>
            <p className="text-xs text-ink-secondary">
              Export or restore your subjects, topics, settings, and active study plan.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" variant="secondary" size="sm" onClick={handleExportData}>
            <Download className="h-3.5 w-3.5" />
            <span>Export JSON Backup</span>
          </Button>

          <label className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 text-xs font-medium text-ink-primary shadow-card hover:bg-subtle cursor-pointer transition-colors">
            <Upload className="h-3.5 w-3.5" />
            <span>Restore Backup</span>
            <input type="file" accept=".json" onChange={handleFileImport} className="hidden" />
          </label>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setIsResetModalOpen(true)}
            className="text-status-danger hover:bg-status-danger-bg"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Sample Data</span>
          </Button>
        </div>
      </div>

      <ConfirmModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        onConfirm={() => {
          onResetData();
          onNotify?.('info', 'Workspace reset to sample data.');
        }}
        title="Reset Sample Data"
        message="This will replace all current subjects, topics, settings, and active study plans with the default sample dataset. Continue?"
        confirmLabel="Reset Data"
        isDanger={true}
      />
    </div>
  );
};
