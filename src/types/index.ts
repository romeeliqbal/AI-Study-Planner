export type Difficulty = 'easy' | 'medium' | 'hard';
export type Priority = 'low' | 'medium' | 'high';
export type FocusType = 'concept' | 'practice' | 'review';
export type StudyTimePreference = 'morning' | 'afternoon' | 'evening' | 'flexible';
export type AIModelType = 'smart-local' | 'openai' | 'gemini';

export interface Subject {
  id: string;
  name: string;
  color: string;
  targetGrade?: string;
  description?: string;
  createdAt: string;
}

export interface Topic {
  id: string;
  subjectId: string;
  title: string;
  difficulty: Difficulty;
  priority: Priority;
  deadline: string; // ISO date format YYYY-MM-DD
  estimatedHours: number;
  completed: boolean;
  notes: string;
  createdAt: string;
}

export interface UserSettings {
  dailyStudyHours: number;
  preferredTime: StudyTimePreference;
  sessionLengthMinutes: number;
  breakLengthMinutes: number;
  aiModel: AIModelType;
  apiKey: string;
  theme?: 'light' | 'dark';
}

export interface PlanSession {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM AM/PM
  endTime: string; // HH:MM AM/PM
  topicId: string;
  topicTitle: string;
  subjectId: string;
  subjectName: string;
  durationMinutes: number;
  completed: boolean;
  focusType: FocusType;
  notes: string;
}

export interface TimeAllocation {
  subjectName: string;
  hours: number;
  percentage: number;
}

export interface StudyPlan {
  id: string;
  generatedAt: string;
  startDate: string;
  endDate: string;
  totalSessions: number;
  totalHours: number;
  sessions: PlanSession[];
  summary: string;
  highestPrioritySubjects?: string[];
  topicsNeedingAttention?: string[];
  timeAllocation?: TimeAllocation[];
  recommendations: string[];
}

export interface SubjectWorkload {
  subjectId: string;
  subjectName: string;
  color: string;
  topicCount: number;
  hours: number;
}

export interface AIAnalysisReport {
  overallWorkloadHours: number;
  availableCapacityHours: number;
  overdueCount: number;
  urgentCount: number;
  subjectDistribution: SubjectWorkload[];
  insights: string[];
  studyStrategy: string;
}

export type ActiveTab = 'dashboard' | 'planner' | 'subjects' | 'analytics' | 'settings';
