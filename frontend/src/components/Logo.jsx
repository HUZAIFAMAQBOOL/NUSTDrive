export default function Logo({ size = "sm", showText = true }) {
  const isLarge = size === "lg";
  const boxClass = isLarge ? "h-14 w-14 rounded-2xl" : "h-10 w-10 rounded-xl";
  const iconClass = isLarge ? "h-8 w-8" : "h-6 w-6";
  const textClass = isLarge ? "text-2xl font-bold tracking-tight" : "text-lg font-bold tracking-tight";

  return (
    <div className="inline-flex items-center gap-3">
      <div
        className={`flex shrink-0 items-center justify-center bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-white shadow-lg shadow-indigo-500/30 ring-1 ring-white/25 ${boxClass}`}
      >
        <svg
          className={iconClass}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6.5 18.5h11.25a4.25 4.25 0 0 0 .65-8.45A5.75 5.75 0 0 0 7.2 8.2a3.85 3.85 0 0 0-.7 7.64" />
          <rect x="9.5" y="12.5" width="5" height="4.25" rx="1" fill="currentColor" stroke="none" />
          <path d="M10.75 12.5v-1.25a1.25 1.25 0 0 1 2.5 0v1.25" strokeWidth="1.6" />
        </svg>
      </div>
      {showText && (
        <span className={textClass}>
          <span className="text-white">NUST</span>
          <span className="bg-gradient-to-r from-indigo-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">
            Drive
          </span>
        </span>
      )}
    </div>
  );
}
