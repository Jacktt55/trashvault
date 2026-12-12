import { Sprout } from 'lucide-react';
import { useLanguage } from '../../i18n/useLanguage';
import { formatDecimalPct } from '../../lib/format';

interface YieldBadgeProps {
  /** Symbol of the idle asset, for the aria label. */
  symbol: string;
  /** Best matching live pool APY for this asset. */
  apy: number;
  /** Jump to DeFi Yield & Risk pre-filtered for this token. */
  onClick: () => void;
}

/**
 * Subtle earn suggestion on idle stablecoin and ETH holdings of
 * $100 or more. The APY comes from a live DefiLlama pool that
 * actually accepts the asset; no matching pool means no badge.
 * Clicking navigates to the yield tab filtered for the token.
 * Callers hide it in Privacy Mode so the badge never leaks that
 * the masked holding clears the $100 threshold.
 */
export default function YieldBadge({
  symbol,
  apy,
  onClick,
}: YieldBadgeProps) {
  const { t } = useLanguage();
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      aria-label={t('features.yield.earnBadgeAria', {
        symbol,
        apy: formatDecimalPct(apy),
      })}
      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-profit/40 bg-profit/10 px-2 py-0.5 text-[11px] font-semibold text-profit transition-colors duration-150 hover:bg-profit/20"
    >
      <Sprout className="h-3 w-3" />
      {t('features.yield.earnBadge', { apy: formatDecimalPct(apy) })}
    </button>
  );
}
