/**
 * Split Aperture brand mark: a geometric triangle prism sliced by a
 * sharp 45-degree diagonal gap. Boxless, no container or border.
 * Main prism geometry inherits text-ink via currentColor, the inner
 * diagonal facet uses text-accent, so both themes adapt cleanly.
 */
export function BrandMark({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={`shrink-0 text-ink ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      <path d="M12 3 L16.3 11.7 L7 21 L3 21 Z" />
      <path d="M17.5 14 L21 21 L10.5 21 Z" />
      <path className="text-accent" d="M16.3 11.7 L17.5 14 L10.5 21 L7 21 Z" />
    </svg>
  );
}

/**
 * Brand wordmark lockup text: TRASHGOD in ink, VAULT in accent,
 * tight-tracked geometric sans (Inter Tight via font-sans).
 */
export function BrandWordmark() {
  return (
    <span className="whitespace-nowrap font-sans text-sm font-bold uppercase tracking-tight sm:text-base">
      <span className="text-ink">TrashGod</span>{' '}
      <span className="text-accent">Vault</span>
    </span>
  );
}
