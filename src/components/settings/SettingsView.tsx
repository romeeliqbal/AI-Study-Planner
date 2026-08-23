import React, { useState } from 'react';
import { UserSettings, Subject, Topic, StudyPlan } from '../../types';
import {
  Clock,
  Sliders,
  Key,
  Database,
  RotateCcw,
  Download,
  Upload,
  ShieldCheck,
  Check
} from 'lucide-react';

interface SettingsViewProps {
  settings: UserSettings;
  onSaveSettings: (newSettings: UserSettings) => void;
  onResetData: () => void;
  subjects: Subject[];
  topics: Topic[];
  plan: StudyPlan | null;
  onImportData: (data: { subjects: Subject[]; topics: Topic[]; settings?: UserSettings }) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onSaveSettings,
  onResetData,
  subjects,
  topics,
  plan,
  onImportData
}) => {
  const [formData, setFormData] = useState<UserSettings>({ ...settings });
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  const handleChange = <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(formData);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleExportData = () => {
    const dataToExport = {
      exportDate: new Date().toISOString(),
      subjects,
      topics,
      settings: formData,
      plan
    };
    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `studyflow-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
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
          alert('Backup restored successfully!');
        } else {
          alert('Invalid backup file structure.');
        }
      } catch (err) {
        alert('Failed to parse backup JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Study Preferences Card */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-4 mb-5">
            <Clock className="h-5 w-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">Study Capacity & Preferences</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Daily Hours */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2">
                Available Daily Study Capacity
              </label>
              <div className="flex items-center space-x-3">
                <input
                  type="number"
                  min="1"
                  max="12"
                  step="0.5"
                  value={formData.dailyStudyHours}
                  onChange={(e) => handleChange('dailyStudyHours', parseFloat(e.target.value) || 1)}
                  className="w-24 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
                <span className="text-sm text-slate-600">hours per day</span>
              </div>
              <p className="mt-1 text-xs text-slate-500">Maximum study time allocated when generating schedules.</p>
            </div>

            {/* Preferred Study Time */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2">
                Preferred Peak Study Time
              </label>
              <select
                value={formData.preferredTime}
                onChange={(e) => handleChange('preferredTime', e.target.value as any)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              >
                <option value="morning">Morning (Starts 9:00 AM)</option>
                <option value="afternoon">Afternoon (Starts 1:00 PM)</option>
                <option value="evening">Evening (Starts 5:00 PM)</option>
                <option value="flexible">Flexible / Balanced</option>
              </select>
            </div>

            {/* Session Block Duration */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2">
                Focus Session Block
              </label>
              <select
                value={formData.sessionLengthMinutes}
                onChange={(e) => handleChange('sessionLengthMinutes', parseInt(e.target.value, 10))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              >
                <option value={30}>30 Minutes (Short Sprint)</option>
                <option value={45}>45 Minutes (Recommended Pomodoro)</option>
                <option value={60}>60 Minutes (Standard Hour)</option>
                <option value={90}>90 Minutes (Deep Work)</option>
              </select>
            </div>

            {/* Break Length */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2">
                Rest Break Duration
              </label>
              <select
                value={formData.breakLengthMinutes}
                onChange={(e) => handleChange('breakLengthMinutes', parseInt(e.target.value, 10))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              >
                <option value={10}>10 Minutes</option>
                <option value={15}>15 Minutes</option>
                <option value={20}>20 Minutes</option>
              </select>
            </div>
          </div>
        </div>

        {/* AI Model & API Key Configuration */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-4 mb-5">
            <Key className="h-5 w-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">AI Intelligence Engine & API Settings</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2">
                AI Engine Mode
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  {
                    id: 'smart-local',
                    title: 'Smart Engine (Built-in)',
                    desc: 'No API key needed. Runs 100% locally in browser.'
                  },
                  {
                    id: 'openai',
                    title: 'OpenAI GPT-4o',
                    desc: 'Requires custom OpenAI API key.'
                  },
                  {
                    id: 'gemini',
                    title: 'Google Gemini',
                    desc: 'Requires custom Gemini API key.'
                  }
                ].map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => handleChange('aiModel', option.id as any)}
                    className={`flex flex-col p-3.5 text-left rounded-lg border transition-all ${
                      formData.aiModel === option.id
                        ? 'border-indigo-600 bg-indigo-50/40 text-indigo-900 ring-1 ring-indigo-600'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span className="text-xs font-bold">{option.title}</span>
                    <span className="text-[11px] text-slate-500 mt-1">{option.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {formData.aiModel !== 'smart-local' && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                  Custom API Key
                </label>
                <input
                  type="password"
                  placeholder="sk-..."
                  value={formData.apiKey}
                  onChange={(e) => handleChange('apiKey', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
                <div className="mt-2 flex items-center space-x-1.5 text-xs text-slate-500">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  <span>Your API key is saved exclusively in local browser storage and never uploaded anywhere.</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Save Settings Button */}
        <div className="flex items-center space-x-3">
          <button
            type="submit"
            className="inline-flex items-center space-x-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {savedSuccess && <Check className="h-4 w-4 text-emerald-300" />}
            <span>{savedSuccess ? 'Settings Saved!' : 'Save Preferences'}</span>
          </button>
        </div>
      </form>

      {/* Data Management Section */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center space-x-2 border-b border-slate-100 pb-4 mb-5">
          <Database className="h-5 w-5 text-indigo-600" />
          <h2 className="text-base font-bold text-slate-900">Backup & Data Management</h2>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={handleExportData}
            className="inline-flex items-center space-x-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 focus:outline-none"
          >
            <Download className="h-4 w-4 text-slate-500" />
            <span>Export Backup (JSON)</span>
          </button>

          <label className="inline-flex items-center space-x-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer">
            <Upload className="h-4 w-4 text-slate-500" />
            <span>Restore Backup</span>
            <input type="file" accept=".json" onChange={handleFileImport} className="hidden" />
          </label>

          <button
            type="button"
            onClick={onResetData}
            className="inline-flex items-center space-x-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-medium text-rose-700 hover:bg-rose-100 focus:outline-none"
          >
            <RotateCcw className="h-4 w-4 text-rose-600" />
            <span>Reset Sample Data</span>
          </button>
        </div>
      </div>
    </div>
  );
};
