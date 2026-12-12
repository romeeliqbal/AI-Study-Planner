import React, { useState, useEffect, useCallback } from 'react';
import { MotionConfig, AnimatePresence, motion } from 'motion/react';
import {
  ActiveTab,
  Subject,
  Topic,
  UserSettings,
  StudyPlan,
  PlanSession,
  AIAnalysisReport,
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
  resetAllData,
} from './services/storage';
import { aiService } from './services/aiService';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { DashboardView } from './components/dashboard/DashboardView';
import { PlannerView } from './components/planner/PlannerView';
import { SubjectsView } from './components/subjects/SubjectsView';
import { AnalyticsView } from './components/analytics/AnalyticsView';
import { SettingsView } from './components/settings/SettingsView';
import { PlanGeneratorModal } from './components/planner/PlanGeneratorModal';
import { SubjectModal } from './components/subjects/SubjectModal';
import { TopicModal } from './components/subjects/TopicModal';
import { ConfirmModal } from './components/common/ConfirmModal';
import { ToastContainer, ToastMessage } from './components/common/Toast';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [subjects, setSubjects] = useState<Subject[]>(() => getStoredSubjects());
  const [topics, setTopics] = useState<Topic[]>(() => getStoredTopics());
  const [settings, setSettings] = useState<UserSettings>(() => getStoredSettings());
  const [plan, setPlan] = useState<StudyPlan | null>(() => getStoredStudyPlan());
  const [analysisReport, setAnalysisReport] = useState<AIAnalysisReport | null>(null);

  // Layout & UI state
  const [isMobileNavOpen, setIsMobileNavOpen] = useState<boolean>(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Modals state
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState<boolean>(false);
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState<boolean>(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [isTopicModalOpen, setIsTopicModalOpen] = useState<boolean>(false);
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null);
  const [topicDefaultSubjectId, setTopicDefaultSubjectId] = useState<string>('');
  const [deletingSubjectId, setDeletingSubjectId] = useState<string | null>(null);
  const [deletingTopicId, setDeletingTopicId] = useState<string | null>(null);

  const theme: 'light' | 'dark' = settings.theme === 'dark' ? 'dark' : 'light';

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const notify = useCallback((type: ToastMessage['type'], message: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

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

  const handleToggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    updateSettings({ ...settings, theme: nextTheme });
  };

  // Plan generation handler
  const handleGeneratePlan = async (days: number, customHours?: number) => {
    const activeSettings = customHours
      ? { ...settings, dailyStudyHours: customHours }
      : settings;
    const generated = await aiService.generateStudyPlan(
      topics,
      subjects,
      activeSettings,
      days
    );
    updatePlan(generated);
    notify('success', `Study plan generated (${generated.totalSessions} sessions).`);
    setActiveTab('planner');
  };

  // Toggle session completion in plan
  const handleToggleSessionComplete = (sessionId: string) => {
    if (!plan) return;
    const updatedSessions = plan.sessions.map((s) =>
      s.id === sessionId ? { ...s, completed: !s.completed } : s
    );
    updatePlan({ ...plan, sessions: updatedSessions });
  };

  // Save (add or edit) a session in the plan
  const handleSaveSession = (
    sessionData: Omit<PlanSession, 'id'>,
    editingId?: string
  ) => {
    if (!plan) {
      const newSession: PlanSession = {
        id: `sess-${Date.now()}`,
        ...sessionData,
      };
      const newPlan: StudyPlan = {
        id: `plan-custom-${Date.now()}`,
        generatedAt: new Date().toISOString(),
        startDate: sessionData.date,
        endDate: sessionData.date,
        totalSessions: 1,
        totalHours: Number((sessionData.durationMinutes / 60).toFixed(1)),
        sessions: [newSession],
        summary: 'Custom study schedule.',
        recommendations: ['Stay consistent with your scheduled blocks.'],
      };
      updatePlan(newPlan);
      notify('success', 'Study session added.');
      return;
    }

    let updatedSessions: PlanSession[];
    if (editingId) {
      updatedSessions = plan.sessions.map((s) =>
        s.id === editingId ? { ...s, ...sessionData } : s
      );
      notify('success', 'Study session updated.');
    } else {
      const newSession: PlanSession = {
        id: `sess-${Date.now()}`,
        ...sessionData,
      };
      updatedSessions = [...plan.sessions, newSession];
      notify('success', 'Study session added.');
    }

    const totalMinutes = updatedSessions.reduce(
      (acc, s) => acc + s.durationMinutes,
      0
    );
    const dates = updatedSessions.map((s) => s.date).sort();
    updatePlan({
      ...plan,
      sessions: updatedSessions,
      totalSessions: updatedSessions.length,
      totalHours: Number((totalMinutes / 60).toFixed(1)),
      startDate: dates[0] || plan.startDate,
      endDate: dates[dates.length - 1] || plan.endDate,
    });
  };

  // Delete a session from the plan
  const handleDeleteSession = (sessionId: string) => {
    if (!plan) return;
    const updatedSessions = plan.sessions.filter((s) => s.id !== sessionId);
    const totalMinutes = updatedSessions.reduce(
      (acc, s) => acc + s.durationMinutes,
      0
    );
    updatePlan({
      ...plan,
      sessions: updatedSessions,
      totalSessions: updatedSessions.length,
      totalHours: Number((totalMinutes / 60).toFixed(1)),
    });
    notify('info', 'Study session removed.');
  };

  // Drag-and-drop move session to another date
  const handleMoveSessionDate = (sessionId: string, newDate: string) => {
    if (!plan) return;
    const updatedSessions = plan.sessions.map((s) =>
      s.id === sessionId ? { ...s, date: newDate } : s
    );
    const dates = updatedSessions.map((s) => s.date).sort();
    updatePlan({
      ...plan,
      sessions: updatedSessions,
      startDate: dates[0] || plan.startDate,
      endDate: dates[dates.length - 1] || plan.endDate,
    });
    notify('success', `Session rescheduled to ${newDate}.`);
  };

  // Toggle topic completion & resync active plan sessions
  const handleToggleTopicComplete = (topicId: string) => {
    const updatedTopics = topics.map((t) =>
      t.id === topicId ? { ...t, completed: !t.completed } : t
    );
    updateTopics(updatedTopics);

    if (plan) {
      const targetTopic = updatedTopics.find((t) => t.id === topicId);
      if (targetTopic) {
        const updatedSessions = plan.sessions.map((s) =>
          s.topicId === topicId ? { ...s, completed: targetTopic.completed } : s
        );
        updatePlan({ ...plan, sessions: updatedSessions });
      }
    }
  };

  // Subject Save
  const handleSaveSubject = (
    subjectData: Omit<Subject, 'id' | 'createdAt'>,
    editingId?: string
  ) => {
    if (editingId) {
      const updated = subjects.map((s) =>
        s.id === editingId ? { ...s, ...subjectData } : s
      );
      updateSubjects(updated);
      notify('success', 'Subject updated.');
    } else {
      const newSubject: Subject = {
        id: `sub-${Date.now()}`,
        ...subjectData,
        createdAt: new Date().toISOString(),
      };
      updateSubjects([...subjects, newSubject]);
      notify('success', 'Subject created.');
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
      const updatedSessions = plan.sessions.filter(
        (s) => s.subjectId !== deletingSubjectId
      );
      updatePlan({ ...plan, sessions: updatedSessions });
    }
    setDeletingSubjectId(null);
    notify('info', 'Subject and related topics deleted.');
  };

  // Topic Save
  const handleSaveTopic = (
    topicData: Omit<Topic, 'id' | 'createdAt'>,
    editingId?: string
  ) => {
    if (editingId) {
      const updated = topics.map((t) =>
        t.id === editingId ? { ...t, ...topicData } : t
      );
      updateTopics(updated);
      notify('success', 'Topic updated.');
    } else {
      const newTopic: Topic = {
        id: `top-${Date.now()}`,
        ...topicData,
        createdAt: new Date().toISOString(),
      };
      updateTopics([...topics, newTopic]);
      notify('success', 'Topic added.');
    }
  };

  // Delete Topic
  const handleConfirmDeleteTopic = () => {
    if (!deletingTopicId) return;
    const updatedTopics = topics.filter((t) => t.id !== deletingTopicId);
    updateTopics(updatedTopics);

    if (plan) {
      const updatedSessions = plan.sessions.filter(
        (s) => s.topicId !== deletingTopicId
      );
      updatePlan({ ...plan, sessions: updatedSessions });
    }
    setDeletingTopicId(null);
    notify('info', 'Topic deleted.');
  };

  // Data Reset & Restore
  const handleResetData = () => {
    const reset = resetAllData();
    setSubjects(reset.subjects);
    setTopics(reset.topics);
    setSettings(reset.settings);
    setPlan(null);
  };

  const handleImportData = (data: {
    subjects: Subject[];
    topics: Topic[];
    settings?: UserSettings;
  }) => {
    if (data.subjects) updateSubjects(data.subjects);
    if (data.topics) updateTopics(data.topics);
    if (data.settings) updateSettings(data.settings);
    updatePlan(null);
  };

  const pendingTopicsCount = topics.filter((t) => !t.completed).length;
  const plannedSessionsCount = plan ? plan.sessions.filter((s) => !s.completed).length : 0;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-full bg-canvas flex flex-col lg:flex-row">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isMobileOpen={isMobileNavOpen}
          onCloseMobile={() => setIsMobileNavOpen(false)}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
          pendingTopicsCount={pendingTopicsCount}
          plannedSessionsCount={plannedSessionsCount}
        />

        <div
          className={`flex-1 flex flex-col min-h-screen transition-[padding] duration-200 ${
            isSidebarCollapsed ? 'lg:pl-[68px]' : 'lg:pl-60'
          }`}
        >
          <Header
            activeTab={activeTab}
            onOpenMobileMenu={() => setIsMobileNavOpen(true)}
            onQuickAddTopic={() => {
              setEditingTopic(null);
              setTopicDefaultSubjectId('');
              setIsTopicModalOpen(true);
            }}
            onQuickGeneratePlan={() => setIsGenerateModalOpen(true)}
            theme={theme}
            onToggleTheme={handleToggleTheme}
          />

          <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1400px] mx-auto w-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
              >
                {activeTab === 'dashboard' && (
                  <DashboardView
                    subjects={subjects}
                    topics={topics}
                    settings={settings}
                    plan={plan}
                    analysisReport={analysisReport}
                    onToggleSessionComplete={handleToggleSessionComplete}
                    onGoToPlanner={() => setActiveTab('planner')}
                    onGoToSubjects={() => setActiveTab('subjects')}
                    onAddTopic={() => {
                      setEditingTopic(null);
                      setTopicDefaultSubjectId('');
                      setIsTopicModalOpen(true);
                    }}
                    onGeneratePlan={() => setIsGenerateModalOpen(true)}
                    onRefreshAnalysis={refreshAnalysis}
                  />
                )}

                {activeTab === 'planner' && (
                  <PlannerView
                    plan={plan}
                    subjects={subjects}
                    onOpenGenerateModal={() => setIsGenerateModalOpen(true)}
                    onToggleSessionComplete={handleToggleSessionComplete}
                    onSaveSession={handleSaveSession}
                    onDeleteSession={handleDeleteSession}
                    onMoveSessionDate={handleMoveSessionDate}
                    onClearPlan={() => {
                      updatePlan(null);
                      notify('info', 'Active study plan cleared.');
                    }}
                    onNotify={notify}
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

                {activeTab === 'analytics' && (
                  <AnalyticsView
                    subjects={subjects}
                    topics={topics}
                    plan={plan}
                    analysisReport={analysisReport}
                    onGeneratePlan={() => setIsGenerateModalOpen(true)}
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
                    onNotify={notify}
                  />
                )}
              </motion.div>
            </AnimatePresence>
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

        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </div>
    </MotionConfig>
  );
};

export default App;
