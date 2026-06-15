import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getTasksApi,
  createTaskApi,
  updateTaskApi,
  deleteTaskApi,
  clearCompletedTasksApi,
} from "../../services/api";

const TaskPanel = () => {
  const { user } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // ─── Fetch tasks on mount and user change ───
  useEffect(() => {
    const loadTasks = async () => {
      if (user) {
        setLoading(true);
        try {
          const data = await getTasksApi();
          setTasks(data);
        } catch (err) {
          console.error("[TaskPanel] Failed to load tasks from server:", err.message);
          // Fallback to local storage
          const saved = localStorage.getItem("deepfocusTasks");
          if (saved) setTasks(JSON.parse(saved));
        } finally {
          setLoading(false);
        }
      } else {
        const saved = localStorage.getItem("deepfocusTasks");
        if (saved) setTasks(JSON.parse(saved));
      }
    };
    loadTasks();
  }, [user]);

  // ─── Persist to localStorage for guests ───
  useEffect(() => {
    if (!user) {
      localStorage.setItem("deepfocusTasks", JSON.stringify(tasks));
    }
  }, [tasks, user]);

  // ─── Add Task ───
  const addTask = useCallback(async (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    if (user) {
      setSaving(true);
      try {
        const newTask = await createTaskApi(inputValue.trim());
        setTasks((prev) => [newTask, ...prev]);
      } catch (err) {
        console.error("[TaskPanel] Failed to create task:", err.message);
      } finally {
        setSaving(false);
      }
    } else {
      const newTask = {
        _id: Date.now().toString(),
        text: inputValue.trim(),
        completed: false,
        createdAt: new Date().toISOString(),
      };
      setTasks((prev) => [newTask, ...prev]);
    }
    setInputValue("");
  }, [inputValue, user]);

  // ─── Toggle Completion ───
  const toggleTask = useCallback(async (id, currentState) => {
    // Optimistic update
    setTasks((prev) =>
      prev.map((t) => (t._id === id ? { ...t, completed: !t.completed } : t))
    );

    if (user) {
      try {
        await updateTaskApi(id, { completed: !currentState });
      } catch (err) {
        console.error("[TaskPanel] Failed to toggle task:", err.message);
        // Rollback
        setTasks((prev) =>
          prev.map((t) => (t._id === id ? { ...t, completed: currentState } : t))
        );
      }
    }
  }, [user]);

  // ─── Delete Task ───
  const deleteTask = useCallback(async (id) => {
    setTasks((prev) => prev.filter((t) => t._id !== id));

    if (user) {
      try {
        await deleteTaskApi(id);
      } catch (err) {
        console.error("[TaskPanel] Failed to delete task:", err.message);
      }
    }
  }, [user]);

  // ─── Clear Completed ───
  const clearCompleted = useCallback(async () => {
    setTasks((prev) => prev.filter((t) => !t.completed));

    if (user) {
      try {
        await clearCompletedTasksApi();
      } catch (err) {
        console.error("[TaskPanel] Failed to clear completed tasks:", err.message);
      }
    }
  }, [user]);

  const filteredTasks = tasks.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <div className="space-y-6">
      {/* Guest notice */}
      {!user && (
        <div className="rounded-2xl bg-amber-50/70 border border-amber-200/60 px-4 py-3 text-xs font-bold text-amber-800 flex items-center gap-2">
          <i className="bi bi-cloud-slash-fill text-amber-700"></i>
          <span>Tasks are saved locally. <a href="/login" className="underline font-extrabold text-blue-800">Log in</a> to sync to the cloud database.</span>
        </div>
      )}

      {/* INPUT CARD */}
      <div className="rounded-[2rem] border border-slate-200/80 bg-white p-5 shadow-sm">
        <form onSubmit={addTask} className="flex gap-2">
          <div className="relative flex-1">
            <i className="bi bi-plus-circle-dotted absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
            <input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Create a new deep-learning milestone..."
              disabled={saving}
              className="w-full h-12 pl-11 pr-4 bg-slate-50 border border-slate-200/80 rounded-xl outline-none focus:ring-4 focus:ring-blue-800/10 focus:border-blue-800 transition text-slate-855 text-sm font-semibold shadow-inner"
            />
          </div>
          <button
            type="submit"
            disabled={saving || !inputValue.trim()}
            className="px-6 h-12 rounded-xl bg-blue-800 text-white text-xs font-bold hover:bg-blue-900 shadow-md shadow-blue-800/10 transition flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer active:scale-[0.97]"
          >
            {saving ? (
              <span className="spinner-border spinner-border-sm animate-spin inline-block w-3.5 h-3.5 border border-t-transparent rounded-full mr-1" role="status"></span>
            ) : (
              <i className="bi bi-plus-lg"></i>
            )}
            Add
          </button>
        </form>

        {/* FILTERS */}
        <div className="flex gap-1.5 mt-4">
          {[
            { id: "all", label: "All Milestones" },
            { id: "active", label: "Active" },
            { id: "completed", label: "Completed" },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition cursor-pointer active:scale-[0.96] ${
                filter === f.id
                  ? "bg-blue-800 text-white shadow-md shadow-blue-800/10"
                  : "bg-slate-50 text-slate-650 border border-slate-200 hover:bg-slate-100"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* TASK LIST */}
      <div className="rounded-[2rem] border border-slate-200/80 bg-white shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-slate-400">
            <span className="spinner-border spinner-border-sm animate-spin inline-block w-5 h-5 border-2 rounded-full border-t-transparent text-blue-800 mr-3" role="status"></span>
            <span className="text-xs font-extrabold uppercase tracking-widest">Loading milestones...</span>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="text-center py-16 px-6">
            <div className="h-12 w-12 rounded-2xl bg-slate-50 text-slate-400 flex items-center justify-center mx-auto mb-4 border border-slate-100 shadow-inner">
              <i className="bi bi-clipboard2-minus bi-md"></i>
            </div>
            <p className="text-xs text-slate-450 font-bold uppercase tracking-wider">
              {filter === "all" ? "No milestones listed yet. Create one above!" : `No ${filter} milestones.`}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100/80">
            {filteredTasks.map((task) => (
              <div
                key={task._id || task.id}
                className="flex items-center gap-4 p-4 hover:bg-slate-50/50 transition group"
              >
                <button
                  type="button"
                  onClick={() => toggleTask(task._id || task.id, task.completed)}
                  className={`w-6 h-6 rounded-lg border-2 flex-shrink-0 flex items-center justify-center transition cursor-pointer active:scale-[0.90] ${
                    task.completed
                      ? "bg-blue-800 border-blue-800 text-white shadow-sm shadow-blue-800/10"
                      : "border-slate-350 bg-white hover:border-blue-800"
                  }`}
                >
                  {task.completed && <i className="bi bi-check-lg text-white font-extrabold text-[11px]"></i>}
                </button>

                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-semibold truncate transition ${
                    task.completed ? "line-through text-slate-400" : "text-slate-800"
                  }`}>
                    {task.text}
                  </p>
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wide">
                    {new Date(task.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>

                <button
                  onClick={() => deleteTask(task._id || task.id)}
                  className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-600 transition text-sm font-extrabold px-2.5 cursor-pointer"
                >
                  <i className="bi bi-trash3-fill"></i>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* STATS */}
      <div className="rounded-[2rem] border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <i className="bi bi-clipboard2-data-fill text-blue-700"></i>
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-700">Task Overview</h3>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-center">
            <p className="text-[10px] text-slate-450 font-bold uppercase tracking-wider">Total</p>
            <p className="text-2xl font-black text-slate-800 mt-1 leading-none">{tasks.length}</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-100 text-center">
            <p className="text-[10px] text-emerald-700 font-bold uppercase tracking-wider">Completed</p>
            <p className="text-2xl font-black text-emerald-700 mt-1 leading-none">{completedCount}</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-100 text-center">
            <p className="text-[10px] text-amber-700 font-bold uppercase tracking-wider">Remaining</p>
            <p className="text-2xl font-black text-amber-700 mt-1 leading-none">{tasks.length - completedCount}</p>
          </div>
        </div>

        {completedCount > 0 && (
          <button
            onClick={clearCompleted}
            className="mt-4 w-full py-3 rounded-xl bg-red-50 hover:bg-red-100/80 text-red-600 border border-red-200/80 text-xs font-bold transition duration-200 cursor-pointer active:scale-[0.98]"
          >
            <i className="bi bi-check2-all mr-1.5"></i>
            Clear {completedCount} Completed Milestone{completedCount !== 1 ? "s" : ""}
          </button>
        )}
      </div>
    </div>
  );
};

export default TaskPanel;