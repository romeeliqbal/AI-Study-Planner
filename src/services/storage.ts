import { Subject, Topic, UserSettings, StudyPlan } from '../types';
import { INITIAL_SUBJECTS, INITIAL_TOPICS, INITIAL_SETTINGS } from './initialData';

const KEYS = {
  SUBJECTS: 'studyflow_subjects',
  TOPICS: 'studyflow_topics',
  SETTINGS: 'studyflow_settings',
  STUDY_PLAN: 'studyflow_plan'
};

export const getStoredSubjects = (): Subject[] => {
  try {
    const data = localStorage.getItem(KEYS.SUBJECTS);
    if (!data) {
      localStorage.setItem(KEYS.SUBJECTS, JSON.stringify(INITIAL_SUBJECTS));
      return INITIAL_SUBJECTS;
    }
    return JSON.parse(data);
  } catch (err) {
    console.error('Failed to parse stored subjects:', err);
    return INITIAL_SUBJECTS;
  }
};

export const saveStoredSubjects = (subjects: Subject[]): void => {
  try {
    localStorage.setItem(KEYS.SUBJECTS, JSON.stringify(subjects));
  } catch (err) {
    console.error('Failed to save subjects to localStorage:', err);
  }
};

export const getStoredTopics = (): Topic[] => {
  try {
    const data = localStorage.getItem(KEYS.TOPICS);
    if (!data) {
      localStorage.setItem(KEYS.TOPICS, JSON.stringify(INITIAL_TOPICS));
      return INITIAL_TOPICS;
    }
    return JSON.parse(data);
  } catch (err) {
    console.error('Failed to parse stored topics:', err);
    return INITIAL_TOPICS;
  }
};

export const saveStoredTopics = (topics: Topic[]): void => {
  try {
    localStorage.setItem(KEYS.TOPICS, JSON.stringify(topics));
  } catch (err) {
    console.error('Failed to save topics to localStorage:', err);
  }
};

export const getStoredSettings = (): UserSettings => {
  try {
    const data = localStorage.getItem(KEYS.SETTINGS);
    if (!data) {
      localStorage.setItem(KEYS.SETTINGS, JSON.stringify(INITIAL_SETTINGS));
      return INITIAL_SETTINGS;
    }
    return { ...INITIAL_SETTINGS, ...JSON.parse(data) };
  } catch (err) {
    console.error('Failed to parse stored settings:', err);
    return INITIAL_SETTINGS;
  }
};

export const saveStoredSettings = (settings: UserSettings): void => {
  try {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch (err) {
    console.error('Failed to save settings to localStorage:', err);
  }
};

export const getStoredStudyPlan = (): StudyPlan | null => {
  try {
    const data = localStorage.getItem(KEYS.STUDY_PLAN);
    if (!data) return null;
    return JSON.parse(data);
  } catch (err) {
    console.error('Failed to parse stored study plan:', err);
    return null;
  }
};

export const saveStoredStudyPlan = (plan: StudyPlan | null): void => {
  try {
    if (plan === null) {
      localStorage.removeItem(KEYS.STUDY_PLAN);
    } else {
      localStorage.setItem(KEYS.STUDY_PLAN, JSON.stringify(plan));
    }
  } catch (err) {
    console.error('Failed to save study plan to localStorage:', err);
  }
};

export const resetAllData = (): { subjects: Subject[]; topics: Topic[]; settings: UserSettings } => {
  localStorage.setItem(KEYS.SUBJECTS, JSON.stringify(INITIAL_SUBJECTS));
  localStorage.setItem(KEYS.TOPICS, JSON.stringify(INITIAL_TOPICS));
  localStorage.setItem(KEYS.SETTINGS, JSON.stringify(INITIAL_SETTINGS));
  localStorage.removeItem(KEYS.STUDY_PLAN);
  return {
    subjects: INITIAL_SUBJECTS,
    topics: INITIAL_TOPICS,
    settings: INITIAL_SETTINGS
  };
};
