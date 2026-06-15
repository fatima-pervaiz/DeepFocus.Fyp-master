import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { getFocusStatsApi } from "../../services/api";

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

const SessionStats = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ focusSessions: 0, totalMinutes: 0, tasksCompleted: 0, streak: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      if (user) {
        try {
          const data = await getFocusStatsApi();
          setStats({
            focusSessions: data.focusSessions || 0,
            totalMinutes: data.totalMinutes || 0,
            tasksCompleted: data.tasksCompleted || 0,
            streak: data.streak || 0,
          });
        } catch (err) {
          console.error("Failed to load online focus stats, using local:", err.message);
          setStats(computeLocalStats());
        }
      } else {
        setStats(computeLocalStats());
      }
      setLoading(false);
    };

    fetchStats();
  }, [user]);

  const hours = Math.round((stats.totalMinutes / 60) * 10) / 10;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-400">
        <span className="animate-spin inline-block w-6 h-6 border-2 rounded-full border-t-transparent border-blue-800 mr-3"></span>
        <span className="text-xs font-extrabold uppercase tracking-widest">Loading Analytics...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Overview Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Focus Hours", value: `${hours}h`, icon: "bi-clock-history", color: "text-blue-700 bg-blue-50/80 border-blue-100" },
          { label: "Completed Sessions", value: stats.focusSessions, icon: "bi-check2-circle", color: "text-emerald-700 bg-emerald-50/80 border-emerald-100" },
          { label: "Tasks Done", value: stats.tasksCompleted, icon: "bi-clipboard-check-fill", color: "text-indigo-700 bg-indigo-50/80 border-indigo-100" },
          { label: "Current Streak", value: `${stats.streak} days`, icon: "bi-fire", color: "text-amber-700 bg-amber-50/80 border-amber-100" },
        ].map((item, index) => (
          <div
            key={index}
            className={`rounded-2xl border p-5 flex flex-col justify-between hover:shadow-lg transition duration-300 bg-white`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{item.label}</span>
              <div className={`p-2 rounded-xl border ${item.color.split(" ")[1]} ${item.color.split(" ")[2]} ${item.color.split(" ")[0]} shrink-0`}>
                <i className={`bi ${item.icon} bi-sm`}></i>
              </div>
            </div>
            <p className="text-2xl font-black text-slate-800 leading-none">{item.value}</p>
          </div>
        ))}
      </div>

      {/* Detail Analytics Card */}
      <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="rounded-xl bg-blue-50 border border-blue-100 p-2.5 text-blue-700">
            <i className="bi bi-bar-chart-line-fill"></i>
          </div>
          <div>
            <h4 className="text-sm font-black text-slate-800">Weekly Target Performance</h4>
            <p className="text-[10px] text-slate-400 font-semibold">Visualizing progress towards the 7-day focus streak</p>
          </div>
        </div>

        {/* Progress Bar Visualizer */}
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
              <span>Streak Milestone</span>
              <span>{stats.streak} / 7 days</span>
            </div>
            <div className="h-3.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/40 p-0.5">
              <div
                style={{ width: `${(stats.streak / 7) * 100}%` }}
                className="h-full bg-gradient-to-r from-blue-800 to-indigo-600 rounded-full transition-all duration-1000"
              ></div>
            </div>
          </div>

          <p className="text-xs font-semibold text-slate-500 leading-relaxed bg-slate-50 border border-slate-100 rounded-2xl p-4 mt-4">
            💡 <span className="font-bold text-slate-700">Focus Tip:</span> Aim for at least one 25-minute Pomodoro session every day to maintain your learning streak and accelerate retention.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SessionStats;
