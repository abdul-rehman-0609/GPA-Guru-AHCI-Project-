import {
  LayoutDashboard,
  BookOpen,
  Timer,
  Lightbulb,
  BarChart3,
  LogOut,
  GraduationCap,
} from "lucide-react";
import { useApp } from "../AppContext";

interface SidebarProps {
  currentView: string;
  onViewChange: (view: string) => void;
}

export function Sidebar({
  currentView,
  onViewChange,
}: SidebarProps) {
  const { user, logout } = useApp();

  const menuItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      id: "courses",
      label: "Courses & Grades",
      icon: BookOpen,
    },
    { id: "study", label: "Study Tracker", icon: Timer },
    { id: "insights", label: "Insights", icon: Lightbulb },
    { id: "reports", label: "Reports", icon: BarChart3 },
  ];

  return (
    <div className="h-screen w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-gray-900">
              GPA Guru
            </h1>
            <p className="text-xs text-gray-600">
              {user.semester}
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
            <span className="text-sm font-semibold text-blue-700">
              {user.avatar}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {user.name}
            </p>
            <p className="text-xs text-gray-600 truncate">
              {user.email}
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-4 rounded-lg transition-all active:scale-95 transform ${
                isActive
                  ? "bg-indigo-50 text-indigo-700 font-medium shadow-sm"
                  : "text-gray-700 hover:bg-gray-50"
              }`}
            >
              <Icon
                className={`w-6 h-6 ${isActive ? "text-indigo-600" : "text-gray-500"}`}
              />
              <span className="text-base">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-200">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-4 rounded-lg text-red-600 hover:bg-red-50 transition-all active:scale-95 transform"
        >
          <LogOut className="w-6 h-6" />
          <span className="text-base">Logout</span>
        </button>
      </div>
    </div>
  );
}