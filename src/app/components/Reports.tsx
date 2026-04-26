import { useApp } from "../AppContext";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Cell,
} from "recharts";
import { TrendingUp, TrendingDown, Target, Activity } from "lucide-react";
import {
  calculateCurrentPercentage,
  calculateRequiredFinal,
  getTargetPercentage,
  getGradeFromPercentage,
} from "../utils";

export function Reports() {
  const { courses, studySessions, user } = useApp();

  const last30Days = Array.from({ length: 30 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (29 - i));
    return date.toISOString().split("T")[0];
  });

  const dailyStudyData = last30Days.map((date) => {
    const daySessions = studySessions.filter((s) => s.date === date);
    const totalTime = daySessions.reduce((sum, s) => sum + s.duration, 0);
    const avgFocus =
      daySessions.length > 0
        ? daySessions.reduce((sum, s) => sum + s.focusScore, 0) /
          daySessions.length
        : 0;
    return {
      date: new Date(date).getDate(),
      studyTime: totalTime,
      focusScore: avgFocus,
    };
  });

  const coursePerformance = courses.map((course) => {
    const percentage = calculateCurrentPercentage(course);
    const target = getTargetPercentage(course.targetGrade);
    const requiredFinal = calculateRequiredFinal(course, course.targetGrade);
    const isAchievable = requiredFinal <= 50;

    return {
      course: course.code,
      current: percentage,
      target: target,
      gap: target - percentage,
      isAchievable: isAchievable,
    };
  });

  const radarData = courses.map((course) => {
    const assPercent = (course.assignments / 10) * 100;
    const quizPercent = (course.quizzes / 10) * 100;
    const midPercent = (course.midterm / 30) * 100;

    return {
      subject: course.code,
      assignments: assPercent,
      quizzes: quizPercent,
      midterm: midPercent,
    };
  });

  const focusTrend = studySessions
    .slice(0, 14)
    .reverse()
    .map((session, index) => {
      const course = courses.find((c) => c.id === session.courseId);
      return {
        session: `S${index + 1}`,
        focusScore: session.focusScore,
        duration: session.duration,
        course: course?.code || "Unknown",
      };
    });

  const weeklyComparison = Array.from({ length: 4 }, (_, weekIndex) => {
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - (4 - weekIndex) * 7);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);

    const weekSessions = studySessions.filter((s) => {
      const sessionDate = new Date(s.date);
      return sessionDate >= weekStart && sessionDate <= weekEnd;
    });

    const totalTime = weekSessions.reduce((sum, s) => sum + s.duration, 0);
    const avgFocus =
      weekSessions.length > 0
        ? weekSessions.reduce((sum, s) => sum + s.focusScore, 0) /
          weekSessions.length
        : 0;

    return {
      week: `Week ${weekIndex + 1}`,
      hours: totalTime / 60,
      focus: avgFocus,
    };
  });

  const currentGPA =
    courses.reduce((sum, c) => {
      const percentage = calculateCurrentPercentage(c);
      const { gpa } = getGradeFromPercentage(percentage);
      return sum + gpa * c.creditHours;
    }, 0) / courses.reduce((sum, c) => sum + c.creditHours, 0);

  const gpaGap = user.targetGPA - currentGPA;
  const lastWeekStudyTime =
    weeklyComparison[weeklyComparison.length - 1]?.hours || 0;
  const previousWeekStudyTime =
    weeklyComparison[weeklyComparison.length - 2]?.hours || 0;
  const studyTimeTrend = lastWeekStudyTime - previousWeekStudyTime;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Performance Reports
        </h1>
        <p className="text-gray-600 mt-1">Detailed analytics and trends</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600">Current GPA</p>
            <Target className="w-5 h-5 text-indigo-600" />
          </div>
          <p className="text-3xl font-bold text-gray-900">
            {currentGPA.toFixed(2)}
          </p>
          <div className="flex items-center gap-1 mt-2">
            {gpaGap > 0 ? (
              <>
                <TrendingDown className="w-4 h-4 text-red-600" />
                <p className="text-sm text-red-600">
                  -{gpaGap.toFixed(2)} from target
                </p>
              </>
            ) : (
              <>
                <TrendingUp className="w-4 h-4 text-green-600" />
                <p className="text-sm text-green-600">At target</p>
              </>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600">Weekly Study</p>
            <Activity className="w-5 h-5 text-blue-600" />
          </div>
          <p className="text-3xl font-bold text-gray-900">
            {lastWeekStudyTime.toFixed(1)}h
          </p>
          <div className="flex items-center gap-1 mt-2">
            {studyTimeTrend >= 0 ? (
              <>
                <TrendingUp className="w-4 h-4 text-green-600" />
                <p className="text-sm text-green-600">
                  +{studyTimeTrend.toFixed(1)}h from last week
                </p>
              </>
            ) : (
              <>
                <TrendingDown className="w-4 h-4 text-red-600" />
                <p className="text-sm text-red-600">
                  {studyTimeTrend.toFixed(1)}h from last week
                </p>
              </>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600">Total Sessions</p>
          </div>
          <p className="text-3xl font-bold text-gray-900">
            {studySessions.length}
          </p>
          <p className="text-sm text-gray-600 mt-2">All time</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600">Avg Focus</p>
          </div>
          <p className="text-3xl font-bold text-gray-900">
            {(
              studySessions.reduce((sum, s) => sum + s.focusScore, 0) /
              studySessions.length
            ).toFixed(0)}
            %
          </p>
          <p className="text-sm text-gray-600 mt-2">Across all sessions</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            30-Day Study Time Trend
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={dailyStudyData}>
              <defs>
                <linearGradient id="colorStudyTime" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="date" stroke="#6B7280" />
              <YAxis stroke="#6B7280" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#FFF",
                  border: "1px solid #E5E7EB",
                  borderRadius: "8px",
                }}
                formatter={(value) => [`${value} min`, "Study Time"]}
              />
              <Area
                type="monotone"
                dataKey="studyTime"
                stroke="#4F46E5"
                strokeWidth={2}
                fill="url(#colorStudyTime)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Focus Score Progression
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={focusTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="session" stroke="#6B7280" />
              <YAxis domain={[0, 100]} stroke="#6B7280" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#FFF",
                  border: "1px solid #E5E7EB",
                  borderRadius: "8px",
                }}
                formatter={(value, name) => [
                  name === "focusScore" ? `${value}%` : value,
                  name === "focusScore" ? "Focus Score" : "Duration (min)",
                ]}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="focusScore"
                stroke="#10B981"
                strokeWidth={2}
                dot={{ fill: "#10B981", r: 4 }}
                name="Focus Score"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Course Performance vs Target
          </h2>
          <p className="text-sm text-gray-600 mb-4">
            Red indicates an unachievable target (requires &gt;50 marks in
            final).
          </p>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={coursePerformance}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="course" stroke="#6B7280" />
              <YAxis domain={[0, 100]} stroke="#6B7280" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#FFF",
                  border: "1px solid #E5E7EB",
                  borderRadius: "8px",
                }}
                formatter={(value) => `${Number(value).toFixed(1)}%`}
              />
              <Legend />
              <Bar
                dataKey="current"
                fill="#4F46E5"
                name="Current %"
                radius={[8, 8, 0, 0]}
              />
              <Bar dataKey="target" name="Target %" radius={[8, 8, 0, 0]}>
                {coursePerformance.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.isAchievable ? "#10B981" : "#EF4444"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Weekly Comparison
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={weeklyComparison}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="week" stroke="#6B7280" />
              <YAxis yAxisId="left" stroke="#6B7280" />
              <YAxis
                yAxisId="right"
                orientation="right"
                stroke="#6B7280"
                domain={[0, 100]}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#FFF",
                  border: "1px solid #E5E7EB",
                  borderRadius: "8px",
                }}
                formatter={(value, name) => [
                  name === "hours"
                    ? `${Number(value).toFixed(1)}h`
                    : `${Number(value).toFixed(0)}%`,
                  name === "hours" ? "Study Hours" : "Avg Focus",
                ]}
              />
              <Legend />
              <Bar
                yAxisId="left"
                dataKey="hours"
                fill="#4F46E5"
                name="Study Hours"
                radius={[8, 8, 0, 0]}
              />
              <Bar
                yAxisId="right"
                dataKey="focus"
                fill="#10B981"
                name="Avg Focus %"
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Assessment Performance Radar
        </h2>
        <ResponsiveContainer width="100%" height={400}>
          <RadarChart data={radarData}>
            <PolarGrid stroke="#E5E7EB" />
            <PolarAngleAxis dataKey="subject" stroke="#6B7280" />
            <PolarRadiusAxis angle={90} domain={[0, 100]} stroke="#6B7280" />
            <Radar
              name="Assignments"
              dataKey="assignments"
              stroke="#4F46E5"
              fill="#4F46E5"
              fillOpacity={0.3}
            />
            <Radar
              name="Quizzes"
              dataKey="quizzes"
              stroke="#10B981"
              fill="#10B981"
              fillOpacity={0.3}
            />
            <Radar
              name="Midterm"
              dataKey="midterm"
              stroke="#F59E0B"
              fill="#F59E0B"
              fillOpacity={0.3}
            />
            <Legend />
            <Tooltip
              contentStyle={{
                backgroundColor: "#FFF",
                border: "1px solid #E5E7EB",
                borderRadius: "8px",
              }}
              formatter={(value) => `${Number(value).toFixed(1)}%`}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Performance Summary
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-900">
                  Course
                </th>
                <th className="text-center py-3 px-4 font-semibold text-gray-900">
                  Current %
                </th>
                <th className="text-center py-3 px-4 font-semibold text-gray-900">
                  Target Grade
                </th>
                <th className="text-center py-3 px-4 font-semibold text-gray-900">
                  Required Final
                </th>
                <th className="text-center py-3 px-4 font-semibold text-gray-900">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => {
                const currentPercent = calculateCurrentPercentage(course);
                const targetPercent = getTargetPercentage(course.targetGrade);
                const requiredFinalMarks = calculateRequiredFinal(
                  course,
                  course.targetGrade,
                );
                const isTargetAchievable = requiredFinalMarks <= 50;

                return (
                  <tr
                    key={course.id}
                    className="border-b border-gray-100 hover:bg-gray-50"
                  >
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-medium text-gray-900">
                          {course.code}
                        </p>
                        <p className="text-sm text-gray-600">{course.name}</p>
                      </div>
                    </td>
                    <td className="text-center py-3 px-4">
                      <span className="font-semibold text-gray-900">
                        {currentPercent.toFixed(1)}%
                      </span>
                    </td>
                    <td className="text-center py-3 px-4">
                      <span className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-sm font-medium">
                        {course.targetGrade}
                      </span>
                    </td>
                    <td className="text-center py-3 px-4">
                      <span
                        className={`font-semibold ${
                          requiredFinalMarks > 50
                            ? "text-red-600"
                            : requiredFinalMarks > 45
                            ? "text-red-600"
                            : requiredFinalMarks > 35
                              ? "text-orange-600"
                              : "text-green-600"
                        }`}
                      >
                        {requiredFinalMarks.toFixed(1)}/50
                      </span>
                    </td>
                    <td className="text-center py-3 px-4">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          !isTargetAchievable
                            ? "bg-red-100 text-red-800"
                            : currentPercent >= targetPercent
                            ? "bg-green-100 text-green-800"
                            : currentPercent >= targetPercent - 5
                              ? "bg-blue-100 text-blue-800"
                              : "bg-orange-100 text-orange-800"
                        }`}
                      >
                        {!isTargetAchievable
                          ? "Unachievable Target"
                          : currentPercent >= targetPercent
                          ? "On Track"
                          : "Needs Attention"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
