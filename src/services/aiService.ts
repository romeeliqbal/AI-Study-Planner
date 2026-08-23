import { Subject, Topic, UserSettings, StudyPlan, AIAnalysisReport } from '../types';

export class AIService {
  /**
   * Generates a structured multi-day study plan via Gemini API backend endpoint (/api/generate-plan).
   */
  public async generateStudyPlan(
    topics: Topic[],
    subjects: Subject[],
    settings: UserSettings,
    daysToPlan: number = 7
  ): Promise<StudyPlan> {
    // 1. Client-side data validation
    if (!subjects || subjects.length === 0) {
      throw new Error('Please add course subjects before generating an AI plan.');
    }

    if (!topics || topics.length === 0) {
      throw new Error('Please add study topics before generating an AI plan.');
    }

    const pendingTopics = topics.filter((t) => !t.completed);
    if (pendingTopics.length === 0) {
      throw new Error('All topics are marked as completed. Add a new topic to generate an AI study plan.');
    }

    try {
      // 2. Call backend server endpoint
      const response = await fetch('/api/generate-plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          subjects,
          topics,
          settings,
          availableHours: settings.dailyStudyHours,
          notes: `Preferred time: ${settings.preferredTime}`,
          daysToPlan
        })
      });

      const data = await response.json().catch(() => null);

      if (!response.ok || !data || data.success === false) {
        const fallbackMsg = "We couldn't generate your study plan right now. Your study information is still saved.";
        const errorMsg = data?.error?.message || fallbackMsg;
        throw new Error(errorMsg);
      }

      if (!data.plan || !Array.isArray(data.plan.sessions)) {
        throw new Error("We couldn't generate your study plan right now. Your study information is still saved.");
      }

      return data.plan as StudyPlan;
    } catch (err: any) {
      console.error('Error in aiService.generateStudyPlan:', err);

      if (err instanceof TypeError && err.message.includes('fetch')) {
        throw new Error("Unable to connect to backend server. Your study information is still saved.");
      }

      throw new Error(err.message || "We couldn't generate your study plan right now. Your study information is still saved.");
    }
  }

  /**
   * Analyzes workload distribution, urgency risks, and provides study insights.
   */
  public async analyzeWorkload(
    topics: Topic[],
    subjects: Subject[],
    settings: UserSettings
  ): Promise<AIAnalysisReport> {
    const todayStr = new Date().toISOString().split('T')[0];

    const incompleteTopics = topics.filter((t) => !t.completed);
    const overallWorkloadHours = incompleteTopics.reduce((acc, t) => acc + t.estimatedHours, 0);

    const availableCapacityHours = settings.dailyStudyHours * 7;

    let overdueCount = 0;
    let urgentCount = 0;

    incompleteTopics.forEach((t) => {
      if (t.deadline < todayStr) {
        overdueCount++;
      } else {
        const diffDays = Math.ceil((new Date(t.deadline).getTime() - new Date(todayStr).getTime()) / (1000 * 3600 * 24));
        if (diffDays <= 3) {
          urgentCount++;
        }
      }
    });

    const subjectDistribution = subjects
      .map((sub) => {
        const subTopics = incompleteTopics.filter((t) => t.subjectId === sub.id);
        const hours = subTopics.reduce((acc, t) => acc + t.estimatedHours, 0);
        return {
          subjectId: sub.id,
          subjectName: sub.name,
          color: sub.color,
          topicCount: subTopics.length,
          hours
        };
      })
      .filter((item) => item.topicCount > 0 || item.hours > 0);

    const insights: string[] = [];

    if (overdueCount > 0) {
      insights.push(`🚨 You have ${overdueCount} overdue topic(s). Prioritize completing these immediately.`);
    }

    if (urgentCount > 0) {
      insights.push(`⚠️ ${urgentCount} topic(s) have deadlines approaching within the next 3 days.`);
    }

    if (overallWorkloadHours > availableCapacityHours) {
      const deficit = (overallWorkloadHours - availableCapacityHours).toFixed(1);
      insights.push(
        `⚖️ Your current pending workload (${overallWorkloadHours}h) exceeds your 7-day capacity (${availableCapacityHours}h) by ${deficit}h. Consider increasing daily study hours or extending deadlines.`
      );
    } else {
      const margin = (availableCapacityHours - overallWorkloadHours).toFixed(1);
      insights.push(
        `✅ Workload is manageable! You have a buffer of ${margin} hours available over the next 7 days.`
      );
    }

    const hardTopics = incompleteTopics.filter((t) => t.difficulty === 'hard');
    if (hardTopics.length > 0) {
      insights.push(
        `🧠 ${hardTopics.length} hard topic(s) detected. We recommend breaking them into focused 45-minute Pomodoro blocks with regular breaks.`
      );
    }

    let studyStrategy = 'Standard balanced distribution across subjects.';
    if (overdueCount > 0 || urgentCount > 0) {
      studyStrategy =
        'Urgency-First Strategy: Focus 70% of available time on immediate deadlines before tackling longer-term topics.';
    } else if (hardTopics.length > 0) {
      studyStrategy =
        'Deep Work Strategy: Schedule demanding topics during your peak energy hours with interval breaks.';
    } else {
      studyStrategy =
        'Steady Maintenance Strategy: Maintain consistency across all subjects with spaced repetition reviews.';
    }

    return {
      overallWorkloadHours,
      availableCapacityHours,
      overdueCount,
      urgentCount,
      subjectDistribution,
      insights,
      studyStrategy
    };
  }
}

export const aiService = new AIService();
