import { Subject, Topic, UserSettings } from '../types';

export const INITIAL_SUBJECTS: Subject[] = [
  {
    id: 'sub-1',
    name: 'Computer Science 101',
    color: '#4f46e5', // Indigo
    targetGrade: 'A',
    description: 'Data Structures, Algorithms, and System Design basics',
    createdAt: new Date().toISOString()
  },
  {
    id: 'sub-2',
    name: 'Calculus II',
    color: '#2563eb', // Blue
    targetGrade: 'A-',
    description: 'Integral calculus, sequences, and infinite series',
    createdAt: new Date().toISOString()
  },
  {
    id: 'sub-3',
    name: 'Modern World History',
    color: '#0d9488', // Teal
    targetGrade: 'B+',
    description: 'Global geopolitical shifts from 1900 to present day',
    createdAt: new Date().toISOString()
  },
  {
    id: 'sub-4',
    name: 'Organic Chemistry',
    color: '#d97706', // Amber
    targetGrade: 'A',
    description: 'Molecular structure, synthesis, and reaction mechanisms',
    createdAt: new Date().toISOString()
  }
];

// Calculate future dates dynamically relative to today
const getFutureDate = (daysFromNow: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().split('T')[0];
};

export const INITIAL_TOPICS: Topic[] = [
  {
    id: 'top-1',
    subjectId: 'sub-1',
    title: 'Binary Search Trees & Balancing (AVL)',
    difficulty: 'hard',
    priority: 'high',
    deadline: getFutureDate(3),
    estimatedHours: 4,
    completed: false,
    notes: 'Focus on rotation operations (LL, RR, LR, RL) and rebalancing invariants.',
    createdAt: new Date().toISOString()
  },
  {
    id: 'top-2',
    subjectId: 'sub-1',
    title: 'Graph Traversal Algorithms (BFS & DFS)',
    difficulty: 'medium',
    priority: 'high',
    deadline: getFutureDate(5),
    estimatedHours: 3,
    completed: true,
    notes: 'Implement adjacency matrix vs list representation and cycle detection.',
    createdAt: new Date().toISOString()
  },
  {
    id: 'top-3',
    subjectId: 'sub-2',
    title: 'Integration by Parts & Substitution',
    difficulty: 'medium',
    priority: 'high',
    deadline: getFutureDate(2),
    estimatedHours: 3,
    completed: false,
    notes: 'Memorize LIATE rule for choosing u and dv effectively.',
    createdAt: new Date().toISOString()
  },
  {
    id: 'top-4',
    subjectId: 'sub-2',
    title: 'Taylor and Maclaurin Series Expansion',
    difficulty: 'hard',
    priority: 'medium',
    deadline: getFutureDate(7),
    estimatedHours: 5,
    completed: false,
    notes: 'Practice interval of convergence and radius calculations.',
    createdAt: new Date().toISOString()
  },
  {
    id: 'top-5',
    subjectId: 'sub-3',
    title: 'Industrial Revolution & Economic Impact',
    difficulty: 'easy',
    priority: 'medium',
    deadline: getFutureDate(6),
    estimatedHours: 2,
    completed: false,
    notes: 'Review primary sources on labor shifts and urbanization in Europe.',
    createdAt: new Date().toISOString()
  },
  {
    id: 'top-6',
    subjectId: 'sub-4',
    title: 'Nucleophilic Substitution (SN1 vs SN2)',
    difficulty: 'hard',
    priority: 'high',
    deadline: getFutureDate(4),
    estimatedHours: 4,
    completed: false,
    notes: 'Compare solvent effects (polar aprotic vs protic) and steric hindrance.',
    createdAt: new Date().toISOString()
  }
];

export const INITIAL_SETTINGS: UserSettings = {
  dailyStudyHours: 4,
  preferredTime: 'afternoon',
  sessionLengthMinutes: 45,
  breakLengthMinutes: 15,
  aiModel: 'smart-local',
  apiKey: ''
};
