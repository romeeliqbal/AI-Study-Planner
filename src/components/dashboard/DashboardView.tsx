import React from 'react';
import { MetricsOverview } from './MetricsOverview';
import { TodaySchedule } from './TodaySchedule';
import { AIInsightsCard } from './AIInsightsCard';
import { Subject, Topic, UserSettings, StudyPlan, AIAnalysisReport } from '../../types';

interface DashboardViewProps {
  subjects: Subject[];
  topics: Topic[];
  settings: UserSettings;
  plan: StudyPlan | null;
  analysisReport: AIAnalysisReport | null;
  onToggleSessionComplete: (sessionId: string) => void;
  onGoToPlanner: () => void;
  onGeneratePlan: () => void;
  onRefreshAnalysis: () => void;
  onAddTopic: () => void;
  onAddSubject: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  subjects,
  topics,
  settings,
  plan,
  analysisReport,
  onToggleSessionComplete,
  onGoToPlanner,
  onGeneratePlan,
  onRefreshAnalysis,
  onAddTopic,
  onAddSubject
}) => {
  return (
    <div className="space-y-6">
      {/* Top Metrics Overview Cards */}
      <MetricsOverview
        subjects={subjects}
        topics={topics}
        settings={settings}
        plan={plan}
      />

      {/* Main Section: Schedule & AI Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <TodaySchedule
            plan={plan}
            onToggleSessionComplete={onToggleSessionComplete}
            onGoToPlanner={onGoToPlanner}
            onGeneratePlan={onGeneratePlan}
          />
        </div>

        <div className="lg:col-span-2">
          <AIInsightsCard
            report={analysisReport}
            onRefreshAnalysis={onRefreshAnalysis}
            onGeneratePlan={onGeneratePlan}
          />
        </div>
      </div>
    </div>
  );
};
