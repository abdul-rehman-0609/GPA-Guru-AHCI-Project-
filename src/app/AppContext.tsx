import { createContext, useContext, useState, ReactNode } from 'react';
import { Course, StudySession, User } from './types';
import { initialUser, initialCourses, initialStudySessions } from './data';

interface AppContextType {
  user: User;
  courses: Course[];
  studySessions: StudySession[];
  isLoggedIn: boolean;
  login: (email: string, password: string, rememberMe: boolean) => boolean;
  logout: () => void;
  addCourse: (course: Omit<Course, 'id'>) => void;
  updateCourse: (id: string, course: Partial<Course>) => void;
  deleteCourse: (id: string) => void;
  addStudySession: (session: Omit<StudySession, 'id'>) => void;
  updateStudySession: (id: string, session: Partial<StudySession>) => void;
  deleteStudySession: (id: string) => void;
  updateUser: (user: Partial<User>) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<User>(initialUser);
  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [studySessions, setStudySessions] = useState<StudySession[]>(initialStudySessions);

  const login = (email: string, password: string, rememberMe: boolean) => {
    if (email && password) {
      setIsLoggedIn(true);
      if (rememberMe) {
        localStorage.setItem('rememberedUser', email);
      }
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsLoggedIn(false);
  };

  const addCourse = (course: Omit<Course, 'id'>) => {
    const newCourse = {
      ...course,
      id: `c${Date.now()}`
    };
    setCourses(prev => [...prev, newCourse]);
  };

  const updateCourse = (id: string, updates: Partial<Course>) => {
    setCourses(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const deleteCourse = (id: string) => {
    setCourses(prev => prev.filter(c => c.id !== id));
    setStudySessions(prev => prev.filter(s => s.courseId !== id));
  };

  const addStudySession = (session: Omit<StudySession, 'id'>) => {
    const newSession = {
      ...session,
      id: `s${Date.now()}`
    };
    setStudySessions(prev => [newSession, ...prev]);
  };

  const updateStudySession = (id: string, updates: Partial<StudySession>) => {
    setStudySessions(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  const deleteStudySession = (id: string) => {
    setStudySessions(prev => prev.filter(s => s.id !== id));
  };

  const updateUser = (updates: Partial<User>) => {
    setUser(prev => ({ ...prev, ...updates }));
  };

  return (
    <AppContext.Provider value={{
      user,
      courses,
      studySessions,
      isLoggedIn,
      login,
      logout,
      addCourse,
      updateCourse,
      deleteCourse,
      addStudySession,
      updateStudySession,
      deleteStudySession,
      updateUser
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
