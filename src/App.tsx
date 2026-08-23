import React, { useState, useEffect, useCallback } from 'react';
import {
  ActiveTab,
  Subject,
  Topic,
  UserSettings,
  StudyPlan,
  AIAnalysisReport
} from './types';
import {
  getStoredSubjects,
  saveStoredSubjects,
  getStoredTopics,
  saveStoredTopics,
  getStoredSettings,
  saveStoredSettings,
  getStoredStudyPlan,
  saveStoredStudyPlan,
  resetAllData
} from './services/storage';
import { aiService } from './services/aiService';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { DashboardView } from './components/dashboard/DashboardView';
import { PlannerView } from './components/planner/PlannerView';
import { SubjectsView } from './components/subjects/SubjectsView';
import { SettingsView } from './components/settings/SettingsView';
import { PlanGeneratorModal } from './components/planner/PlanGeneratorModal';
import { SubjectModal } from './components/subjects/SubjectModal';
import { TopicModal } from './components/subjects/TopicModal';
import { ConfirmModal } from './components/common/ConfirmModal';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [subjects, setSubjects] = useState<Subject[]>(() => getStoredSubjects());
  const [topics, setTopics] = useState<Topic[]>(() => getStoredTopics());
  const [settings, setSettings] = useState<UserSettings>(() => getStoredSettings());
  const [plan, setPlan] = useState<StudyPlan | null>(() => getStoredStudyPlan());
  const [analysisReport, setAnalysisReport] = useState<AIAnalysisReport | null>(null);

  // Modals state
  const [isMobileNavOpen, setIsMobileNavOpen] = useState<boolean>(false);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState<boolean>(false);

  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState<boolean>(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);

  const [isTopicModalOpen, setIsTopicModalOpen] = useState<boolean>(false);
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null);
  const [topicDefaultSubjectId, setTopicDefaultSubjectId] = useState<string>('');

  const [deletingSubjectId, setDeletingSubjectId] = useState<string | null>(null);
  const [deletingTopicId, setDeletingTopicId] = useState<string | null>(null);

  // Re-run AI workload diagnostic analysis whenever topics or settings change
  const refreshAnalysis = useCallback(async () => {
    try {
      const report = await aiService.analyzeWorkload(topics, subjects, settings);
      setAnalysisReport(report);
    } catch (err) {
      console.error('Failed to run AI workload analysis:', err);
    }
  }, [topics, subjects, settings]);

  useEffect(() => {
    refreshAnalysis();
  }, [refreshAnalysis]);

  // Sync state changes to storage
  const updateSubjects = (newSubjects: Subject[]) => {
    setSubjects(newSubjects);
    saveStoredSubjects(newSubjects);
  };

  const updateTopics = (newTopics: Topic[]) => {
    setTopics(newTopics);
    saveStoredTopics(newTopics);
  };

  const updateSettings = (newSettings: UserSettings) => {
    setSettings(newSettings);
    saveStoredSettings(newSettings);
  };

  const updatePlan = (newPlan: StudyPlan | null) => {
    setPlan(newPlan);
    saveStoredStudyPlan(newPlan);
  };

  // Plan generation handler
  const handleGeneratePlan = async (days: number, customHours?: number) => {
    const activeSettings = customHours ? { ...settings, dailyStudyHours: customHours } : settings;
    const generated = await aiService.generateStudyPlan(topics, subjects, activeSettings, days);
    updatePlan(generated);
  };

  // Toggle session completion in plan
  const handleToggleSessionComplete = (sessionId: string) => {
    if (!plan) return;
    const updatedSessions = plan.sessions.map((s) => {
      if (s.id === sessionId) {
        return { ...s, completed: !s.completed };
      }
      return s;
    });
    updatePlan({ ...plan, sessions: updatedSessions });
  };

  // Toggle topic completion & resync active plan sessions
  const handleToggleTopicComplete = (topicId: string) => {
    const updatedTopics = topics.map((t) => {
      if (t.id === topicId) {
        return { ...t, completed: !t.completed };
      }
      return t;
    });
    updateTopics(updatedTopics);

    // If active plan has sessions for this topic, toggle them
    if (plan) {
      const targetTopic = updatedTopics.find((t) => t.id === topicId);
      if (targetTopic) {
        const updatedSessions = plan.sessions.map((s) => {
          if (s.topicId === topicId) {
            return { ...s, completed: targetTopic.completed };
          }
          return s;
        });
        updatePlan({ ...plan, sessions: updatedSessions });
      }
    }
  };

  // Subject Save
  const handleSaveSubject = (subjectData: Omit<Subject, 'id' | 'createdAt'>, editingId?: string) => {
    if (editingId) {
      const updated = subjects.map((s) => (s.id === editingId ? { ...s, ...subjectData } : s));
      updateSubjects(updated);
    } else {
      const newSubject: Subject = {
        id: `sub-${Date.now()}`,
        ...subjectData,
        createdAt: new Date().toISOString()
      };
      updateSubjects([...subjects, newSubject]);
    }
  };

  // Delete Subject
  const handleConfirmDeleteSubject = () => {
    if (!deletingSubjectId) return;
    const updatedSubjects = subjects.filter((s) => s.id !== deletingSubjectId);
    const updatedTopics = topics.filter((t) => t.subjectId !== deletingSubjectId);
    updateSubjects(updatedSubjects);
    updateTopics(updatedTopics);

    if (plan) {
      const updatedSessions = plan.sessions.filter((s) => s.subjectId !== deletingSubjectId);
      updatePlan({ ...plan, sessions: updatedSessions });
    }
    setDeletingSubjectId(null);
  };

  // Topic Save
  const handleSaveTopic = (topicData: Omit<Topic, 'id' | 'createdAt'>, editingId?: string) => {
    if (editingId) {
      const updated = topics.map((t) => (t.id === editingId ? { ...t, ...topicData } : t));
      updateTopics(updated);
    } else {
      const newTopic: Topic = {
        id: `top-${Date.now()}`,
        ...topicData,
        createdAt: new Date().toISOString()
      };
      updateTopics([...topics, newTopic]);
    }
  };

  // Delete Topic
  const handleConfirmDeleteTopic = () => {
    if (!deletingTopicId) return;
    const updatedTopics = topics.filter((t) => t.id !== deletingTopicId);
    updateTopics(updatedTopics);

    if (plan) {
      const updatedSessions = plan.sessions.filter((s) => s.topicId !== deletingTopicId);
      updatePlan({ ...plan, sessions: updatedSessions });
    }
    setDeletingTopicId(null);
  };

  // Data Reset & Restore
  const handleResetData = () => {
    const reset = resetAllData();
    setSubjects(reset.subjects);
    setTopics(reset.topics);
    setSettings(reset.settings);
    setPlan(null);
  };

  const handleImportData = (data: { subjects: Subject[]; topics: Topic[]; settings?: UserSettings }) => {
    if (data.subjects) updateSubjects(data.subjects);
    if (data.topics) updateTopics(data.topics);
    if (data.settings) updateSettings(data.settings);
    updatePlan(null);
  };

  const pendingTopicsCount = topics.filter((t) => !t.completed).length;

  return (
    <div className="min-h-full bg-slate-50 flex flex-col lg:flex-row">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isMobileOpen={isMobileNavOpen}
        onCloseMobile={() => setIsMobileNavOpen(false)}
        pendingTopicsCount={pendingTopicsCount}
      />

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        <Header
          activeTab={activeTab}
          onOpenMobileMenu={() => setIsMobileNavOpen(true)}
          onQuickAddTopic={() => {
            setEditingTopic(null);
            setIsTopicModalOpen(true);
          }}
          onQuickGeneratePlan={() => setIsGenerateModalOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 max-w-7xl mx-auto w-full">
          {activeTab === 'dashboard' && (
            <DashboardView
              subjects={subjects}
              topics={topics}
              settings={settings}
              plan={plan}
              analysisReport={analysisReport}
              onToggleSessionComplete={handleToggleSessionComplete}
              onGoToPlanner={() => setActiveTab('planner')}
              onGeneratePlan={() => setIsGenerateModalOpen(true)}
              onRefreshAnalysis={refreshAnalysis}
              onAddTopic={() => {
                setEditingTopic(null);
                setIsTopicModalOpen(true);
              }}
              onAddSubject={() => {
                setEditingSubject(null);
                setIsSubjectModalOpen(true);
              }}
            />
          )}

          {activeTab === 'planner' && (
            <PlannerView
              plan={plan}
              subjects={subjects}
              onOpenGenerateModal={() => setIsGenerateModalOpen(true)}
              onToggleSessionComplete={handleToggleSessionComplete}
              onClearPlan={() => updatePlan(null)}
            />
          )}

          {activeTab === 'subjects' && (
            <SubjectsView
              subjects={subjects}
              topics={topics}
              onOpenSubjectModal={(subject) => {
                setEditingSubject(subject || null);
                setIsSubjectModalOpen(true);
              }}
              onDeleteSubject={(subId) => setDeletingSubjectId(subId)}
              onOpenTopicModal={(topic, subId) => {
                setEditingTopic(topic || null);
                setTopicDefaultSubjectId(subId || '');
                setIsTopicModalOpen(true);
              }}
              onDeleteTopic={(topicId) => setDeletingTopicId(topicId)}
              onToggleTopicComplete={handleToggleTopicComplete}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              settings={settings}
              onSaveSettings={updateSettings}
              onResetData={handleResetData}
              subjects={subjects}
              topics={topics}
              plan={plan}
              onImportData={handleImportData}
            />
          )}
        </main>
      </div>

      {/* Modals & Dialogs */}
      <PlanGeneratorModal
        isOpen={isGenerateModalOpen}
        onClose={() => setIsGenerateModalOpen(false)}
        onGenerate={handleGeneratePlan}
        settings={settings}
        pendingTopicsCount={pendingTopicsCount}
      />

      <SubjectModal
        isOpen={isSubjectModalOpen}
        onClose={() => setIsSubjectModalOpen(false)}
        onSave={handleSaveSubject}
        editingSubject={editingSubject}
      />

      <TopicModal
        isOpen={isTopicModalOpen}
        onClose={() => setIsTopicModalOpen(false)}
        onSave={handleSaveTopic}
        subjects={subjects}
        editingTopic={editingTopic}
        defaultSubjectId={topicDefaultSubjectId}
      />

      <ConfirmModal
        isOpen={deletingSubjectId !== null}
        onClose={() => setDeletingSubjectId(null)}
        onConfirm={handleConfirmDeleteSubject}
        title="Delete Subject"
        message="Are you sure you want to delete this subject? All associated study topics and scheduled sessions will be permanently removed."
        confirmLabel="Delete Subject"
        isDanger={true}
      />

      <ConfirmModal
        isOpen={deletingTopicId !== null}
        onClose={() => setDeletingTopicId(null)}
        onConfirm={handleConfirmDeleteTopic}
        title="Delete Topic"
        message="Are you sure you want to delete this topic from your study plan?"
        confirmLabel="Delete Topic"
        isDanger={true}
      />
    </div>
  );
};

export default App;
