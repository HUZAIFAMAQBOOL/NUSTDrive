const VARIANT_CONFIG = {
  success: {
    container: "glass-tint-emerald text-emerald-100",
    iconColor: "text-emerald-300",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    ),
  },
  error: {
    container: "glass-tint-rose text-rose-100",
    iconColor: "text-rose-300",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
      />
    ),
  },
  info: {
    container: "glass-tint-cyan text-cyan-100",
    iconColor: "text-cyan-300",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
      />
    ),
  },
};

export default function ToastBanner({ notice, onDismiss }) {
  if (!notice) return null;
  const config = VARIANT_CONFIG[notice.type] || VARIANT_CONFIG.info;

  return (
    <div
      role="alert"
      className={`animate-in mb-5 flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm ${config.container}`}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <svg
          className={`mt-0.5 h-5 w-5 shrink-0 ${config.iconColor}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          {config.icon}
        </svg>
        <span className="leading-relaxed">{notice.message}</span>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss"
        className="btn btn-icon shrink-0"
      >
        <svg
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}
