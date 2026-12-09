import { useEffect, useState } from "react";
import { authApi } from "./api/client";
import Logo from "./components/Logo";
import Navbar from "./components/Navbar";
import AdminDashboard from "./pages/AdminDashboard";
import AuthPage from "./pages/AuthPage";
import FilesDashboard from "./pages/FilesDashboard";

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [authNotice, setAuthNotice] = useState(null);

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
        message: "Signed out. Your unlocked RSA private key has been evicted from server memory.",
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
      message: "Your session expired or was locked. Please sign in again.",
    });
  };

  if (checkingSession) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4">
        <div className="glass animate-in flex flex-col items-center gap-4 px-8 py-7 text-center">
          <Logo size="sm" />
          <div className="flex items-center gap-2.5 text-sm text-slate-300">
            <span
              className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-400/30 border-t-indigo-400"
              aria-hidden="true"
            />
            <span>Checking secure session...</span>
          </div>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <AuthPage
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
    <div className="min-h-screen text-slate-100">
      <Navbar user={user} onLogout={handleLogout} loggingOut={loggingOut} />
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
