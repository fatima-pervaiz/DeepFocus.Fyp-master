import { useEffect, useState } from "react";

export default function useResultsTab(defaultTab = "videos") {
  const [tab, setTab] = useState(defaultTab);

  useEffect(() => {
    const handler = (e) => {
      const next = e?.detail;
      if (next === "videos" || next === "articles" || next === "courses") {
        setTab(next);
      }
    };

    window.addEventListener("setResultsTab", handler);
    return () => window.removeEventListener("setResultsTab", handler);
  }, []);

  return { tab, setTab };
}


