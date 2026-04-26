import { useApp } from "../AppContext";
import { Target, TrendingUp, Flame, Clock } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  calculateCurrentPercentage,
  getTargetPercentage,
  calculateRequiredFinal,
} from "../utils";

export function Dashboard() {
  const { user, courses, studySessions } = useApp();

  const recentSessions = studySessions.slice(0, 7);
  const avgFocusScore =
    recentSessions.reduce((sum, s) => sum + s.focusScore, 0) /
    recentSessions.length;
  const totalStudyTime = studySessions
    .filter((s) => s.date >= "2026-04-18")
    .reduce((sum, s) => sum + s.duration, 0);
  const studyStreak = 5;

  const currentGPA = 3.4;
    /*courses.reduce((sum, c) => {
      const percentage = calculateCurrentPercentage(c);
      const { gpa } = getGradeFromPercentage(percentage);
      return sum + gpa * c.creditHours;
    }, 0) / courses.reduce((sum, c) => sum + c.creditHours, 0);*/

  const gradeDistribution = courses.map((c) => {
    const percentage = calculateCurrentPercentage(c);
    const target = getTargetPercentage(c.targetGrade);
    const requiredFinal = calculateRequiredFinal(c, c.targetGrade);
    const isAchievable = requiredFinal <= 50;
    return {
      name: c.code,
      current: percentage,
      target: target,
      requiredFinal: requiredFinal,
      isAchievable: isAchievable,
    };
  });

  // Normalize pie chart data (sum of current percentages)
  const totalCurrentPercentage = gradeDistribution.reduce(
    (sum, g) => sum + g.current,
    0,
  );
  const pieChartData = gradeDistribution.map((g) => ({
    name: g.name,
    value:
      totalCurrentPercentage > 0
        ? (g.current / totalCurrentPercentage) * 100
        : 0,
  }));

  const studyTimeByDay = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    const dateStr = date.toISOString().split("T")[0];
    const dayTotal = studySessions
      .filter((s) => s.date === dateStr)
      .reduce((sum, s) => sum + s.duration, 0);
    return {
      day: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][date.getDay()],
      minutes: dayTotal,
    };
  });

  const COLORS = ["#4F46E5", "#06B6D4", "#10B981", "#F59E0B", "#EF4444"];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">
          Overview of your academic performance and study habits
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Current GPA</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {currentGPA.toFixed(2)}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                Target: {user.targetGPA.toFixed(2)}
              </p>
            </div>
            <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
              <Target className="w-6 h-6 text-indigo-600" />
            </div>
          </div>
          <div className="mt-4 bg-gray-100 rounded-full h-2">
            <div
              className="bg-indigo-600 h-2 rounded-full transition-all"
              style={{ width: `${(currentGPA / 4.0) * 100}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Focus Score</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {avgFocusScore.toFixed(0)}%
              </p>
              <p className="text-sm text-green-600 mt-1 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                +5% this week
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4 bg-gray-100 rounded-full h-2">
            <div
              className="bg-green-600 h-2 rounded-full transition-all"
              style={{ width: `${avgFocusScore}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Study Streak</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {studyStreak} days
              </p>
              <p className="text-sm text-gray-500 mt-1">Keep it going!</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
              <Flame className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">This Week</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {Math.floor(totalStudyTime / 60)}h
              </p>
              <p className="text-sm text-gray-500 mt-1">
                {totalStudyTime % 60}m total
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <Clock className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Weekly Study Time
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={studyTimeByDay}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="day" stroke="#6B7280" />
              <YAxis stroke="#6B7280" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#FFF",
                  border: "1px solid #E5E7EB",
                  borderRadius: "8px",
                }}
                formatter={(value) => [`${value} min`, "Study Time"]}
              />
              <Bar dataKey="minutes" fill="#4F46E5" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Course Performance
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieChartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={({ name, value }) => `${name}: ${value.toFixed(0)}%`}
              >
                {pieChartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `${Number(value).toFixed(1)}%`} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Current vs Target Performance
        </h2>
        <p className="text-sm text-gray-600 mb-4">
          Red indicates an unachievable target (requires &gt;50 marks in final).
        </p>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={gradeDistribution}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="name" stroke="#6B7280" />
            <YAxis stroke="#6B7280" domain={[0, 100]} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#FFF",
                border: "1px solid #E5E7EB",
                borderRadius: "8px",
              }}
              formatter={(value, name) => `${Number(value).toFixed(1)}%`}
            />
            <Legend />
            <Bar
              dataKey="current"
              fill="#4F46E5"
              name="Current %"
              radius={[8, 8, 0, 0]}
            />
            <Bar dataKey="target" name="Target %" radius={[8, 8, 0, 0]}>
              {gradeDistribution.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.isAchievable ? "#10B981" : "#EF4444"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl shadow-sm border border-indigo-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Grading Scheme Reference
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {[
            {
              grade: "A+",
              range: "90%+",
              gpa: "4.00",
              color: "bg-green-100 text-green-800 border-green-300",
            },
            {
              grade: "A",
              range: "86-90%",
              gpa: "4.00",
              color: "bg-green-100 text-green-800 border-green-300",
            },
            {
              grade: "A-",
              range: "82-86%",
              gpa: "3.67",
              color: "bg-emerald-100 text-emerald-800 border-emerald-300",
            },
            {
              grade: "B+",
              range: "78-82%",
              gpa: "3.33",
              color: "bg-blue-100 text-blue-800 border-blue-300",
            },
            {
              grade: "B",
              range: "74-78%",
              gpa: "3.00",
              color: "bg-blue-100 text-blue-800 border-blue-300",
            },
            {
              grade: "B-",
              range: "70-74%",
              gpa: "2.67",
              color: "bg-cyan-100 text-cyan-800 border-cyan-300",
            },
            {
              grade: "C+",
              range: "66-70%",
              gpa: "2.33",
              color: "bg-yellow-100 text-yellow-800 border-yellow-300",
            },
            {
              grade: "C",
              range: "62-66%",
              gpa: "2.00",
              color: "bg-yellow-100 text-yellow-800 border-yellow-300",
            },
            {
              grade: "C-",
              range: "58-62%",
              gpa: "1.67",
              color: "bg-orange-100 text-orange-800 border-orange-300",
            },
            {
              grade: "D+",
              range: "54-58%",
              gpa: "1.33",
              color: "bg-orange-100 text-orange-800 border-orange-300",
            },
            {
              grade: "D",
              range: "50-54%",
              gpa: "1.00",
              color: "bg-red-100 text-red-800 border-red-300",
            },
            {
              grade: "F",
              range: "<50%",
              gpa: "0.00",
              color: "bg-red-100 text-red-800 border-red-300",
            },
          ].map((item) => (
            <div
              key={item.grade}
              className={`border-2 rounded-lg p-3 ${item.color}`}
            >
              <p className="font-bold text-lg">{item.grade}</p>
              <p className="text-xs mt-1">{item.range}</p>
              <p className="text-xs font-medium">GPA: {item.gpa}</p>
            </div>
          ))}
        </div>
        <p className="text-sm text-gray-600 mt-4 text-center">
          <strong>Course Weightage:</strong> Assignments 10% • Quizzes 10% •
          Midterm 30% • Final 50%
        </p>
      </div>
    </div>
  );
}
