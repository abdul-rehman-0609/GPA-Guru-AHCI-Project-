import { useState, useEffect } from "react";
import { useApp } from "../AppContext";
import {
  Play,
  Pause,
  Plus,
  Edit2,
  Trash2,
  Save,
  X,
  Clock,
  Target,
  AlertTriangle,
} from "lucide-react";
import { StudySession } from "../types";

export function StudyTracker() {
  const {
    courses,
    studySessions,
    addStudySession,
    updateStudySession,
    deleteStudySession,
  } = useApp();
  const [isTracking, setIsTracking] = useState(false);
  const [currentDuration, setCurrentDuration] = useState(0);
  const [currentCourseId, setCurrentCourseId] = useState("");
  const [currentDistractions, setCurrentDistractions] = useState(0);
  const [currentNotes, setCurrentNotes] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(
    null,
  );
  const [formData, setFormData] = useState<Partial<StudySession>>({
    courseId: "",
    date: new Date().toISOString().split("T")[0],
    duration: 0,
    distractions: 0,
    focusScore: 0,
    notes: "",
  });

  useEffect(() => {
    let interval: number;
    if (isTracking) {
      interval = setInterval(() => {
        setCurrentDuration((prev) => prev + 1);
      }, 60000);
    }
    return () => clearInterval(interval);
  }, [isTracking]);

  const startSession = () => {
    if (currentCourseId) {
      setIsTracking(true);
      setCurrentDuration(0);
      setCurrentDistractions(0);
      setCurrentNotes("");
    }
  };

  const pauseSession = () => {
    setIsTracking(false);
  };

  const saveSession = () => {
    if (currentCourseId && currentDuration > 0) {
      const focusScore = Math.max(
        0,
        Math.min(100, 100 - currentDistractions * 5),
      );
      addStudySession({
        courseId: currentCourseId,
        date: new Date().toISOString().split("T")[0],
        duration: currentDuration,
        distractions: currentDistractions,
        focusScore,
        notes: currentNotes,
      });
      setIsTracking(false);
      setCurrentDuration(0);
      setCurrentDistractions(0);
      setCurrentNotes("");
      setCurrentCourseId("");
    }
  };

  const handleNumberInput = (value: string, field: string) => {
    if (value === "") {
      setFormData({ ...formData, [field]: 0 });
      return;
    }
    const num = parseFloat(value);
    if (!isNaN(num)) {
      setFormData({ ...formData, [field]: num });
    }
  };

  const handleAdd = () => {
    if (formData.courseId && formData.duration && formData.date) {
      const focusScore = Math.max(
        0,
        Math.min(100, 100 - (formData.distractions || 0) * 5),
      );
      addStudySession({
        ...formData,
        focusScore,
      } as Omit<StudySession, "id">);
      setIsAdding(false);
      resetForm();
    }
  };

  const handleUpdate = () => {
    if (editingId) {
      const focusScore = Math.max(
        0,
        Math.min(100, 100 - (formData.distractions || 0) * 5),
      );
      updateStudySession(editingId, { ...formData, focusScore });
      setEditingId(null);
      resetForm();
    }
  };

  const handleDelete = (id: string) => {
    deleteStudySession(id);
    setShowDeleteConfirm(null);
  };

  const startEdit = (session: StudySession) => {
    setEditingId(session.id);
    setFormData(session);
  };

  const resetForm = () => {
    setFormData({
      courseId: "",
      date: new Date().toISOString().split("T")[0],
      duration: 0,
      distractions: 0,
      focusScore: 0,
      notes: "",
    });
  };

  const todaysSessions = studySessions.filter(
    (s) => s.date === new Date().toISOString().split("T")[0],
  );
  const todayTotal = todaysSessions.reduce((sum, s) => sum + s.duration, 0);
  const todayAvgFocus =
    todaysSessions.length > 0
      ? todaysSessions.reduce((sum, s) => sum + s.focusScore, 0) /
        todaysSessions.length
      : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Study Tracker</h1>
        <p className="text-gray-600 mt-1">
          Track your study sessions and monitor productivity
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <Clock className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Today's Study Time</p>
              <p className="text-2xl font-bold text-gray-900">{todayTotal}m</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
              <Target className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Avg Focus Score</p>
              <p className="text-2xl font-bold text-gray-900">
                {todayAvgFocus.toFixed(0)}%
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Sessions Today</p>
              <p className="text-2xl font-bold text-gray-900">
                {todaysSessions.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg p-8 text-white">
        <h2 className="text-2xl font-bold mb-6">Active Study Session</h2>

        {!isTracking && currentDuration === 0 ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Select Course
              </label>
              <select
                value={currentCourseId}
                onChange={(e) => setCurrentCourseId(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-white text-gray-900 focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-indigo-600"
              >
                <option value="">Choose a course...</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.code} - {course.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={startSession}
              disabled={!currentCourseId}
              className="flex items-center gap-2 px-6 py-3 bg-white text-indigo-600 rounded-lg hover:bg-gray-100 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Play className="w-5 h-5" />
              Start Study Session
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="text-center">
              <p className="text-sm opacity-90">
                {courses.find((c) => c.id === currentCourseId)?.name}
              </p>
              <p className="text-6xl font-bold mt-4">{currentDuration}m</p>
              <p className="text-sm opacity-90 mt-2">
                {isTracking ? "Session in progress..." : "Session paused"}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/10 rounded-lg p-4">
                <p className="text-sm opacity-90">Distractions</p>
                <div className="flex items-center gap-2 mt-2">
                  <button
                    onClick={() =>
                      setCurrentDistractions(
                        Math.max(0, currentDistractions - 1),
                      )
                    }
                    className="w-8 h-8 bg-white/20 rounded-lg hover:bg-white/30 transition-colors"
                  >
                    -
                  </button>
                  <p className="text-2xl font-bold flex-1 text-center">
                    {currentDistractions}
                  </p>
                  <button
                    onClick={() =>
                      setCurrentDistractions(currentDistractions + 1)
                    }
                    className="w-8 h-8 bg-white/20 rounded-lg hover:bg-white/30 transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="bg-white/10 rounded-lg p-4">
                <p className="text-sm opacity-90">Focus Score</p>
                <p className="text-2xl font-bold mt-2">
                  {Math.max(0, 100 - currentDistractions * 5)}%
                </p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Session Notes
              </label>
              <textarea
                value={currentNotes}
                onChange={(e) => setCurrentNotes(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-white/10 text-white placeholder-white/60 focus:ring-2 focus:ring-white resize-none"
                rows={2}
                placeholder="What did you work on?"
              />
            </div>

            <div className="flex gap-3">
              {isTracking ? (
                <button
                  onClick={pauseSession}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-white/20 rounded-lg hover:bg-white/30 transition-colors font-medium"
                >
                  <Pause className="w-5 h-5" />
                  Pause
                </button>
              ) : (
                <button
                  onClick={() => setIsTracking(true)}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-white/20 rounded-lg hover:bg-white/30 transition-colors font-medium"
                >
                  <Play className="w-5 h-5" />
                  Resume
                </button>
              )}
              <button
                onClick={saveSession}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-white text-indigo-600 rounded-lg hover:bg-gray-100 transition-colors font-medium"
              >
                <Save className="w-5 h-5" />
                Save Session
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">Study History</h2>
        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Manual Entry
        </button>
      </div>

      {isAdding && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">
            Add Study Session
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Course
              </label>
              <select
                value={formData.courseId}
                onChange={(e) =>
                  setFormData({ ...formData, courseId: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">Select course...</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.code} - {course.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) =>
                  setFormData({ ...formData, date: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Duration (minutes)
              </label>
              <input
                type="number"
                value={formData.duration === 0 ? "" : formData.duration}
                onFocus={(e) => e.target.select()}
                onChange={(e) => handleNumberInput(e.target.value, "duration")}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                min="1"
                step="0.1"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Distractions
              </label>
              <input
                type="number"
                value={formData.distractions === 0 ? "" : formData.distractions}
                onFocus={(e) => e.target.select()}
                onChange={(e) =>
                  handleNumberInput(e.target.value, "distractions")
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                min="0"
                step="1"
                placeholder="0"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                rows={2}
                placeholder="What did you study?"
              />
            </div>
          </div>
          <div className="flex gap-3 mt-6">
            <button
              onClick={handleAdd}
              className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-md active:scale-95 transform"
            >
              <Save className="w-5 h-5" />
              Save Session
            </button>
            <button
              onClick={() => {
                setIsAdding(false);
                resetForm();
              }}
              className="flex items-center gap-2 px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors active:scale-95 transform"
            >
              <X className="w-5 h-5" />
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {studySessions.map((session) => {
          const course = courses.find((c) => c.id === session.courseId);
          if (!course) return null;

          return (
            <div
              key={session.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-4"
            >
              {editingId === session.id ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Duration (min)
                      </label>
                      <input
                        type="number"
                        value={formData.duration === 0 ? "" : formData.duration}
                        onFocus={(e) => e.target.select()}
                        onChange={(e) =>
                          handleNumberInput(e.target.value, "duration")
                        }
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        step="0.1"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Distractions
                      </label>
                      <input
                        type="number"
                        value={
                          formData.distractions === 0
                            ? ""
                            : formData.distractions
                        }
                        onFocus={(e) => e.target.select()}
                        onChange={(e) =>
                          handleNumberInput(e.target.value, "distractions")
                        }
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        step="1"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Date
                      </label>
                      <input
                        type="date"
                        value={formData.date}
                        onChange={(e) =>
                          setFormData({ ...formData, date: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={handleUpdate}
                      className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-md active:scale-95 transform"
                    >
                      <Save className="w-5 h-5" />
                      Save
                    </button>
                    <button
                      onClick={() => {
                        setEditingId(null);
                        resetForm();
                      }}
                      className="flex items-center gap-2 px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors active:scale-95 transform"
                    >
                      <X className="w-5 h-5" />
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-gray-900">
                          {course.code}
                        </h3>
                        <span className="text-sm text-gray-500">•</span>
                        <span className="text-sm text-gray-600">
                          {session.date}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-4 mb-2">
                        <div>
                          <p className="text-xs text-gray-600">Duration</p>
                          <p className="text-sm font-medium text-gray-900">
                            {session.duration} min
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Distractions</p>
                          <p className="text-sm font-medium text-gray-900">
                            {session.distractions}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Focus Score</p>
                          <p className="text-sm font-medium text-green-600">
                            {session.focusScore}%
                          </p>
                        </div>
                      </div>
                      {session.notes && (
                        <p className="text-sm text-gray-600 italic">
                          {session.notes}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      <button
                        onClick={() => startEdit(session)}
                        className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        title="Edit session"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setShowDeleteConfirm(session.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete session"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {showDeleteConfirm === session.id && (
                    <div className="mt-3 bg-red-50 border border-red-200 rounded-lg p-3">
                      <p className="text-sm text-red-800 mb-2">
                        Delete this study session?
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleDelete(session.id)}
                          className="px-3 py-1 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                        >
                          Delete
                        </button>
                        <button
                          onClick={() => setShowDeleteConfirm(null)}
                          className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
