export interface Course {
  id: string;
  name: string;
  code: string;
  creditHours: number;
  assignments: number;
  quizzes: number;
  midterm: number;
  final: number;
  targetGrade: string;
}

export interface StudySession {
  id: string;
  courseId: string;
  date: string;
  duration: number;
  distractions: number;
  focusScore: number;
  notes: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  semester: string;
  gpa: number;
  targetGPA: number;
}

export interface Insight {
  id: string;
  type: 'warning' | 'success' | 'info';
  title: string;
  message: string;
  courseId?: string;
}
