export enum Sender {
  USER = 'user',
  AI = 'ai',
}

export interface Message {
  id: string;
  sender: Sender;
  content: string;
  timestamp: number;
}

export interface Session {
  id: string;
  title: string;
  lastMessage: string;
  timestamp: number;
}

export interface Task {
  id: string;
  title: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  completed: boolean;
  score: number;
  description: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  points: number;
  masteryLevel: number;
  joinedAt: number;
}

export interface IntelligenceMetrics {
  confidence: number;
  preferences: string[];
  masteryPoints: number;
  tasksCompleted: number;
  learntConcepts: string[];
  logs: {
    id: string;
    message: string;
    timestamp: number;
  }[];
}

export type AppView = 'chat' | 'mastery' | 'auth';
export type AuthMode = 'login' | 'signup';
