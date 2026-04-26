import { Course, StudySession, User, Insight } from './types';
import {
  calculateCurrentPercentage,
  calculateRequiredFinal,
  getAchievableGrade,
} from './utils';

export const initialUser: User = {
  id: '1',
  name: 'Abdul Rehman',
  email: '23k-0609@khi.iba.edu.pk',
  avatar: 'AR',
  semester: 'Spring 2026',
  gpa: 3.45,
  targetGPA: 3.70
};

export const initialCourses: Course[] = [
  {
    id: 'c1',
    name: 'Advanced Human-Computer Interaction',
    code: 'CS401',
    creditHours: 3,
    assignments: 8.5,
    quizzes: 8.4,
    midterm: 24,
    final: 0,
    targetGrade: 'A'
  },
  {
    id: 'c2',
    name: 'Database Systems',
    code: 'CS301',
    creditHours: 4,
    assignments: 7.8,
    quizzes: 7.6,
    midterm: 25.2,
    final: 0,
    targetGrade: 'A'
  },
  {
    id: 'c3',
    name: 'Software Engineering',
    code: 'CS302',
    creditHours: 3,
    assignments: 9.0,
    quizzes: 9.0,
    midterm: 26,
    final: 0,
    targetGrade: 'A+'
  },
  {
    id: 'c4',
    name: 'Data Structures & Algorithms',
    code: 'CS201',
    creditHours: 4,
    assignments: 7.2,
    quizzes: 7.0,
    midterm: 22.8,
    final: 0,
    targetGrade: 'B+'
  },
  {
    id: 'c5',
    name: 'Operating Systems',
    code: 'CS303',
    creditHours: 3,
    assignments: 8.8,
    quizzes: 8.0,
    midterm: 26.4,
    final: 0,
    targetGrade: 'A'
  }
];

export const initialStudySessions: StudySession[] = [
  {
    id: 's1',
    courseId: 'c1',
    date: '2026-04-24',
    duration: 120,
    distractions: 3,
    focusScore: 85,
    notes: 'Completed HCI project proposal review'
  },
  {
    id: 's2',
    courseId: 'c2',
    date: '2026-04-24',
    duration: 90,
    distractions: 5,
    focusScore: 72,
    notes: 'Database normalization practice'
  },
  {
    id: 's3',
    courseId: 'c1',
    date: '2026-04-23',
    duration: 150,
    distractions: 2,
    focusScore: 92,
    notes: 'Figma prototype design session'
  },
  {
    id: 's4',
    courseId: 'c3',
    date: '2026-04-23',
    duration: 105,
    distractions: 4,
    focusScore: 78,
    notes: 'UML diagrams and design patterns'
  },
  {
    id: 's5',
    courseId: 'c2',
    date: '2026-04-22',
    duration: 80,
    distractions: 6,
    focusScore: 68,
    notes: 'SQL query optimization'
  },
  {
    id: 's6',
    courseId: 'c4',
    date: '2026-04-22',
    duration: 95,
    distractions: 3,
    focusScore: 80,
    notes: 'Graph algorithms practice'
  },
  {
    id: 's7',
    courseId: 'c5',
    date: '2026-04-21',
    duration: 110,
    distractions: 2,
    focusScore: 88,
    notes: 'Process scheduling algorithms'
  },
  {
    id: 's8',
    courseId: 'c1',
    date: '2026-04-21',
    duration: 135,
    distractions: 1,
    focusScore: 94,
    notes: 'Usability testing preparation'
  }
];

export const generateInsights = (courses: Course[], sessions: StudySession[]): Insight[] => {
  const insights: Insight[] = [];

  courses.forEach(course => {
    const currentPercentage = calculateCurrentPercentage(course);
    const requiredFinalMarks = calculateRequiredFinal(course, course.targetGrade);

    if (requiredFinalMarks > 50) {
      const achievable = getAchievableGrade(course, course.targetGrade);
      insights.push({
        id: `insight-${course.id}-0`,
        type: 'warning',
        title: `${course.code}: ${course.targetGrade} Target Is Unachievable`,
        message: `You need ${requiredFinalMarks.toFixed(1)}/50 for ${course.targetGrade}, which is above the final limit. Suggested target: ${achievable.grade} (${achievable.targetPercentage.toFixed(1)}%), requiring ${achievable.requiredFinal.toFixed(1)}/50.`,
        courseId: course.id
      });
    } else if (requiredFinalMarks > 45) {
      insights.push({
        id: `insight-${course.id}-1`,
        type: 'warning',
        title: `${course.code}: High Final Exam Requirement`,
        message: `You need ${requiredFinalMarks.toFixed(1)}/50 marks in the final to achieve ${course.targetGrade}. Consider increasing study time.`,
        courseId: course.id
      });
    } else if (requiredFinalMarks < 25) {
      insights.push({
        id: `insight-${course.id}-2`,
        type: 'success',
        title: `${course.code}: On Track for ${course.targetGrade}`,
        message: `You only need ${requiredFinalMarks.toFixed(1)}/50 marks in the final. Keep up the good work!`,
        courseId: course.id
      });
    } else {
      insights.push({
        id: `insight-${course.id}-3`,
        type: 'info',
        title: `${course.code}: Target ${course.targetGrade}`,
        message: `You need ${requiredFinalMarks.toFixed(1)}/50 marks in the final exam to achieve your target grade.`,
        courseId: course.id
      });
    }
  });

  const recentSessions = sessions.slice(0, 5);
  const avgFocus = recentSessions.length > 0 ? recentSessions.reduce((sum, s) => sum + s.focusScore, 0) / recentSessions.length : 0;

  if (avgFocus < 75 && recentSessions.length > 0) {
    insights.push({
      id: 'focus-warning',
      type: 'warning',
      title: 'Focus Score Below Target',
      message: `Your average focus score is ${avgFocus.toFixed(0)}%. Try reducing distractions and taking regular breaks.`
    });
  } else if (avgFocus > 85 && recentSessions.length > 0) {
    insights.push({
      id: 'focus-success',
      type: 'success',
      title: 'Excellent Focus Performance',
      message: `Your average focus score is ${avgFocus.toFixed(0)}%. You're maintaining great concentration!`
    });
  }

  return insights;
};
