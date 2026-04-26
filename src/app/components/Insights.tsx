import { useApp } from "../AppContext";
import { generateInsights } from "../data";
import {
  AlertCircle,
  CheckCircle,
  Info,
  TrendingUp,
  BookOpen,
  Target,
  Zap,
  Clock,
} from "lucide-react";
import { calculateCurrentPercentage } from "../utils";

export function Insights() {
  const { courses, studySessions } = useApp();
  const insights = generateInsights(courses, studySessions);

  const recentSessions = studySessions.slice(0, 7);
  const avgFocusScore =
    recentSessions.reduce((sum, s) => sum + s.focusScore, 0) /
    recentSessions.length;
  const totalStudyTime = recentSessions.reduce((sum, s) => sum + s.duration, 0);

  const getIconForType = (type: string) => {
    switch (type) {
      case "warning":
        return <AlertCircle className="w-5 h-5 text-orange-600" />;
      case "success":
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      default:
        return <Info className="w-5 h-5 text-blue-600" />;
    }
  };

  const getColorForType = (type: string) => {
    switch (type) {
      case "warning":
        return "bg-orange-50 border-orange-200";
      case "success":
        return "bg-green-50 border-green-200";
      default:
        return "bg-blue-50 border-blue-200";
    }
  };

  const getTextColorForType = (type: string) => {
    switch (type) {
      case "warning":
        return "text-orange-900";
      case "success":
        return "text-green-900";
      default:
        return "text-blue-900";
    }
  };

  const studyRecommendations = [
    {
      icon: <Clock className="w-5 h-5" />,
      title: "Recommended Daily Study Time",
      value: `${Math.ceil(totalStudyTime / 7)} minutes`,
      description: "Based on your current performance and target grades",
    },
    {
      icon: <Target className="w-5 h-5" />,
      title: "Focus Improvement Goal",
      value: avgFocusScore < 80 ? "+10%" : "Maintain",
      description:
        avgFocusScore < 80
          ? "Try reducing distractions and using focus techniques"
          : "You're doing great! Keep it up",
    },
    {
      icon: <BookOpen className="w-5 h-5" />,
      title: "Priority Courses",
      value: courses.filter((c) => {
        const total = c.assignments + c.quizzes + c.midterm;
        const max = 10 + 10 + 30; // assignments (10) + quizzes (10) + midterm (30)
        return (total / max) * 100 < 75;
      }).length,
      description: "Courses requiring extra attention this week",
    },
  ];

  const studyTips = [
    {
      icon: <Zap className="w-6 h-6 text-yellow-600" />,
      title: "Pomodoro Technique",
      description:
        "Study in 25-minute focused sessions with 5-minute breaks. This improves concentration and prevents burnout.",
    },
    {
      icon: <TrendingUp className="w-6 h-6 text-indigo-600" />,
      title: "Active Recall",
      description:
        "Test yourself regularly instead of just re-reading notes. This strengthens memory retention significantly.",
    },
    {
      icon: <Target className="w-6 h-6 text-green-600" />,
      title: "Set Specific Goals",
      description:
        'Define clear, achievable goals for each study session. "Complete Chapter 5 exercises" beats "study math".',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Insights & Recommendations
        </h1>
        <p className="text-gray-600 mt-1">
          Personalized guidance based on your performance
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {studyRecommendations.map((rec, index) => (
          <div
            key={index}
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                {rec.icon}
              </div>
              <h3 className="font-semibold text-gray-900 text-sm">
                {rec.title}
              </h3>
            </div>
            <p className="text-3xl font-bold text-gray-900 mb-2">{rec.value}</p>
            <p className="text-sm text-gray-600">{rec.description}</p>
          </div>
        ))}
      </div>

      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          Performance Insights
        </h2>
        <div className="space-y-3">
          {insights.map((insight) => (
            <div
              key={insight.id}
              className={`rounded-xl border p-4 ${getColorForType(insight.type)}`}
            >
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 mt-0.5">
                  {getIconForType(insight.type)}
                </div>
                <div className="flex-1">
                  <h3
                    className={`font-semibold mb-1 ${getTextColorForType(insight.type)}`}
                  >
                    {insight.title}
                  </h3>
                  <p className={`text-sm ${getTextColorForType(insight.type)}`}>
                    {insight.message}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          Study Tips & Techniques
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {studyTips.map((tip, index) => (
            <div
              key={index}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
            >
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                {tip.icon}
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">{tip.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                {tip.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg p-8 text-white">
        <h2 className="text-2xl font-bold mb-4">Weekly Progress Summary</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <p className="text-sm opacity-90 mb-2">
              Total Study Time This Week
            </p>
            <p className="text-4xl font-bold">{totalStudyTime} min</p>
            <p className="text-sm opacity-90 mt-1">
              Average: {Math.ceil(totalStudyTime / 7)} min/day
            </p>
          </div>
          <div>
            <p className="text-sm opacity-90 mb-2">Average Focus Score</p>
            <p className="text-4xl font-bold">{avgFocusScore.toFixed(0)}%</p>
            <p className="text-sm opacity-90 mt-1">
              {avgFocusScore >= 85
                ? "🎉 Excellent focus!"
                : avgFocusScore >= 75
                  ? "👍 Good concentration"
                  : "💪 Room for improvement"}
            </p>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-white/20">
          <p className="text-sm opacity-90 mb-2">Motivational Tip</p>
          <p className="text-lg font-medium">
            "Success is the sum of small efforts repeated day in and day out.
            Keep your study streak alive!"
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Course-Specific Recommendations
        </h2>
        <div className="space-y-4">
          {courses.map((course) => {
            const currentPercentage = calculateCurrentPercentage(course);

            const courseSessions = studySessions.filter(
              (s) => s.courseId === course.id,
            );
            const avgCourseTime =
              courseSessions.length > 0
                ? courseSessions.reduce((sum, s) => sum + s.duration, 0) /
                  courseSessions.length
                : 0;

            return (
              <div
                key={course.id}
                className="border border-gray-200 rounded-lg p-4"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {course.code}
                    </h3>
                    <p className="text-sm text-gray-600">{course.name}</p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      currentPercentage >= 86
                        ? "bg-green-100 text-green-800"
                        : currentPercentage >= 74
                          ? "bg-blue-100 text-blue-800"
                          : "bg-orange-100 text-orange-800"
                    }`}
                  >
                    {currentPercentage.toFixed(1)}%
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-gray-600">Target Grade</p>
                    <p className="font-medium text-gray-900">
                      {course.targetGrade}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Avg Study Time</p>
                    <p className="font-medium text-gray-900">
                      {avgCourseTime > 0
                        ? `${avgCourseTime.toFixed(0)} min`
                        : "No data"}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
