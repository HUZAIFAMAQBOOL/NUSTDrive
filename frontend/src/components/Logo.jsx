export default function Logo({ size = "sm", showText = true }) {
  const isLarge = size === "lg";
  const boxClass = isLarge ? "h-14 w-14 rounded-2xl" : "h-9 w-9 rounded-xl";
  const iconClass = isLarge ? "h-7 w-7" : "h-5 w-5";
  const textClass = isLarge ? "text-2xl font-bold tracking-tight" : "text-lg font-bold tracking-tight";

  return (
    <div className="inline-flex items-center gap-2.5">
      <div
        className={`flex shrink-0 items-center justify-center text-[#fffaf5] shadow-md ${boxClass}`}
        style={{
          backgroundColor: "var(--accent)",
          boxShadow: "0 8px 20px -6px var(--accent-glow)",
        }}
      >
        <svg
          className={iconClass}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6.5 18h11.25a4.25 4.25 0 0 0 .65-8.45A5.75 5.75 0 0 0 7.2 7.7a3.85 3.85 0 0 0-.7 7.64" />
        </svg>
      </div>
      {showText && (
        <span className={textClass}>
          <span className="text-main">NUST</span>
          <span style={{ color: "var(--accent)" }}>Drive</span>
        </span>
      )}
    </div>
  );
}
