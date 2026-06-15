import { useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

const COURSE_STORAGE_PREFIX = "course:";

const CoursePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { courseId } = useParams();
  const [copied, setCopied] = useState(false);

  const stateCourse = useMemo(() => location.state?.course || null, [location.state]);

  const storedCourse = useMemo(() => {
    if (stateCourse || !courseId) return null;

    try {
      const raw = window.localStorage.getItem(`${COURSE_STORAGE_PREFIX}${courseId}`);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, [courseId, stateCourse]);

  const course =
    stateCourse ||
    storedCourse || {
      title: "Introduction to Advanced Algorithms & Data Structures",
      platform: "Coursera",
      url: "https://example.com",
      template: "Specialization-style",
      snippet: "Master the foundational and advanced concepts of computer science algorithms. Learn complex trees, graph algorithms, dynamic programming, and scale up your technical interviewing skills.",
      category: "Computer Science",
      level: "Intermediate",
      isFree: true,
    };

  const category = course.category || "Technology";
  const level = course.level || "Beginner";
  const platform = course.platform || "Educational Platform";
  const template = course.template || "Video Tutorial Bundle";

  const handleCopyLink = () => {
    if (course.url) {
      navigator.clipboard?.writeText(course.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const dynamicModules = [
    { title: "Module 1: Foundations & Advanced Analysis", topics: ["Asymptotic notation and recurrence relations", "Master theorem implementation", "Amortized complexity and memory structures"] },
    { title: "Module 2: Balance Trees & Self-Organizing Lists", topics: ["Red-Black trees and AVL rotation mechanics", "B-Trees and external memory search pathways", "Tries and pattern matching automation"] },
    { title: "Module 3: Graph Traversal & Optimization Models", topics: ["Dijkstra's and A* pathfinding networks", "Minimum spanning trees (Kruskal & Prim)", "Network flows and bipartite matching applications"] },
    { title: "Module 4: Dynamic Programming Paradigms", topics: ["Memoization vs. Tabulation designs", "Knapsack variants and matrix chain multiplications", "Longest common subsequence structures"] }
  ];

  return (
    <div className="min-h-screen pb-16 relative">
      {/* Background gradients */}
      <div className="absolute top-[12%] left-[8%] w-[450px] h-[450px] rounded-full bg-blue-300/10 blur-[130px] pointer-events-none"></div>
      <div className="absolute bottom-[18%] right-[8%] w-[550px] h-[550px] rounded-full bg-indigo-300/10 blur-[140px] pointer-events-none"></div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative">
        
        {/* Back Button Action */}
        <button
          onClick={() => navigate(-1)}
          className="mb-6 rounded-xl border border-slate-250/60 bg-slate-50 hover:bg-slate-100 px-4 py-2 text-xs font-black uppercase tracking-wider text-slate-700 transition cursor-pointer active:scale-[0.97] inline-flex items-center gap-2"
        >
          <i className="bi bi-arrow-left-short bi-md leading-none"></i>
          Back to results
        </button>

        {/* Dynamic Card Container */}
        <div className="overflow-hidden rounded-[2.5rem] border border-slate-200/80 bg-white shadow-xl shadow-slate-100/50 relative mb-8">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-800 via-indigo-600 to-cyan-500"></div>

          <div className="p-6 sm:p-10">
            {/* Tag Badges */}
            <div className="mb-5 flex flex-wrap items-center gap-2.5">
              <span className="rounded-xl border border-blue-100/50 bg-blue-50/80 px-3.5 py-1 text-[10px] font-black uppercase tracking-widest text-blue-800">
                {course.isFree ? "Free Access" : "Premium Enrolled"}
              </span>

              <span className="text-xs text-slate-400 font-extrabold tracking-widest uppercase flex items-center gap-1.5">
                <i className="bi bi-mortarboard-fill text-blue-700"></i> {platform} | {template}
              </span>
            </div>

            {/* Course Title */}
            <h1 className="mb-4 text-3xl sm:text-4xl font-black text-slate-800 tracking-tight leading-tight">
              {course.title}
            </h1>

            {/* Platform parameters */}
            <div className="mb-6 flex flex-wrap gap-2.5">
              <span className="rounded-xl border border-slate-150/70 bg-slate-50/70 px-3.5 py-1.5 text-xs font-bold text-slate-655 flex items-center gap-1.5">
                <i className="bi bi-tags-fill text-blue-800"></i>Category: <strong className="text-slate-800 font-black">{category}</strong>
              </span>
              <span className="rounded-xl border border-slate-150/70 bg-slate-50/70 px-3.5 py-1.5 text-xs font-bold text-slate-655 flex items-center gap-1.5">
                <i className="bi bi-bar-chart-fill text-blue-800"></i>Level: <strong className="text-slate-800 font-black">{level}</strong>
              </span>
            </div>

            {/* Snippet / Course description */}
            {course.snippet && (
              <div className="mb-8 p-5 bg-gradient-to-br from-slate-50 to-white border border-slate-150 rounded-[1.5rem] relative overflow-hidden shadow-inner">
                <div className="absolute top-0 left-0 w-1 h-full bg-blue-800"></div>
                <p className="text-xs sm:text-sm font-semibold text-slate-650 leading-relaxed">
                  {course.snippet}
                </p>
              </div>
            )}

            {/* Interactive Actions Grid */}
            <div className="flex flex-col gap-3.5 sm:flex-row mt-6">
              {course.url ? (
                <a
                  href={course.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 rounded-xl bg-blue-850 hover:bg-blue-900 text-white text-xs font-black uppercase tracking-widest px-6 py-4 shadow-md shadow-blue-800/10 transition text-center inline-flex items-center justify-center gap-2 cursor-pointer active:scale-[0.97]"
                >
                  <i className="bi bi-send-check-fill"></i>
                  Launch Course Workspace
                </a>
              ) : (
                <div className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-6 py-4 text-center text-xs font-bold text-slate-400">
                  <i className="bi bi-slash-circle-fill mr-1"></i>Enrolling link not currently available
                </div>
              )}

              <button
                onClick={handleCopyLink}
                className="rounded-xl border border-slate-250/60 bg-slate-50 hover:bg-slate-150 px-6 py-4 text-xs font-black uppercase tracking-widest text-slate-700 transition cursor-pointer active:scale-[0.97] inline-flex items-center justify-center gap-1.5"
              >
                <i className={`bi ${copied ? "bi-check-circle-fill text-emerald-600" : "bi-link-45deg"}`}></i>
                {copied ? "Link Copied!" : "Copy Syllabus URL"}
              </button>
            </div>
          </div>

          {/* Dynamic Module Breakdown */}
          <div className="border-t border-slate-150/80 px-6 sm:px-10 py-8 bg-slate-50/30">
            <h2 className="mb-6 text-sm font-black uppercase tracking-[0.15em] text-slate-800 flex items-center gap-2">
              <i className="bi bi-menu-app-fill text-blue-700"></i>Syllabus Curriculum Breakdown
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {dynamicModules.map((module, mIdx) => (
                <div key={mIdx} className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-blue-200 transition shadow-sm">
                  <h3 className="text-xs font-black text-slate-850 flex items-center gap-2 border-b border-slate-100 pb-3 mb-3">
                    <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-blue-50 border border-blue-100 text-blue-800 text-[10px] font-black">{mIdx + 1}</span>
                    {module.title}
                  </h3>
                  <ul className="space-y-2 text-[11px] font-semibold text-slate-500">
                    {module.topics.map((topic, tIdx) => (
                      <li key={tIdx} className="flex gap-2 items-start">
                        <i className="bi bi-circle-fill text-blue-650 mt-1 shrink-0 text-[6px]"></i>
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Platform value assurances */}
          <div className="border-t border-slate-150/70 px-6 pb-8 pt-7 sm:px-10 bg-slate-50/50">
            <h2 className="mb-4 text-xs font-black uppercase tracking-widest text-slate-800 flex items-center gap-2">
              <i className="bi bi-shield-check-fill text-blue-700"></i>What DeepFocus guarantees
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-bold text-slate-655">
              {[
                "Comprehensive visual video modules matching leading academic benchmarks.",
                "Guided code-editor templates and robust dynamic algorithms simulations.",
                "Highly-vetted conceptual outlines and comprehensive article summaries.",
                "Instant tracking inside your central analytics focus hub dashboard."
              ].map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-lg bg-blue-50 border border-blue-100 text-blue-800 text-[10px] font-black">{idx + 1}</span>
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
};

export default CoursePage;
