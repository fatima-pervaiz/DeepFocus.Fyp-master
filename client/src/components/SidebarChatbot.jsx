import { useState, useRef, useEffect } from "react";
import { searchQuery } from "../services/api";

const PRESET_PROMPTS = [
  { text: "React Hooks Path", icon: "bi-braces" },
  { text: "Explain Docker Containers", icon: "bi-box-seam" },
  { text: "Dijkstra's Algorithm", icon: "bi-diagram-3" },
  { text: "💡 How Search is Optimized", icon: "bi-patch-check" }
];

export default function SidebarChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      sender: "ai",
      text: "Hi! I'm your DeepFocus Learning Assistant. Type a topic below to get a custom learning path, or ask a programming question!",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async (textToSend) => {
    const text = textToSend || input.trim();
    if (!text) return;

    if (!textToSend) setInput("");

    // Add user message
    const userMsg = { id: `user_${Date.now()}`, sender: "user", text };
    setMessages((prev) => [...prev, userMsg]);

    setLoading(true);

    const lowerText = text.toLowerCase();
    if (
      lowerText.includes("search") || 
      lowerText.includes("engine") || 
      lowerText.includes("optimize") || 
      lowerText.includes("works") || 
      lowerText.includes("better")
    ) {
      const explanation = `I use a **Multi-Stage Query Optimization Engine** to make searching better:\n\n` +
        `1. 🧠 **Query Expansion**: Automatically appends related technical subtopics (e.g., searching "Docker" expands to check for orchestration, compose, and containers).\n\n` +
        `2. 🎯 **Source Ranking (Multi-provider)**: Parallel searches across Wikipedia, DuckDuckGo HTML, and Google CSE.\n\n` +
        `3. 🎓 **Authority Prioritization**: Promotes trusted academic & official docs (like MDN, React.dev, Harvard CS50, MIT OCW) over standard sites.\n\n` +
        `4. ⚡ **Smart Local Fallbacks**: If web endpoints are rate-limited or offline, it instantly retrieves curated learning assets so you're never blocked!`;
      
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            id: `ai_explain_${Date.now()}`,
            sender: "ai",
            text: explanation,
          },
        ]);
        setLoading(false);
      }, 600);
      return;
    }

    try {
      // Fetch dynamic results & AI helper from search
      const res = await searchQuery(text);
      const aiData = res.data?.ai;

      let replyText = "";
      let pathSteps = [];

      if (aiData) {
        if (aiData.isChat) {
          replyText = aiData.chatReply || "Hello! How can I help you today?";
          pathSteps = [];
        } else {
          replyText = `Here is what I found for "${text}":\n\n* **Expanded Topics**: ${aiData.expandedQuery}\n\nBelow is your step-by-step learning path:`;
          pathSteps = aiData.learningPath || [];
        }
      } else {
        replyText = `I couldn't find a structured learning path for "${text}". Try searching other basic computer science concepts!`;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `ai_${Date.now()}`,
          sender: "ai",
          text: replyText,
          learningPath: pathSteps,
        },
      ]);
    } catch (err) {
      console.error("[SidebarChatbot] Error:", err.message);
      // fallback response
      setMessages((prev) => [
        ...prev,
        {
          id: `ai_err_${Date.now()}`,
          sender: "ai",
          text: `Here is a local reference for **${text}**:\n\n1. Foundational overview (Beginner level)\n2. Advanced optimizations & practices.\n\n*Sign in or verify connection to load live YouTube lessons and external structured courses.*`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-br from-blue-800 to-indigo-600 text-white shadow-2xl hover:scale-110 active:scale-95 transition-all duration-300 cursor-pointer border border-white/20 relative group"
          title="Ask Deep AI Assistant"
        >
          <i className="bi bi-robot text-2xl"></i>
          {/* Subtle notification badge */}
          <span className="absolute -top-1 -right-1 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-indigo-500 text-[8px] font-black items-center justify-center text-white">1</span>
          </span>
          {/* Tooltip */}
          <span className="absolute right-16 bg-slate-900 text-white text-[10px] font-bold px-3 py-1.5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap shadow-md">
            Ask Deep AI Assistant
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 w-[380px] max-w-[calc(100vw-2rem)] h-[580px] max-h-[calc(100vh-8rem)] rounded-[2.5rem] border border-slate-200/80 bg-white p-5 shadow-2xl overflow-hidden flex flex-col transition duration-300 hover:shadow-2xl">
      {/* Top Banner Accent */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-800 to-indigo-600"></div>

      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-gradient-to-br from-blue-800 to-indigo-600 p-2.5 text-white shadow-md shadow-blue-800/10">
            <i className="bi bi-robot bi-md"></i>
          </div>
          <div>
            <h3 className="text-xs font-black text-slate-800">Deep AI Assistant</h3>
            <p className="text-[9px] text-slate-450 font-bold uppercase tracking-wider">Interactive Tutor</p>
          </div>
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="w-8 h-8 rounded-xl bg-slate-50 border border-slate-150/70 hover:bg-slate-100 text-slate-500 hover:text-slate-700 flex items-center justify-center transition cursor-pointer"
          title="Minimize Chat"
        >
          <i className="bi bi-dash-lg"></i>
        </button>
      </div>

      {/* Message Area */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1 scrollbar-thin">
        {messages.map((msg) => {
          const isUser = msg.sender === "user";
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed ${
                  isUser
                    ? "bg-blue-700 text-white rounded-tr-none font-semibold shadow-md shadow-blue-900/10"
                    : "bg-slate-50 border border-slate-150/70 text-slate-700 rounded-tl-none font-medium"
                }`}
              >
                {msg.text.split("\n").map((line, i) => (
                  <p key={i} className={i > 0 ? "mt-1.5" : ""}>
                    {line}
                  </p>
                ))}

                {/* Render learning path steps if chatbot returned any */}
                {msg.learningPath && msg.learningPath.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {msg.learningPath.map((step) => (
                      <div
                        key={step.step}
                        className="p-2.5 bg-white border border-slate-100 rounded-xl space-y-1"
                      >
                        <p className="text-[9px] font-black text-blue-800 uppercase tracking-widest leading-none">
                          Step {step.step}
                        </p>
                        <a
                          href={step.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] font-extrabold text-slate-800 hover:text-blue-700 transition line-clamp-1"
                        >
                          {step.titleLink || step.title}
                        </a>
                        <p className="text-[10px] text-slate-500 font-semibold leading-normal">
                          {step.description}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Loading / Typing indicator */}
        {loading && (
          <div className="flex items-center gap-2 text-slate-400">
            <div className="rounded-xl bg-slate-50 border border-slate-100 p-2.5 shrink-0">
              <span className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-slate-450 rounded-full animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-slate-450 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                <span className="w-1.5 h-1.5 bg-slate-450 rounded-full animate-bounce [animation-delay:0.4s]"></span>
              </span>
            </div>
            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">AI is thinking...</span>
          </div>
        )}
        <div ref={scrollRef}></div>
      </div>

      {/* Preset Prompts List */}
      {messages.length === 1 && (
        <div className="py-2 shrink-0 space-y-1.5 border-t border-slate-100">
          <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Suggested Topics</p>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_PROMPTS.map((p) => (
              <button
                key={p.text}
                onClick={() => handleSend(p.text)}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50 hover:bg-slate-100 hover:border-blue-200 px-3 py-1.5 text-[10px] font-bold text-slate-600 transition cursor-pointer"
              >
                <i className={`bi ${p.icon} text-blue-700`}></i>
                {p.text}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex gap-2 pt-3 border-t border-slate-100 shrink-0"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask AI tutor anything..."
          disabled={loading}
          className="flex-1 h-11 pl-4 pr-3 bg-slate-50 border border-slate-200/80 rounded-xl outline-none focus:ring-4 focus:ring-blue-800/10 focus:border-blue-800 transition text-slate-800 text-xs font-semibold placeholder:text-slate-400/80"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-800 to-blue-600 hover:from-blue-900 hover:to-blue-700 text-white flex items-center justify-center shadow-md shadow-blue-800/10 transition active:scale-[0.95] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <i className="bi bi-send-fill text-sm"></i>
        </button>
      </form>
    </div>
  );
}
