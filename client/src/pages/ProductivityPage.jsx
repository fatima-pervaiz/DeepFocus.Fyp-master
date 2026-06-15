import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { getFocusStatsApi } from "../services/api";

import FocusTimer from "../components/productivity/FocusTimer";
import TaskPanel from "../components/productivity/TaskPanel";
import StudyMode from "../components/productivity/StudyMode";
import SessionStats from "../components/productivity/SessionStats";

const computeLocalStats = () => {
  try {
    const rawSessions = JSON.parse(localStorage.getItem("focusSessions") || "0");
    const focusSessions = Number.isFinite(rawSessions) ? rawSessions : 0;
    const rawTasks = JSON.parse(localStorage.getItem("deepfocusTasks") || "[]");
    const tasks = Array.isArray(rawTasks) ? rawTasks : [];
    const tasksCompleted = tasks.filter((t) => t?.completed).length;
    const totalMinutes = focusSessions * 25;

    return {
      focusSessions,
      totalMinutes,
      tasksCompleted,
      streak: Math.min(focusSessions, 7),
    };
  } catch {
    return { focusSessions: 0, totalMinutes: 0, tasksCompleted: 0, streak: 0 };
  }
};

const ProductivityPage = () => {
  const [activeTab, setActiveTab] = useState("timer");
  const { user } = useAuth();
  const [sidebarStats, setSidebarStats] = useState({ focusSessions: 0, totalMinutes: 0, tasksCompleted: 0, streak: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSidebarData = async () => {
      if (user) {
        try {
          const data = await getFocusStatsApi();
          setSidebarStats({
            focusSessions: data.focusSessions || 0,
            totalMinutes: data.totalMinutes || 0,
            tasksCompleted: data.tasksCompleted || 0,
            streak: data.streak || 0,
          });
        } catch {
          setSidebarStats(computeLocalStats());
        }
      } else {
        setSidebarStats(computeLocalStats());
      }
      setLoading(false);
    };

    fetchSidebarData();
    const interval = setInterval(fetchSidebarData, 10000);
    return () => clearInterval(interval);
  }, [user, activeTab]);

  const tools = [
    { id: "timer", name: "Focus Timer", iconClass: "bi-stopwatch-fill", desc: "Pomodoro sessions" },
    { id: "tasks", name: "Task Panel", iconClass: "bi-check-square-fill", desc: "Manage tasks" },
    { id: "study", name: "Study Mode", iconClass: "bi-book-half", desc: "Deep focus mode" },
    { id: "stats", name: "Analytics", iconClass: "bi-bar-chart-line-fill", desc: "Track progress" },
  ];

  const activeTool = tools.find((t) => t.id === activeTab);

  const renderContent = () => {
    switch (activeTab) {
      case "timer":
        return <FocusTimer />;
      case "tasks":
        return <TaskPanel />;
      case "study":
        return <StudyMode />;
      case "stats":
        return <SessionStats />;
      default:
        return <FocusTimer />;
    }
  };

  const hours = Math.round((sidebarStats.totalMinutes / 60) * 10) / 10;

  return (
    <div className="min-h-screen relative pb-16">
      {/* Decorative Blur Spheres */}
      <div className="absolute top-[15%] left-[5%] w-[450px] h-[450px] rounded-full bg-blue-300/10 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[15%] right-[5%] w-[550px] h-[550px] rounded-full bg-indigo-300/10 blur-[130px] pointer-events-none"></div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid items-start gap-8 lg:grid-cols-[300px_minmax(0,1fr)]">
          
          {/* Side Panel Hub */}
          <aside className="rounded-[2.5rem] border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-100/50 lg:sticky lg:top-28 relative overflow-hidden transition-all hover:shadow-2xl">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-800 to-indigo-600"></div>

            <p className="mb-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
              <i className="bi bi-lightning-charge-fill text-blue-700 mr-1"></i>DF Learning Tools
            </p>

            <nav className="space-y-2">
              {tools.map((tool) => {
                const active = activeTab === tool.id;

                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => setActiveTab(tool.id)}
                    className={
                      "flex w-full items-center gap-3.5 rounded-2xl border px-4 py-3.5 text-left transition-all duration-300 cursor-pointer active:scale-[0.97] " +
                      (active
                        ? "border-blue-800 bg-blue-800 text-white shadow-lg shadow-blue-800/15"
                        : "border-slate-100/80 bg-slate-50/50 text-slate-700 hover:border-blue-100 hover:bg-blue-50/40")
                    }
                  >
                    <div
                      className={
                        "rounded-xl p-2.5 transition shrink-0 " + (active ? "bg-blue-900/50 text-white" : "bg-white text-blue-800 border border-slate-100 shadow-sm")
                      }
                    >
                      <i className={`bi ${tool.iconClass} bi-md`}></i>
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-black leading-tight truncate">{tool.name}</p>
                      <p className={"mt-1 text-[10px] truncate " + (active ? "text-blue-100/90 font-semibold" : "text-slate-400 font-semibold")}>
                        {tool.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </nav>

            {/* Sidebar Live Stats Tracker */}
            <div className="mt-8 border-t border-slate-100 pt-6">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4">Total Progress</p>

              {loading ? (
                <div className="flex justify-center py-6">
                  <span className="animate-spin inline-block w-4 h-4 border-2 rounded-full border-t-transparent border-blue-800/60"></span>
                </div>
              ) : (
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between rounded-2xl bg-slate-50/70 border border-slate-100/80 p-3.5 hover:border-blue-100 transition">
                    <span className="text-xs font-bold text-slate-500 flex items-center gap-2"><i className="bi bi-clock-history text-blue-600"></i> Sessions</span>
                    <span className="text-xs font-black text-slate-800 bg-white border border-slate-100 px-2.5 py-1 rounded-lg">{sidebarStats.focusSessions}</span>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl bg-slate-50/70 border border-slate-100/80 p-3.5 hover:border-blue-100 transition">
                    <span className="text-xs font-bold text-slate-500 flex items-center gap-2"><i className="bi bi-hourglass-split text-indigo-600"></i> Hours</span>
                    <span className="text-xs font-black text-slate-800 bg-white border border-slate-100 px-2.5 py-1 rounded-lg">{hours}h</span>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl bg-slate-50/70 border border-slate-100/80 p-3.5 hover:border-blue-100 transition">
                    <span className="text-xs font-bold text-slate-500 flex items-center gap-2"><i className="bi bi-check2-circle text-emerald-600"></i> Completed</span>
                    <span className="text-xs font-black text-slate-800 bg-white border border-slate-100 px-2.5 py-1 rounded-lg">{sidebarStats.tasksCompleted}</span>
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* Main Action Content Area */}
          <main className="flex min-w-0 justify-center">
            <div className="w-full">
              {/* Active Tab Panel Title */}
              <div className="mb-6 flex items-center gap-4">
                <div className="rounded-2xl bg-gradient-to-br from-blue-800 to-blue-600 p-4 text-white shadow-lg shadow-blue-800/20 animate-float">
                  <i className={`bi ${activeTool?.iconClass} bi-lg`}></i>
                </div>

                <div>
                  <h2 className="text-2xl font-black text-slate-800 tracking-tight leading-none">{activeTool?.name}</h2>
                  <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest mt-1.5">{activeTool?.desc}</p>
                </div>
              </div>

              {/* Central Component Screen */}
              <div className="rounded-[2.5rem] border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-100/50 sm:p-8 transition duration-300 hover:shadow-2xl">
                {renderContent()}
              </div>
            </div>
          </main>

        </div>
      </div>
    </div>
  );
};

export default ProductivityPage;
