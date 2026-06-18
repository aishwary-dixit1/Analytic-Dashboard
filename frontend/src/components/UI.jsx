// ── Badge ─────────────────────────────────────────────────────────────────
export function Badge({ variant = 'default', children }) {
  const base = "inline-flex items-center rounded-full px-2.5 py-0.5 text-[0.72rem] font-semibold uppercase tracking-wide";
  const variants = {
    default: "bg-slate-100 text-gray-600",
    pageview: "bg-green-100 text-green-700",
    click: "bg-blue-100 text-blue-700",
    warning: "bg-yellow-100 text-yellow-700"
  };
  return <span className={`${base} ${variants[variant] || variants.default}`}>{children}</span>;
}

// ── Spinner ───────────────────────────────────────────────────────────────
export function Spinner({ size = 'md', label = 'Loading…' }) {
  const sizes = { sm: "h-5 w-5", md: "h-9 w-9", lg: "h-12 w-12" };
  return (
    <div className={`flex items-center justify-center ${sizes[size]}`} role="status" aria-label={label}>
      <div className="h-full w-full animate-spin rounded-full border-[2.5px] border-gray-200 border-t-blue-600" />
    </div>
  );
}

// ── EmptyState ────────────────────────────────────────────────────────────
export function EmptyState({ icon = '📭', title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
      <span className="text-4xl">{icon}</span>
      <p className="mt-1 text-base font-semibold text-gray-900">{title}</p>
      {description && <p className="max-w-[360px] text-sm text-gray-600">{description}</p>}
      {action}
    </div>
  );
}

// ── ErrorState ────────────────────────────────────────────────────────────
export function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
      <span className="text-3xl">⚠️</span>
      <p className="text-base font-semibold text-gray-900">Something went wrong</p>
      <p className="max-w-[400px] text-sm text-gray-600">{message}</p>
      {onRetry && (
        <button 
          className="mt-2 rounded-md bg-blue-600 px-5 py-1.5 text-sm font-medium text-white transition-opacity hover:opacity-90" 
          onClick={onRetry}
        >
          Try again
        </button>
      )}
    </div>
  );
}

// ── StatCard ──────────────────────────────────────────────────────────────
export function StatCard({ label, value, sub }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-gray-200 bg-white px-6 py-5 shadow-sm">
      <span className="text-3xl font-bold leading-none tracking-tight text-gray-900">{value}</span>
      <span className="text-[0.8rem] font-medium uppercase tracking-wider text-gray-500">{label}</span>
      {sub && <span className="mt-0.5 text-xs text-gray-400">{sub}</span>}
    </div>
  );
}