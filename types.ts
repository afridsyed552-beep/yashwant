export enum Screen {
  ONBOARDING = 'ONBOARDING',
  AUTH = 'AUTH',
  DASHBOARD = 'DASHBOARD',
  SUBJECTS = 'SUBJECTS',
  LESSON = 'LESSON',
  CHAT = 'CHAT',
  VIDEO_LAB = 'VIDEO_LAB',
  ANALYTICS = 'ANALYTICS',
  PROFILE = 'PROFILE'
}

export interface User {
  name: string;
  level: number;
  xp: number;
  streak: number;
  avatar: string;
}

export interface Subject {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
}

export interface LessonQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface DailyStats {
  day: string;
  xp: number;
  hours: number;
}