import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

const ROLE_BADGE = {
  admin: "badge-warning",
  user: "badge-accent",
  viewer: "badge-neutral",
};

export default function Navbar({ user, theme, onToggleTheme, onLogout, loggingOut }) {
  const roleClass = ROLE_BADGE[user.role] || "badge-neutral";
  const initial = (user.username || "?").slice(0, 1).toUpperCase();

  return (
    <header className="sticky top-3 z-30 mx-auto max-w-6xl px-4 sm:px-6">
      <div className="glass-strong flex items-center justify-between gap-2 sm:gap-4 rounded-2xl px-3.5 py-2.5 sm:px-5 sm:py-3">
        <div className="flex items-center min-w-0">
          <Logo size="sm" />
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="hidden sm:flex items-center gap-2.5">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-[#fffaf5]"
              style={{ backgroundColor: "var(--accent)" }}
              aria-hidden="true"
            >
              {initial}
            </div>
            <div className="text-left leading-tight">
              <p className="text-sm font-semibold text-main">{user.username}</p>
              <p className="text-xs text-muted">{user.email}</p>
            </div>
          </div>

          <span className={`badge ${roleClass}`}>{user.role}</span>

          <ThemeToggle theme={theme} onToggle={onToggleTheme} />

          <button
            type="button"
            onClick={onLogout}
            disabled={loggingOut}
            className="btn btn-ghost btn-sm"
          >
            {loggingOut ? (
              <>
                <span
                  className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current/30 border-t-current"
                  aria-hidden="true"
                />
                <span>Signing out</span>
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
