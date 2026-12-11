import { useEffect, useState } from "react";
import { authApi } from "./api/client";
import Logo from "./components/Logo";
import Navbar from "./components/Navbar";
import AdminDashboard from "./pages/AdminDashboard";
import AuthPage from "./pages/AuthPage";
import FilesDashboard from "./pages/FilesDashboard";

function getInitialTheme() {
  if (typeof window === "undefined") return "light";
  try {
    const saved = localStorage.getItem("nustdrive_theme");
    return saved === "dark" || saved === "light" ? saved : "light";
  } catch {
    return "light";
  }
}

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [authNotice, setAuthNotice] = useState(null);
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("nustdrive_theme", theme);
    } catch {
      // ignore storage restrictions
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", theme === "dark" ? "#16120f" : "#f5efe6");
    }
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  useEffect(() => {
    authApi
      .me()
      .then((profile) => setUser(profile))
      .catch(() => setUser(null))
      .finally(() => setCheckingSession(false));
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await authApi.logout();
      setAuthNotice({
        type: "info",
        message: "You have been signed out.",
      });
    } catch {
      setAuthNotice({ type: "info", message: "Session closed." });
    } finally {
      setUser(null);
      setLoggingOut(false);
    }
  };

  const handleSessionExpired = () => {
    setUser(null);
    setAuthNotice({
      type: "error",
      message: "Your session expired. Please sign in again.",
    });
  };

  if (checkingSession) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4">
        <div className="glass animate-in flex flex-col items-center gap-4 px-8 py-7 text-center">
          <Logo size="sm" />
          <div className="flex items-center gap-2.5 text-sm text-sub">
            <span
              className="h-4 w-4 animate-spin rounded-full border-2"
              style={{
                borderColor: "var(--accent-soft)",
                borderTopColor: "var(--accent)",
              }}
              aria-hidden="true"
            />
            <span>Loading NUSTDrive...</span>
          </div>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <AuthPage
        theme={theme}
        onToggleTheme={toggleTheme}
        onAuthSuccess={(profile) => {
          setAuthNotice(null);
          setUser(profile);
        }}
        initialNotice={authNotice}
        onClearInitialNotice={() => setAuthNotice(null)}
      />
    );
  }

  return (
    <div className="min-h-screen text-main">
      <Navbar
        user={user}
        theme={theme}
        onToggleTheme={toggleTheme}
        onLogout={handleLogout}
        loggingOut={loggingOut}
      />
      <div className="animate-in">
        {user.role === "admin" ? (
          <AdminDashboard user={user} onSessionExpired={handleSessionExpired} />
        ) : (
          <FilesDashboard user={user} onSessionExpired={handleSessionExpired} />
        )}
      </div>
    </div>
  );
}
