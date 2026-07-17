const VARIANTS = {
  primary: "bg-ink text-paper hover:bg-ink/90 border border-ink",
  accent:
    "bg-amber text-paper hover:bg-amber/90 border border-amber shadow-[0_0_20px_-6px_rgba(242,169,59,0.7)]",
  ghost: "bg-transparent text-ink hover:bg-white/5 border border-line",
  danger: "bg-transparent text-rust hover:bg-rust/10 border border-rust/40",
};

export default function Button({
  children,
  variant = "primary",
  className = "",
  type = "button",
  disabled = false,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
