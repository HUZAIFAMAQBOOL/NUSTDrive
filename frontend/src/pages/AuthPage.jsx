import { useState } from "react";
import { authApi } from "../api/client";
import Logo from "../components/Logo";
import ToastBanner from "../components/ToastBanner";

export default function AuthPage({ onAuthSuccess, initialNotice, onClearInitialNotice }) {
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(initialNotice || null);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setNotice(null);
    if (onClearInitialNotice) onClearInitialNotice();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setNotice(null);

    if (mode === "register") {
      if (password !== confirmPassword) {
        setNotice({ type: "error", message: "Passwords do not match." });
        return;
      }
      setBusy(true);
      try {
        await authApi.register({ username, email, password });
        setMode("login");
        setPassword("");
        setConfirmPassword("");
        setNotice({
          type: "success",
          message:
            "Account created with an RSA-2048 key pair (private key encrypted with scrypt). You can now log in.",
        });
      } catch (err) {
        setNotice({ type: "error", message: err.message });
      } finally {
        setBusy(false);
      }
      return;
    }

    setBusy(true);
    try {
      const data = await authApi.login({ username, password });
      onAuthSuccess(data.user);
    } catch (err) {
      setNotice({ type: "error", message: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md animate-in">
        <div className="mb-7 flex flex-col items-center text-center">
          <Logo size="lg" showText={false} />
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-white">
            Welcome to{" "}
            <span className="bg-gradient-to-r from-indigo-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">
              NUSTDrive
            </span>
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Encrypted file vault with RBAC and tamper-evident audit logging
          </p>
        </div>

        <section className="glass rounded-3xl p-7 sm:p-8">
          <div className="seg mb-6 !grid w-full" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              onClick={() => switchMode("login")}
              className="seg-btn"
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "register"}
              onClick={() => switchMode("register")}
              className="seg-btn"
            >
              Register
            </button>
          </div>

          <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                {mode === "login" ? "Username or Email" : "Username"}
              </label>
              <input
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={mode === "login" ? "alice or alice@local.test" : "alice (3-32 chars)"}
                className="input w-full"
              />
            </div>

            {mode === "register" && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Email
                </label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alice@local.test"
                  className="input w-full"
                />
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Password
              </label>
              <input
                type="password"
                required
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === "register" ? "Min 8 chars, letters + digits" : "••••••••"}
                className="input w-full"
              />
            </div>

            {mode === "register" && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="input w-full"
                />
              </div>
            )}

            {mode === "register" && (
              <p className="glass-tint-amber rounded-xl px-3.5 py-2.5 text-xs leading-relaxed text-amber-100">
                Your RSA-2048 private key is encrypted using your password (scrypt). There is{" "}
                <strong>no password recovery</strong> in this MVP—forgetting your password makes your
                encrypted files unrecoverable.
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="btn btn-primary btn-lg btn-block mt-2"
            >
              {busy && (
                <span
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                  aria-hidden="true"
                />
              )}
              <span>
                {busy
                  ? mode === "login"
                    ? "Unlocking Vault..."
                    : "Generating RSA-2048 Keys..."
                  : mode === "login"
                  ? "Sign In & Unlock Session"
                  : "Create Secure Account"}
              </span>
            </button>
          </form>
        </section>

        <p className="mt-6 text-center text-xs text-slate-400/80">
          AES-256-GCM • RSA-2048 OAEP/PSS • Argon2id • scrypt • Hash-Chained Audit Log
        </p>
      </div>
    </main>
  );
}
