export default function Field({ label, error, hint, children }) {
  return (
    <label className="mb-4 block">
      <span className="mb-1.5 block font-mono text-[11px] uppercase tracking-wide text-slate2">
        {label}
      </span>
      {children}
      {error && <span className="mt-1 block text-xs text-rust">{error}</span>}
      {!error && hint && <span className="mt-1 block text-xs text-slate2">{hint}</span>}
    </label>
  );
}
