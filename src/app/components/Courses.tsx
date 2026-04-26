import { useState } from "react";
import { useApp } from "../AppContext";
import { Plus, Edit2, Trash2, Save, X, BookOpen } from "lucide-react";
import { Course } from "../types";
import {
  calculateCurrentPercentage,
  calculateRequiredFinal,
  getAchievableGrade,
} from "../utils";

export function Courses() {
  const { courses, addCourse, updateCourse, deleteCourse } = useApp();
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(
    null,
  );
  const [formData, setFormData] = useState<Partial<Course>>({
    name: "",
    code: "",
    creditHours: 3,
    assignments: 0,
    quizzes: 0,
    midterm: 0,
    final: 0,
    targetGrade: "A",
  });

  const handleAdd = () => {
    if (formData.name && formData.code) {
      addCourse(formData as Omit<Course, "id">);
      setIsAdding(false);
      resetForm();
    }
  };

  const handleUpdate = () => {
    if (editingId) {
      updateCourse(editingId, formData);
      setEditingId(null);
      resetForm();
    }
  };

  const handleDelete = (id: string) => {
    deleteCourse(id);
    setShowDeleteConfirm(null);
  };

  const startEdit = (course: Course) => {
    setEditingId(course.id);
    setFormData(course);
  };

  const resetForm = () => {
    setFormData({
      name: "",
      code: "",
      creditHours: 3,
      assignments: 0,
      quizzes: 0,
      midterm: 0,
      final: 0,
      targetGrade: "A",
    });
  };

  const handleNumberInput = (value: string, field: string, max?: number) => {
    if (value === "") {
      setFormData({ ...formData, [field]: 0 });
      return;
    }
    const num = parseFloat(value);
    if (!isNaN(num)) {
      const finalValue = max ? Math.min(num, max) : num;
      setFormData({ ...formData, [field]: finalValue });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Courses & Grades</h1>
          <p className="text-gray-600 mt-1">
            Manage your courses and track your performance
          </p>
        </div>
        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-md hover:shadow-lg active:scale-95 transform"
        >
          <Plus className="w-5 h-5" />
          Add Course
        </button>
      </div>

      {isAdding && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-6">
            Add New Course
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Course Name*
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="e.g., Computer Networks"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Course Code*
              </label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) =>
                  setFormData({ ...formData, code: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="e.g., CS304"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Credit Hours*
              </label>
              <input
                type="number"
                value={formData.creditHours === 0 ? "" : formData.creditHours}
                onFocus={(e) => e.target.select()}
                onChange={(e) =>
                  handleNumberInput(e.target.value, "creditHours", 6)
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                min="1"
                max="6"
                step="1"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target Grade*
              </label>
              <select
                value={formData.targetGrade}
                onChange={(e) =>
                  setFormData({ ...formData, targetGrade: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="A+">A+ (90%+)</option>
                <option value="A">A (86-90%)</option>
                <option value="A-">A- (82-86%)</option>
                <option value="B+">B+ (78-82%)</option>
                <option value="B">B (74-78%)</option>
                <option value="B-">B- (70-74%)</option>
                <option value="C+">C+ (66-70%)</option>
                <option value="C">C (62-66%)</option>
                <option value="C-">C- (58-62%)</option>
                <option value="D+">D+ (54-58%)</option>
                <option value="D">D (50-54%)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Assignments (out of 10)
              </label>
              <input
                type="number"
                value={formData.assignments === 0 ? "" : formData.assignments}
                onFocus={(e) => e.target.select()}
                onChange={(e) =>
                  handleNumberInput(e.target.value, "assignments", 10)
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="0.0"
                step="0.1"
                min="0"
                max="10"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quizzes (out of 10)
              </label>
              <input
                type="number"
                value={formData.quizzes === 0 ? "" : formData.quizzes}
                onFocus={(e) => e.target.select()}
                onChange={(e) =>
                  handleNumberInput(e.target.value, "quizzes", 10)
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="0.0"
                step="0.1"
                min="0"
                max="10"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Midterm/Sessional (out of 30)
              </label>
              <input
                type="number"
                value={formData.midterm === 0 ? "" : formData.midterm}
                onFocus={(e) => e.target.select()}
                onChange={(e) =>
                  handleNumberInput(e.target.value, "midterm", 30)
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="0.0"
                step="0.1"
                min="0"
                max="30"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Final Exam (out of 50)
              </label>
              <input
                type="number"
                value={formData.final === 0 ? "" : formData.final}
                onFocus={(e) => e.target.select()}
                onChange={(e) => handleNumberInput(e.target.value, "final", 50)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="0.0"
                step="0.1"
                min="0"
                max="50"
              />
            </div>
          </div>
          <div className="flex gap-3 mt-6">
            <button
              onClick={handleAdd}
              className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-md active:scale-95 transform"
            >
              <Save className="w-4 h-4" />
              Save Course
            </button>
            <button
              onClick={() => {
                setIsAdding(false);
                resetForm();
              }}
              className="flex items-center gap-2 px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors active:scale-95 transform"
            >
              <X className="w-4 h-4" />
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6">
        {courses.map((course) => {
          const currentPercentage = calculateCurrentPercentage(course);
          const requiredFinalMarks = calculateRequiredFinal(
            course,
            course.targetGrade,
          );
          const achievableGrade = getAchievableGrade(
            course,
            course.targetGrade,
          );

          return (
            <div
              key={course.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              {editingId === course.id ? (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-gray-900">
                    Edit Course
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Course Name
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Target Grade
                      </label>
                      <select
                        value={formData.targetGrade}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            targetGrade: e.target.value,
                          })
                        }
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      >
                        <option value="A+">A+ (90%+)</option>
                        <option value="A">A (86-90%)</option>
                        <option value="A-">A- (82-86%)</option>
                        <option value="B+">B+ (78-82%)</option>
                        <option value="B">B (74-78%)</option>
                        <option value="B-">B- (70-74%)</option>
                        <option value="C+">C+ (66-70%)</option>
                        <option value="C">C (62-66%)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Assignments (out of 10)
                      </label>
                      <input
                        type="number"
                        value={
                          formData.assignments === 0 ? "" : formData.assignments
                        }
                        onFocus={(e) => e.target.select()}
                        onChange={(e) =>
                          handleNumberInput(e.target.value, "assignments", 10)
                        }
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        step="0.1"
                        min="0"
                        max="10"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Quizzes (out of 10)
                      </label>
                      <input
                        type="number"
                        value={formData.quizzes === 0 ? "" : formData.quizzes}
                        onFocus={(e) => e.target.select()}
                        onChange={(e) =>
                          handleNumberInput(e.target.value, "quizzes", 10)
                        }
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        step="0.1"
                        min="0"
                        max="10"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Midterm (out of 30)
                      </label>
                      <input
                        type="number"
                        value={formData.midterm === 0 ? "" : formData.midterm}
                        onFocus={(e) => e.target.select()}
                        onChange={(e) =>
                          handleNumberInput(e.target.value, "midterm", 30)
                        }
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        step="0.1"
                        min="0"
                        max="30"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Final (out of 50)
                      </label>
                      <input
                        type="number"
                        value={formData.final === 0 ? "" : formData.final}
                        onFocus={(e) => e.target.select()}
                        onChange={(e) =>
                          handleNumberInput(e.target.value, "final", 50)
                        }
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        step="0.1"
                        min="0"
                        max="50"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={handleUpdate}
                      className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-md active:scale-95 transform"
                    >
                      <Save className="w-4 h-4" />
                      Save Changes
                    </button>
                    <button
                      onClick={() => {
                        setEditingId(null);
                        resetForm();
                      }}
                      className="flex items-center gap-2 px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors active:scale-95 transform"
                    >
                      <X className="w-4 h-4" />
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <BookOpen className="w-6 h-6 text-indigo-600" />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900">
                          {course.name}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {course.code} • {course.creditHours} Credit Hours
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => startEdit(course)}
                        className="p-3 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors active:scale-95 transform"
                        title="Edit course"
                      >
                        <Edit2 className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => setShowDeleteConfirm(course.id)}
                        className="p-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors active:scale-95 transform"
                        title="Delete course"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="bg-blue-50 rounded-lg p-4">
                      <p className="text-xs text-gray-600 mb-1">
                        Assignments (10%)
                      </p>
                      <p className="text-xl font-semibold text-gray-900">
                        {course.assignments.toFixed(1)}/10
                      </p>
                      <p className="text-xs text-blue-600 mt-1">
                        {((course.assignments / 10) * 100).toFixed(1)}%
                      </p>
                    </div>
                    <div className="bg-green-50 rounded-lg p-4">
                      <p className="text-xs text-gray-600 mb-1">
                        Quizzes (10%)
                      </p>
                      <p className="text-xl font-semibold text-gray-900">
                        {course.quizzes.toFixed(1)}/10
                      </p>
                      <p className="text-xs text-green-600 mt-1">
                        {((course.quizzes / 10) * 100).toFixed(1)}%
                      </p>
                    </div>
                    <div className="bg-orange-50 rounded-lg p-4">
                      <p className="text-xs text-gray-600 mb-1">
                        Midterm (30%)
                      </p>
                      <p className="text-xl font-semibold text-gray-900">
                        {course.midterm.toFixed(1)}/30
                      </p>
                      <p className="text-xs text-orange-600 mt-1">
                        {((course.midterm / 30) * 100).toFixed(1)}%
                      </p>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-4">
                      <p className="text-xs text-gray-600 mb-1">Final (50%)</p>
                      <p className="text-xl font-semibold text-gray-900">
                        {course.final > 0
                          ? `${course.final.toFixed(1)}/50`
                          : "Pending"}
                      </p>
                      {course.final > 0 && (
                        <p className="text-xs text-purple-600 mt-1">
                          {((course.final / 50) * 100).toFixed(1)}%
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <div>
                      <p className="text-sm text-gray-600">
                        Current Performance
                      </p>
                      <div className="flex items-baseline gap-2 mt-1">
                        <p className="text-3xl font-bold text-gray-900">
                          {currentPercentage.toFixed(1)}%
                        </p>
                        {/*
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium ${
                            currentGrade.grade === "A+" ||
                            currentGrade.grade === "A"
                              ? "bg-green-100 text-green-800"
                              : currentGrade.grade.startsWith("B")
                                ? "bg-blue-100 text-blue-800"
                                : currentGrade.grade.startsWith("C")
                                  ? "bg-orange-100 text-orange-800"
                                  : "bg-red-100 text-red-800"
                          }`}
                        >
                          {currentGrade.grade}
                        </span>
                        */}
                      </div>
                    </div>
                    <div className="text-right">
                      {achievableGrade.isAchievable ? (
                        <>
                          <p className="text-sm text-gray-600">
                            Required in Final for {course.targetGrade}
                          </p>
                          <p className="text-3xl font-bold mt-1 text-indigo-600">
                            {Math.max(0, requiredFinalMarks).toFixed(1)}/50
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            ({((Math.max(0, requiredFinalMarks) / 50) * 100).toFixed(1)}%)
                          </p>
                        </>
                      ) : (
                        <>
                          <p className="text-sm text-gray-600">
                            Target Unachievable
                          </p>
                          <p className="text-3xl font-bold text-red-600 mt-1">
                            {course.targetGrade}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Suggested:{" "}
                            <span className="font-semibold text-indigo-600">
                              {achievableGrade.grade} (
                              {achievableGrade.targetPercentage.toFixed(1)}%)
                            </span>
                          </p>
                          <p className="text-xs text-gray-600 mt-2">
                            Achievable with{" "}
                            {achievableGrade.requiredFinal.toFixed(1)}/50 in
                            final
                          </p>
                        </>
                      )}
                    </div>
                  </div>

                  {showDeleteConfirm === course.id && (
                    <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
                      <p className="text-sm text-red-800 mb-3">
                        Are you sure you want to delete this course? This will
                        also delete all associated study sessions.
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleDelete(course.id)}
                          className="px-5 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm active:scale-95 transform"
                        >
                          Yes, Delete
                        </button>
                        <button
                          onClick={() => setShowDeleteConfirm(null)}
                          className="px-5 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm active:scale-95 transform"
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
