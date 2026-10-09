/**
 * Admin page header — the same eyebrow/title/subtitle hierarchy the public
 * SectionHeading uses, but left-aligned with room for an action on the right.
 */
export function PageHeader({ eyebrow, title, subtitle, actions }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? (
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-muted">{eyebrow}</p>
        ) : null}
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-text">{title}</h1>
        {subtitle ? <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-col gap-2 sm:flex-row">{actions}</div> : null}
    </div>
  );
}
