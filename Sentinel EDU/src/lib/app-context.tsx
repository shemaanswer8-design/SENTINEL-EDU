import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "rw";
export type Theme = "system" | "light" | "dark";

/** Change this one constant to make a different theme the first-visit default. */
export const DEFAULT_THEME: Theme = "system";
export const THEME_STORAGE_KEY = "umwarimu.theme";
const THEME_COLORS = { light: "#f7f9fc", dark: "#0a0e18" } as const;

function systemTheme(): "light" | "dark" {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

type Dict = Record<string, { en: string; rw: string }>;

const dict: Dict = {
  "nav.dashboard": { en: "Dashboard", rw: "Imbonerahamwe" },
  "nav.students": { en: "Students", rw: "Abanyeshuri" },
  "nav.analytics": { en: "Analytics", rw: "Isesengura" },
  "nav.tutor": { en: "AI Tutor", rw: "Mwarimu AI" },
  "nav.entry": { en: "Marks & Attendance", rw: "Amanota n'Ubwitabire" },
  "nav.messages": { en: "Messages", rw: "Ubutumwa" },
  "nav.notifications": { en: "Notifications", rw: "Ubutumwa" },
  "nav.settings": { en: "Settings", rw: "Igenamiterere" },
  "nav.adminStaff": { en: "Manage Staff", rw: "Gucunga abakozi" },
  "nav.adminStudents": { en: "Manage Students", rw: "Gucunga abanyeshuri" },
  "dash.sub": {
    en: "Here's what is happening with your students today.",
    rw: "Dore ibiri kubaho ku banyeshuri bawe uyu munsi.",
  },
  "metric.students": { en: "Students", rw: "Abanyeshuri" },
  "metric.avg": { en: "Avg Score", rw: "Impuzandengo" },
  "metric.attendance": { en: "Attendance", rw: "Kwitabira" },
  "metric.support": { en: "Need Support", rw: "Bakeneye Ubufasha" },
  "insight.title": { en: "Sentinel EDU Insight", rw: "Inama ya Sentinel EDU" },
  "status.title": { en: "Student Support Status", rw: "Uko abanyeshuri bahagaze" },
  "status.ontrack": { en: "On Track", rw: "Bagenda neza" },
  "status.improving": { en: "Improving", rw: "Batera imbere" },
  "status.support": { en: "Need Support", rw: "Bakeneye ubufasha" },
  "status.risk": { en: "At Risk", rw: "Bafite ikibazo" },
  "tutor.placeholder": { en: "Ask anything...", rw: "Baza ikibazo icyo ari cyo cyose..." },
  "tutor.practice": { en: "Practice", rw: "Imyitozo" },
  "tutor.simpler": { en: "Explain simpler", rw: "Sobanura byoroshye" },
  "tutor.plan": { en: "Study plan", rw: "Gahunda y'kwiga" },
  "common.viewStudents": { en: "View Students", rw: "Reba abanyeshuri" },
  "common.lastUpdated": { en: "Last updated", rw: "Byavuguruwe" },
  "common.search": { en: "Search students, subjects...", rw: "Shakisha abanyeshuri, amasomo..." },
};

type AppState = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
  reduceMotion: boolean;
  setReduceMotion: (v: boolean) => void;
  theme: Theme;
  resolvedTheme: "light" | "dark";
  setTheme: (t: Theme) => void;
};

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  const [reduceMotion, setReduceMotionState] = useState(false);
  const [theme, setThemeState] = useState<Theme>(DEFAULT_THEME);
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("dark");

  useEffect(() => {
    const l = localStorage.getItem("umwarimu.lang") as Lang | null;
    if (l === "en" || l === "rw") setLangState(l);
    // An explicit saved choice wins; otherwise follow the operating-system preference.
    const savedMotion = localStorage.getItem("umwarimu.reduceMotion");
    setReduceMotionState(
      savedMotion === null
        ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
        : savedMotion === "1",
    );
    const th = localStorage.getItem(THEME_STORAGE_KEY);
    if (th === "light" || th === "dark" || th === "system") setThemeState(th);
  }, []);

  // Apply the theme class, keep it in sync with the OS when set to "system",
  // and update the browser UI colour.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const resolved = theme === "system" ? systemTheme() : theme;
      setResolvedTheme(resolved);
      document.documentElement.classList.toggle("dark", resolved === "dark");
      document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
        m.removeAttribute("media");
        m.setAttribute("content", THEME_COLORS[resolved]);
      });
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme]);

  useEffect(() => {
    document.documentElement.classList.toggle("reduce-motion", reduceMotion);
  }, [reduceMotion]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem("umwarimu.lang", l);
  }, []);

  const setReduceMotion = useCallback((v: boolean) => {
    setReduceMotionState(v);
    localStorage.setItem("umwarimu.reduceMotion", v ? "1" : "0");
  }, []);

  const setTheme = useCallback((th: Theme) => {
    setThemeState(th);
    localStorage.setItem(THEME_STORAGE_KEY, th);
  }, []);

  const t = useCallback((key: string) => dict[key]?.[lang] ?? key, [lang]);

  return (
    <AppContext.Provider
      value={{ lang, setLang, t, reduceMotion, setReduceMotion, theme, resolvedTheme, setTheme }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
