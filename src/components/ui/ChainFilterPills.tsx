import { chainInfo } from '../../data';
import { useLanguage } from '../../i18n/useLanguage';
import { usePrivacy } from '../../lib/privacy';
import { useSettings } from '../../lib/settings';
import type { ChainTotal } from '../../lib/upgrades';
import type { ChainId } from '../../types';

export type ChainFilter = ChainId | 'all';

interface ChainFilterPillsProps {
  /** Chains present in the wallet with USD totals, pre-sorted. */
  chains: readonly ChainTotal[];
  value: ChainFilter;
  onChange: (value: ChainFilter) => void;
}

/**
 * Compact chain filter pills shared by Holdings, Token Portfolio,
 * and Activity. One shared selection in App, so picking a chain
 * on one surface filters the others the same way. Active pill
 * uses the cyan accent tint language of the segmented controls;
 * the row scrolls horizontally on mobile with no visible
 * scrollbar. Totals respect Privacy Mode masking.
 */
export default function ChainFilterPills({
  chains,
  value,
  onChange,
}: ChainFilterPillsProps) {
  const { t } = useLanguage();
  const { mask } = usePrivacy();
  const { formatMoneyCompact } = useSettings();

  if (chains.length < 2) return null;

  const pillClass = (active: boolean): string =>
    `inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors duration-150 ${
      active
        ? 'border-accent/40 bg-accent/15 font-semibold text-ink shadow-sm'
        : 'border-line bg-bg font-medium text-muted hover:text-ink'
    }`;

  return (
    <div
      className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5"
      role="tablist"
      aria-label={t('features.chainFilter.aria')}
    >
      <button
        role="tab"
        aria-selected={value === 'all'}
        onClick={() => onChange('all')}
        className={pillClass(value === 'all')}
      >
        {t('features.chainFilter.all')}
      </button>
      {chains.map(({ chain, totalUsd }) => {
        const info = chainInfo(chain);
        const active = value === chain;
        return (
          <button
            key={chain}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(active ? 'all' : chain)}
            className={pillClass(active)}
          >
            <i
              className="h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: info.color }}
            />
            {info.name}
            <span className="font-mono tabular-nums text-muted">
              · {mask(formatMoneyCompact(totalUsd))}
            </span>
          </button>
        );
      })}
    </div>
  );
}
