const toneClasses = {
  error:
    "border-rose-200 bg-rose-50 text-rose-700",
  success:
    "border-pahadi/25 bg-pahadi/5 text-pahadi",
  info:
    "border-line bg-mist text-text",
};

/** Inline status banner used for server errors and save confirmations. */
export function Alert({ tone = "error", children, role }) {
  if (!children) return null;
  return (
    <div
      role={role ?? (tone === "error" ? "alert" : "status")}
      className={`rounded-2xl border px-4 py-3 text-sm font-medium ${toneClasses[tone] ?? toneClasses.info}`}
    >
      {children}
    </div>
  );
}
