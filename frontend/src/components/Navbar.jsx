import Logo from "./Logo";

const ROLE_STYLES = {
  admin: "bg-amber-500/15 text-amber-300 border-amber-500/35",
  user: "bg-indigo-500/15 text-indigo-200 border-indigo-400/35",
  viewer: "bg-cyan-500/15 text-cyan-200 border-cyan-400/35",
};

export default function Navbar({ user, onLogout, loggingOut }) {
  const roleClass = ROLE_STYLES[user.role] || "bg-white/10 text-slate-200 border-white/20";
  const initial = (user.username || "?").slice(0, 1).toUpperCase();

  return (
    <header className="sticky top-3 z-30 mx-auto max-w-6xl px-4 sm:px-6">
      <div className="glass-strong flex items-center justify-between gap-2 sm:gap-4 rounded-2xl px-3 py-2.5 sm:px-5 sm:py-3">
        <div className="flex items-center gap-3 min-w-0">
          <Logo size="sm" />
          <span className="hidden h-5 w-px bg-white/12 md:inline-block" aria-hidden="true" />
          <p className="hidden truncate text-xs text-slate-400 md:block">
            AES-256-GCM • RSA-2048 • Local HTTPS
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="hidden sm:flex items-center gap-2.5">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-xs font-bold text-white ring-1 ring-white/25"
              aria-hidden="true"
            >
              {initial}
            </div>
            <div className="text-left leading-tight">
              <p className="text-sm font-semibold text-white">{user.username}</p>
              <p className="text-xs text-slate-400">{user.email}</p>
            </div>
          </div>

          <span className={`badge ${roleClass}`}>{user.role}</span>

          <button
            type="button"
            onClick={onLogout}
            disabled={loggingOut}
            className="btn btn-ghost btn-sm"
          >
            {loggingOut ? (
              <>
                <span
                  className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-300/30 border-t-slate-100"
                  aria-hidden="true"
                />
                <span>Locking...</span>
              </>
            ) : (
              <>
                <svg
                  className="h-3.5 w-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h5a2 2 0 012 2v1"
                  />
                </svg>
                <span>Logout</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
