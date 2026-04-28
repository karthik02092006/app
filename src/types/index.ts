export enum UserRole {
  USER = 'user',
  ADMIN = 'admin'
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  questionCount: number;
}

export interface Question {
  id: string;
  categoryId: string;
  text: string;
  options: string[];
  correctIndex: number;
  points: number;
}

export interface QuizResult {
  id?: string;
  userId: string;
  userName: string;
  categoryId: string;
  categoryName: string;
  score: number;
  totalQuestions: number;
  timestamp: any; // Firestore Timestamp
}
