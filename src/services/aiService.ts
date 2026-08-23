import { Subject, Topic, UserSettings, StudyPlan, PlanSession, AIAnalysisReport, FocusType } from '../types';

export class AIService {
  /**
   * Generates a structured multi-day study plan based on student data.
   */
  public async generateStudyPlan(
    topics: Topic[],
    subjects: Subject[],
    settings: UserSettings,
    daysToPlan: number = 7
  ): Promise<StudyPlan> {
    // Artificial slight delay for realistic UI feedback
    await new Promise((resolve) => setTimeout(resolve, 600));

    // If external LLM model configured and key provided, attempt LLM call with fallback
    if ((settings.aiModel === 'openai' || settings.aiModel === 'gemini') && settings.apiKey.trim().length > 0) {
      try {
        const llmPlan = await this.callExternalLLM(topics, subjects, settings, daysToPlan);
        if (llmPlan) return llmPlan;
      } catch (err) {
        console.warn('External LLM failed, falling back to built-in smart engine:', err);
      }
    }

    // Default Smart Algorithmic Generator
    return this.generateSmartLocalPlan(topics, subjects, settings, daysToPlan);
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
    
    // Total study capacity for next 7 days
    const availableCapacityHours = settings.dailyStudyHours * 7;

    // Check overdue and urgent
    let overdueCount = 0;
    let urgentCount = 0;

    incompleteTopics.forEach((t) => {
      if (t.deadline < todayStr) {
        overdueCount++;
      } else {
        const diffDays = this.getDaysDifference(todayStr, t.deadline);
        if (diffDays <= 3) {
          urgentCount++;
        }
      }
    });

    // Subject breakdown
    const subjectDistribution = subjects.map((sub) => {
      const subTopics = incompleteTopics.filter((t) => t.subjectId === sub.id);
      const hours = subTopics.reduce((acc, t) => acc + t.estimatedHours, 0);
      return {
        subjectId: sub.id,
        subjectName: sub.name,
        color: sub.color,
        topicCount: subTopics.length,
        hours
      };
    }).filter(item => item.topicCount > 0 || item.hours > 0);

    // Insights generation
    const insights: string[] = [];

    if (overdueCount > 0) {
      insights.push(`🚨 You have ${overdueCount} overdue topic(s). Prioritize completing these immediately.`);
    }

    if (urgentCount > 0) {
      insights.push(`⚠️ ${urgentCount} topic(s) have deadlines approaching within the next 3 days.`);
    }

    if (overallWorkloadHours > availableCapacityHours) {
      const deficit = (overallWorkloadHours - availableCapacityHours).toFixed(1);
      insights.push(`⚖️ Your current pending workload (${overallWorkloadHours}h) exceeds your 7-day capacity (${availableCapacityHours}h) by ${deficit}h. Consider increasing daily study hours or extending deadlines.`);
    } else {
      const margin = (availableCapacityHours - overallWorkloadHours).toFixed(1);
      insights.push(`✅ Workload is manageable! You have a buffer of ${margin} hours available over the next 7 days.`);
    }

    const hardTopics = incompleteTopics.filter(t => t.difficulty === 'hard');
    if (hardTopics.length > 0) {
      insights.push(`🧠 ${hardTopics.length} hard topic(s) detected. We recommend breaking them into 45-minute Pomodoro blocks with regular breaks.`);
    }

    // Formulate overall strategy text
    let studyStrategy = 'Standard balanced distribution across subjects.';
    if (overdueCount > 0 || urgentCount > 0) {
      studyStrategy = 'Urgency-First Strategy: Focus 70% of available time on immediate deadlines before tackling longer-term topics.';
    } else if (hardTopics.length > 0) {
      studyStrategy = 'Deep Work Strategy: Schedule demanding topics during your peak energy hours with interval breaks.';
    } else {
      studyStrategy = 'Steady Maintenance Strategy: Maintain consistency across all subjects with spaced repetition reviews.';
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

  /**
   * Internal Smart Algorithmic Generator
   */
  private generateSmartLocalPlan(
    topics: Topic[],
    subjects: Subject[],
    settings: UserSettings,
    daysToPlan: number
  ): StudyPlan {
    const today = new Date();
    const startDateStr = today.toISOString().split('T')[0];
    
    const endDateObj = new Date(today);
    endDateObj.setDate(today.getDate() + (daysToPlan - 1));
    const endDateStr = endDateObj.toISOString().split('T')[0];

    const subjectMap = new Map<string, Subject>();
    subjects.forEach((s) => subjectMap.set(s.id, s));

    // Filter incomplete topics
    const activeTopics = topics.filter((t) => !t.completed);

    // Calculate priority score for each topic
    const scoredTopics = activeTopics.map((topic) => {
      let score = 0;
      
      // Urgency score
      const daysLeft = this.getDaysDifference(startDateStr, topic.deadline);
      if (daysLeft <= 0) score += 100; // Overdue
      else if (daysLeft <= 2) score += 60;
      else if (daysLeft <= 5) score += 30;
      else score += 10;

      // Priority score
      if (topic.priority === 'high') score += 40;
      else if (topic.priority === 'medium') score += 25;
      else score += 10;

      // Difficulty score
      if (topic.difficulty === 'hard') score += 20;
      else if (topic.difficulty === 'medium') score += 15;
      else score += 10;

      return { topic, score, remainingHours: topic.estimatedHours };
    });

    // Sort by highest score first
    scoredTopics.sort((a, b) => b.score - a.score);

    const sessions: PlanSession[] = [];
    const sessionLengthMins = settings.sessionLengthMinutes || 45;
    const sessionLengthHours = sessionLengthMins / 60;
    const dailyCapHours = settings.dailyStudyHours || 4;

    // Start time mapping based on preferred time
    const startHour = this.getStartHourForPreference(settings.preferredTime);

    // Iterate day by day
    for (let dayOffset = 0; dayOffset < daysToPlan; dayOffset++) {
      const currentDayObj = new Date(today);
      currentDayObj.setDate(today.getDate() + dayOffset);
      const currentDayStr = currentDayObj.toISOString().split('T')[0];

      let dayAllocatedHours = 0;
      let sessionIndexInDay = 0;

      // Keep scheduling topics into this day until capacity reached
      for (const item of scoredTopics) {
        if (dayAllocatedHours + sessionLengthHours > dailyCapHours) {
          break; // Exceeded daily budget
        }

        if (item.remainingHours <= 0) {
          continue; // Topic fully scheduled
        }

        // Schedule a session block
        const durationMins = Math.min(sessionLengthMins, Math.round(item.remainingHours * 60));
        const durationHours = durationMins / 60;

        // Calculate start and end time string
        const sessionStartTotalMins = (startHour * 60) + (sessionIndexInDay * (sessionLengthMins + (settings.breakLengthMinutes || 15)));
        const startTimeStr = this.formatMinutesToTime(sessionStartTotalMins);
        const endTimeStr = this.formatMinutesToTime(sessionStartTotalMins + durationMins);

        const subject = subjectMap.get(item.topic.subjectId);
        
        // Determine focus type based on remaining hours and difficulty
        let focusType: FocusType = 'concept';
        if (item.remainingHours < item.topic.estimatedHours / 2) {
          focusType = 'practice';
        } else if (item.topic.difficulty === 'easy') {
          focusType = 'review';
        }

        sessions.push({
          id: `sess-${currentDayStr}-${sessionIndexInDay}-${Math.random().toString(36).substring(2, 7)}`,
          date: currentDayStr,
          startTime: startTimeStr,
          endTime: endTimeStr,
          topicId: item.topic.id,
          topicTitle: item.topic.title,
          subjectId: item.topic.subjectId,
          subjectName: subject ? subject.name : 'General',
          durationMinutes: durationMins,
          completed: false,
          focusType,
          notes: item.topic.notes ? `Note: ${item.topic.notes}` : `Focus on ${item.topic.difficulty} difficulty concepts.`
        });

        item.remainingHours -= durationHours;
        dayAllocatedHours += durationHours;
        sessionIndexInDay++;
      }
    }

    const totalSessions = sessions.length;
    const totalMinutes = sessions.reduce((acc, s) => acc + s.durationMinutes, 0);
    const totalHours = Number((totalMinutes / 60).toFixed(1));

    // Recommendations
    const recommendations: string[] = [
      `Plan created for ${daysToPlan} days containing ${totalSessions} sessions (${totalHours} total study hours).`,
      `Sessions are formatted in ${sessionLengthMins}-minute focused intervals with ${settings.breakLengthMinutes || 15}-minute rest breaks.`,
      `Highest urgency topics (${scoredTopics.slice(0, 2).map(t => t.topic.title).join(', ')}) are prioritized at the start of your schedule.`
    ];

    return {
      id: `plan-${Date.now()}`,
      generatedAt: new Date().toISOString(),
      startDate: startDateStr,
      endDate: endDateStr,
      totalSessions,
      totalHours,
      sessions,
      summary: `Automated study schedule optimized for ${dailyCapHours} hours/day with priority weighting on upcoming deadlines.`,
      recommendations
    };
  }

  /**
   * External LLM client (OpenAI / Gemini adapter)
   */
  private async callExternalLLM(
    topics: Topic[],
    subjects: Subject[],
    settings: UserSettings,
    daysToPlan: number
  ): Promise<StudyPlan | null> {
    const prompt = `You are StudyFlow AI planner. Generate a JSON study plan for the next ${daysToPlan} days given:
Daily Available Hours: ${settings.dailyStudyHours}
Session Duration: ${settings.sessionLengthMinutes} minutes
Subjects: ${JSON.stringify(subjects.map((s) => ({ id: s.id, name: s.name })))}
Topics: ${JSON.stringify(topics.map((t) => ({ id: t.id, subjectId: t.subjectId, title: t.title, difficulty: t.difficulty, priority: t.priority, deadline: t.deadline, hours: t.estimatedHours })))}`;

    if (settings.aiModel === 'openai') {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${settings.apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
          response_format: { type: 'json_object' }
        })
      });
      if (!res.ok) throw new Error(`OpenAI API returned status ${res.status}`);
      const data = await res.json();
      const parsed = JSON.parse(data.choices[0].message.content);
      return parsed as StudyPlan;
    }
    
    // Default fallback to smart generator if non-standard endpoint
    return this.generateSmartLocalPlan(topics, subjects, settings, daysToPlan);
  }

  // Utility helpers
  private getDaysDifference(dateStr1: string, dateStr2: string): number {
    const d1 = new Date(dateStr1);
    const d2 = new Date(dateStr2);
    const diffTime = d2.getTime() - d1.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  private getStartHourForPreference(pref: string): number {
    switch (pref) {
      case 'morning': return 9; // 9:00 AM
      case 'afternoon': return 13; // 1:00 PM
      case 'evening': return 17; // 5:00 PM
      case 'flexible':
      default: return 10; // 10:00 AM
    }
  }

  private formatMinutesToTime(totalMins: number): string {
    const hours24 = Math.floor(totalMins / 60) % 24;
    const mins = totalMins % 60;
    const period = hours24 >= 12 ? 'PM' : 'AM';
    const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
    const paddedMins = mins < 10 ? `0${mins}` : mins;
    return `${hours12}:${paddedMins} ${period}`;
  }
}

export const aiService = new AIService();
