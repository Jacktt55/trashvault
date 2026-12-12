import { Calculator, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import { chainInfo } from '../../data';
import { useLanguage } from '../../i18n/useLanguage';
import {
  createTranslator,
  type TranslationKey,
  type Translator,
} from '../../i18n/translations';
import { useSettings } from '../../lib/settings';
import { formatDecimalPct, formatProtocolName } from '../../lib/format';
import type { YieldPool } from '../../types';
import { poolMatchesSymbol } from '../../lib/upgrades';
import Badge from '../../components/ui/Badge';
import Tooltip from '../../components/ui/Tooltip';

/**
 * Protocols whose audits are published and widely referenced.
 * The badge reads "Audited/Unaudited • <Risk> Risk" from the shared
 * classifyPoolRisk() below, colored by the risk level. This is a
 * heuristic, not a full audit report, the drawer says so.
 */
const AUDITED_PROTOCOLS = new Set([
  'aave',
  'lido',
  'venus',
  'kamino',
  'gmx',
  'compound',
  'morpho',
  'spark',
  'uniswap',
  'pancakeswap',
  'aerodrome',
  'quickswap',
  'curve',
  'balancer',
  'yearn',
  'rocket-pool',
  'jito',
  'marinade',
]);

const RISK_BADGE = {
  low: 'green',
  medium: 'amber',
  high: 'red',
} as const;

const RISK_LABEL_KEY: Record<YieldPool['risk'], TranslationKey> = {
  low: 'features.risk.low',
  medium: 'features.risk.medium',
  high: 'features.risk.high',
};

export interface PoolRiskClassification {
  /** Protocol is on the audited list above. */
  audited: boolean;
  /** The pool's APY-derived risk, the one value every display reads. */
  risk: YieldPool['risk'];
  /** Badge color for that risk (low green / medium amber / high red). */
  variant: (typeof RISK_BADGE)[YieldPool['risk']];
  /** Left protocol badge, e.g. "Unaudited • Medium Risk". */
  badgeLabel: string;
}

/**
 * ONE shared risk classification for a pool. The left protocol
 * badge and the right RISK column both render from this, so they
 * can never contradict each other (previously an audited protocol
 * with high APY risk showed "Unaudited • Medium Risk" on the left
 * and "high" on the right). Inputs are unchanged: the audited
 * list above + the pool's APY-derived risk from DefiLlama data.
 */
function classifyPoolRisk(
  pool: YieldPool,
  t: Translator = createTranslator('en'),
): PoolRiskClassification {
  // Protocol names carry suffixes ("Aave V3", "Rocket Pool"), so match
  // on the base name, not the full display string.
  const name = pool.protocol.toLowerCase();
  const audited = [...AUDITED_PROTOCOLS].some(
    (p) =>
      name === p ||
      name.startsWith(`${p} `) ||
      name.startsWith(`${p}-`) ||
      name.replace(/\s+/g, '-') === p,
  );
  const riskWord = t(RISK_LABEL_KEY[pool.risk]);
  const riskLabel = riskWord.charAt(0).toUpperCase() + riskWord.slice(1);
  // Badge color encodes the labelled risk level only. Audit
  // status is a separate indicator in the UI, never a recolor
  // of the risk badge (an unaudited low-risk pool previously
  // showed an amber "Low", contradicting its own label).
  const variant = RISK_BADGE[pool.risk];
  return {
    audited,
    risk: pool.risk,
    variant,
    badgeLabel: t('features.yield.auditBadge', {
      audit: t(audited ? 'features.yield.audited' : 'features.yield.unaudited'),
      risk: riskLabel,
    }),
  };
}

export function poolAuditBadge(
  pool: YieldPool,
  t?: Translator,
): {
  variant: PoolRiskClassification['variant'];
  label: string;
} {
  const c = classifyPoolRisk(pool, t);
  return { variant: c.variant, label: c.badgeLabel };
}

interface YieldGridProps {
  pools: readonly YieldPool[];
  live?: boolean;
  /** Topbar search query, filters by protocol or pair. */
  query?: string;
  /** Opens the pool detail drawer. */
  onSelect: (pool: YieldPool) => void;
  /** Opens the yield + impermanent-loss simulator drawer. */
  onSimulate?: (pool: YieldPool) => void;
  /** Pre-filter from an idle asset earn badge, e.g. "USDC". */
  tokenFilter?: string | null;
  onClearTokenFilter?: () => void;
}

/**
 * DeFi yield & risk comparator, clean, airy table. One pool per
 * row, generous py-4 rows, subtle hover highlight. The Simulate
 * action appears on row hover/focus (always visible on touch).
 * Deposit simulation moved into the pool detail drawer and the
 * simulator drawer, the inline per-card calculator is gone.
 */
export default function YieldGrid({
  pools,
  live = false,
  query = '',
  onSelect,
  onSimulate,
  tokenFilter = null,
  onClearTokenFilter,
}: YieldGridProps) {
  const { formatMoneyCompact } = useSettings();
  const { t } = useLanguage();
  const q = query.trim().toLowerCase();
  const shown = pools.filter(
    (p) =>
      (tokenFilter === null || poolMatchesSymbol(p, tokenFilter)) &&
      (q === '' ||
        p.protocol.toLowerCase().includes(q) ||
        formatProtocolName(p.protocol).toLowerCase().includes(q) ||
        p.pair.toLowerCase().includes(q)),
  );

  return (
    <section className="bento-card rounded-2xl border border-line bg-surface p-5 sm:p-7">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-base font-semibold text-ink">
          {t('features.yield.title')}
          <Tooltip text={t('features.yield.tooltip')}>
            <span className="flex h-4 w-4 cursor-help items-center justify-center rounded-full border border-line bg-surface-2 text-[10px] font-bold text-muted hover:border-accent hover:text-ink">
              ?
            </span>
          </Tooltip>
        </h2>
        {live ? (
          <Badge variant="blue">{t('features.yield.liveBadge')}</Badge>
        ) : (
          <Badge variant="blue">{t('features.yield.loadingBadge')}</Badge>
        )}
      </div>

      {tokenFilter !== null && (
        <div className="mb-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/15 px-3 py-1.5 text-xs font-semibold text-ink">
            {t('features.yield.tokenFilter', { symbol: tokenFilter })}
            {onClearTokenFilter && (
              <button
                onClick={onClearTokenFilter}
                aria-label={t('features.yield.clearTokenFilter')}
                title={t('features.yield.clearTokenFilter')}
                className="flex h-4 w-4 items-center justify-center rounded-full text-muted transition-colors hover:text-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </span>
        </div>
      )}

      {shown.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted">
          {pools.length === 0
            ? t('features.yield.loadingPools')
            : t('features.yield.noPoolMatch', { query })}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-[11px] uppercase tracking-wide text-muted">
                <th className="pb-2.5 pr-2 font-semibold">
                  {t('features.yield.col.pool')}
                </th>
                <th className="pb-2.5 pr-2 font-semibold">
                  {t('features.chain')}
                </th>
                <th className="pb-2.5 pr-2 text-right font-semibold">APY</th>
                <th className="pb-2.5 pl-4 pr-8 text-right font-semibold">TVL</th>
                <th className="pb-2.5 pl-2 pr-4 font-semibold">
                  {t('features.yield.col.risk')}
                </th>
                <th className="pb-2.5 text-right font-semibold">
                  <span className="sr-only">
                    {t('features.yield.simulate')}
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((p) => {
                const chain = chainInfo(p.chain);
                const cls = classifyPoolRisk(p, t);
                const riskWord = t(RISK_LABEL_KEY[cls.risk]);
                const riskLabel =
                  riskWord.charAt(0).toUpperCase() + riskWord.slice(1);
                return (
                  <tr
                    key={p.id}
                    onClick={() => onSelect(p)}
                    className="group cursor-pointer border-b border-line/70 last:border-0 hover:bg-surface-2/60"
                  >
                    <td className="py-4 pr-2">
                      <span className="block font-semibold text-ink">
                        {formatProtocolName(p.protocol)}
                      </span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-xs text-muted">
                          {p.pair}
                        </span>
                        <Badge variant={cls.audited ? 'blue' : 'amber'}>
                          {cls.audited ? (
                            <ShieldCheck className="h-3 w-3" />
                          ) : (
                            <ShieldAlert className="h-3 w-3" />
                          )}
                          {t(
                            cls.audited
                              ? 'features.yield.audited'
                              : 'features.yield.unaudited',
                          )}
                        </Badge>
                      </span>
                    </td>
                    <td className="py-4 pr-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-bg px-2.5 py-1 text-[11px] font-medium text-ink-2">
                        <i
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: chain.color }}
                        />
                        {chain.name}
                      </span>
                    </td>
                    <td
                      className={`py-4 pr-2 text-right font-mono text-base font-bold tabular-nums ${
                        p.apy > 0 ? 'text-profit' : 'text-muted'
                      }`}
                    >
                      {formatDecimalPct(p.apy)}
                    </td>
                    <td className="py-4 pl-4 pr-8 text-right font-mono tabular-nums text-ink">
                      {formatMoneyCompact(p.tvlUsd)}
                    </td>
                    <td className="whitespace-nowrap py-4 pl-2 pr-4">
                      <Badge variant={cls.variant}>{riskLabel}</Badge>
                    </td>
                    <td className="py-4 text-right">
                      {onSimulate && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSimulate(p);
                          }}
                          className="hover-reveal inline-flex items-center gap-1.5 rounded-lg border border-line bg-bg px-3 py-1.5 text-xs font-semibold text-ink-2 transition-colors duration-150 hover:border-accent/50 hover:text-ink"
                        >
                          <Calculator className="h-3.5 w-3.5 text-accent" />
                          {t('features.yield.simulate')}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-4 text-xs text-muted">
        {t('features.yield.footnote')}
      </p>
    </section>
  );
}
