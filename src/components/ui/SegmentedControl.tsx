/**
 * Segmented control, one recessed track, one active state.
 * Used for the Activity filters, Crypto, NFT, and Security tab bars,
 * and Settings selectors so every switcher shares the same cyan
 * accent tint active language in both themes.
 */
export interface SegmentedOption<T extends string> {
  id: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  /**
   * 'grid2' lays options out in a 2-column grid with compact
   * nowrap labels, for long labels that would squeeze or
   * overflow a single inline row. The inline layout wraps
   * gracefully when the row runs out of width.
   */
  layout?: 'inline' | 'grid2';
}

export default function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  layout = 'inline',
}: SegmentedControlProps<T>) {
  const grid = layout === 'grid2';
  return (
    <div
      className={
        grid
          ? 'grid grid-cols-2 gap-2 rounded-lg border border-line bg-track p-1'
          : 'inline-flex max-w-full flex-wrap gap-1 rounded-lg border border-line bg-track p-1'
      }
      role="tablist"
      aria-label={ariaLabel}
    >
      {options.map((o) => {
        const active = o.id === value;
        return (
          <button
            key={o.id}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.id)}
            className={`rounded-md border font-medium transition-colors duration-150 ${
              grid
                ? 'whitespace-nowrap px-2 py-1.5 text-center text-[11.5px]'
                : 'px-3.5 py-1.5 text-sm'
            } ${
              active
                ? 'border-accent/40 bg-accent/15 font-semibold text-ink shadow-sm'
                : 'border-transparent text-muted hover:text-ink'
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
