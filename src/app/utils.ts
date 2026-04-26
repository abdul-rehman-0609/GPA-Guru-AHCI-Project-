const GRADE_THRESHOLDS = [
  { grade: "A+", threshold: 90 },
  { grade: "A", threshold: 86 },
  { grade: "A-", threshold: 82 },
  { grade: "B+", threshold: 78 },
  { grade: "B", threshold: 74 },
  { grade: "B-", threshold: 70 },
  { grade: "C+", threshold: 66 },
  { grade: "C", threshold: 62 },
  { grade: "C-", threshold: 58 },
  { grade: "D+", threshold: 54 },
  { grade: "D", threshold: 50 },
] as const;

export function getGradeFromPercentage(
  percentage: number,
): { grade: string; gpa: number } {
  if (percentage >= 90) return { grade: "A+", gpa: 4.0 };
  if (percentage >= 86) return { grade: "A", gpa: 4.0 };
  if (percentage >= 82) return { grade: "A-", gpa: 3.67 };
  if (percentage >= 78) return { grade: "B+", gpa: 3.33 };
  if (percentage >= 74) return { grade: "B", gpa: 3.0 };
  if (percentage >= 70) return { grade: "B-", gpa: 2.67 };
  if (percentage >= 66) return { grade: "C+", gpa: 2.33 };
  if (percentage >= 62) return { grade: "C", gpa: 2.0 };
  if (percentage >= 58) return { grade: "C-", gpa: 1.67 };
  if (percentage >= 54) return { grade: "D+", gpa: 1.33 };
  if (percentage >= 50) return { grade: "D", gpa: 1.0 };
  return { grade: "F", gpa: 0.0 };
}

export function getTargetPercentage(grade: string): number {
  const percentages: { [key: string]: number } = {
    "A+": 90,
    A: 86,
    "A-": 82,
    "B+": 78,
    B: 74,
    "B-": 70,
    "C+": 66,
    C: 62,
    "C-": 58,
    "D+": 54,
    D: 50,
    F: 0,
  };
  return percentages[grade] || 86;
}

export function calculateCoursePercentage(course: {
  assignments: number;
  quizzes: number;
  midterm: number;
  final: number;
}): number {
  // Weightage: 10% assignments, 10% quizzes, 30% midterm, 50% final
  const assignmentContribution = (course.assignments / 10) * 10;
  const quizContribution = (course.quizzes / 10) * 10;
  const midtermContribution = (course.midterm / 30) * 30;
  const finalContribution = (course.final / 50) * 50;

  return assignmentContribution + quizContribution + midtermContribution + finalContribution;
}

export function calculateCurrentPercentage(course: { assignments: number; quizzes: number; midterm: number }): number {
  // Calculate percentage from completed components only (assignments 10%, quizzes 10%, midterm 30% = 50% total)
  const assignmentContribution = (course.assignments / 10) * 10;
  const quizContribution = (course.quizzes / 10) * 10;
  const midtermContribution = (course.midterm / 30) * 30;

  return assignmentContribution + quizContribution + midtermContribution;
}

export function calculateRequiredFinal(
  course: { assignments: number; quizzes: number; midterm: number },
  targetGrade: string,
): number {
  const targetPercentage = getTargetPercentage(targetGrade);
  const currentContribution = calculateCurrentPercentage(course);

  // Marks needed in final (out of 50). Can be >50 when target is unachievable.
  return targetPercentage - currentContribution;
}

export function getAchievableGrade(
  course: { assignments: number; quizzes: number; midterm: number },
  targetGrade: string,
): {
  grade: string;
  targetPercentage: number;
  isAchievable: boolean;
  requiredFinal: number;
} {
  const requiredForTarget = calculateRequiredFinal(course, targetGrade);
  if (requiredForTarget <= 50) {
    return {
      grade: targetGrade,
      targetPercentage: getTargetPercentage(targetGrade),
      isAchievable: true,
      requiredFinal: Math.max(0, requiredForTarget),
    };
  }

  for (const gradeEntry of GRADE_THRESHOLDS) {
    const required = calculateRequiredFinal(course, gradeEntry.grade);
    if (required <= 50) {
      return {
        grade: gradeEntry.grade,
        targetPercentage: gradeEntry.threshold,
        isAchievable: false,
        requiredFinal: Math.max(0, required),
      };
    }
  }

  return {
    grade: "F",
    targetPercentage: 0,
    isAchievable: false,
    requiredFinal: 0,
  };
}
