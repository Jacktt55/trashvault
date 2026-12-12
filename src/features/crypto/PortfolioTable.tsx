import { chainInfo } from '../../data';
import { useLanguage } from '../../i18n/useLanguage';
import { formatPct, roundToCents, shortenAddress } from '../../lib/format';
import { useSettings } from '../../lib/settings';
import { isBlueChipSymbol } from '../../lib/tokenIcon';
import TokenAvatar from '../../components/ui/TokenAvatar';
import type { ContractRiskResult } from '../../lib/live';
import { usePrivacy } from '../../lib/privacy';
import type { Address, ChainId, YieldPool } from '../../types';
import ChainFilterPills, {
  type ChainFilter,
} from '../../components/ui/ChainFilterPills';
import YieldBadge from '../../components/ui/YieldBadge';
import {
  bestYieldForSymbol,
  isIdleYieldAsset,
  type ChainTotal,
} from '../../lib/upgrades';
import { holdingScanTarget } from '../../lib/scanContract';
import Badge from '../../components/ui/Badge';
import ScanContractButton from '../../components/ui/ScanContractButton';
import PublicWalletEmptyState from '../../components/layout/PublicWalletEmptyState';
import SkeletonRow from '../../components/ui/SkeletonRow';

export interface PortfolioRow {
  id: string;
  symbol: string;
  name: string;
  chain: ChainId;
  /** True for native chain assets (ETH, BNB, …); false for ERC-20. */
  isNative: boolean;
  /** Amount held, in token units. */
  balance: number;
  /** Price per token in USD (undefined while prices load). */
  priceUsd?: number;
  /** 24h price change in percent. */
  change24h?: number;
  /** ERC-20 contract address; undefined for native assets. */
  contract?: Address;
  /**
   * Aggregated mode only: which watched wallets hold this asset, with
   * their per-wallet amounts. Absent in single-wallet mode. The
   * entries carry provenance (walletAddress / walletLabel); the row
   * itself is the merged holding, deduped by the canonical key
   * `${chainId}:${isNative ? 'native' : contractAddress}`.
   */
  walletBreakdown?: {
    walletAddress: Address;
    walletLabel: string;
    balance: number;
  }[];
}

interface PortfolioTableProps {
  /** Active wallet, null when none is entered yet. */
  wallet: Address | null;
  /** Merged native + token rows; null while the first read is pending. */
  rows: readonly PortfolioRow[] | null;
  /** Topbar search query, filters by symbol or name. */
  query?: string;
  live?: boolean;
  /** GoPlus + Sourcify risk per token contract (lowercase address). */
  risks?: Record<string, ContractRiskResult | null> | null;
  /** Opens the token detail drawer. */
  onSelect: (row: PortfolioRow) => void;
  onConnect: () => void;
  /** One-click public-wallet inspection (vitalik.eth). */
  onInspectPublic: () => void;
  /** Cross-link: jump to Contract Scan for this token contract. */
  onScanContract: (address: string, chain: ChainId) => void;
  /** Shared chain filter state from App. */
  chains?: readonly ChainTotal[];
  chainFilter?: ChainFilter;
  onChainFilter?: (value: ChainFilter) => void;
  /** Live DefiLlama pools for idle asset earn badges. */
  pools?: readonly YieldPool[];
  /** Jump to DeFi Yield & Risk filtered for this token. */
  onYieldSuggestion?: (symbol: string) => void;
}

/**
 * Multi-chain token portfolio for the visitor's own wallet:
 * native balances + ERC-20 watchlist balances, read live on-chain.
 * No seeded holdings, without a wallet the table shows an empty state.
 */
export default function PortfolioTable({
  wallet,
  rows,
  query = '',
  live = false,
  risks = null,
  onSelect,
  onConnect,
  onInspectPublic,
  onScanContract,
  chains = [],
  chainFilter = 'all',
  onChainFilter,
  pools = [],
  onYieldSuggestion,
}: PortfolioTableProps) {
  /**
   * Dust filter, the SAME threshold state as the Overview "Hide
   * dust" toggle and the Settings drawer (one source of truth).
   * The checkbox below turns the filter on at $10 / off.
   */
  const { settings, setDustThreshold, formatMoney, formatMoneyCompact } =
    useSettings();
  const { mask, privateMode } = usePrivacy();
  const { t } = useLanguage();

  if (!wallet) {
    return (
      <PublicWalletEmptyState
        onInspectPublic={onInspectPublic}
        onConnect={onConnect}
        title={t('features.portfolio.emptyTitle')}
      />
    );
  }

  if (rows === null) {
    return (
      <section className="bento-card rounded-2xl border border-line bg-surface p-5 sm:p-7">
        <h2 className="mb-4 text-lg font-bold text-ink">
          {t('features.portfolio.title')}
        </h2>
        <div className="space-y-2.5">
          <SkeletonRow />
          <SkeletonRow />
          <SkeletonRow />
        </div>
      </section>
    );
  }

  const q = query.trim().toLowerCase();
  const valued = rows.map((r) => ({
    ...r,
    value: r.priceUsd !== undefined ? r.balance * r.priceUsd : undefined,
  }));
  const shown = valued
    .filter((r) => chainFilter === 'all' || r.chain === chainFilter)
    .filter((r) => {
      if (
        q !== '' &&
        !r.symbol.toLowerCase().includes(q) &&
        !r.name.toLowerCase().includes(q)
      ) {
        return false;
      }
      // Zero-balance rows hide by default; an explicit search
      // still finds them.
      if (q === '' && r.balance === 0) return false;
      if (
        settings.dustThreshold > 0 &&
        (r.value ?? 0) < settings.dustThreshold
      )
        return false;
      return true;
    })
    // Default order: value descending; unpriced rows sink last.
    .sort((a, b) => (b.value ?? -1) - (a.value ?? -1));
  const total = roundToCents(
    valued.reduce((sum, r) => sum + (r.value ?? 0), 0),
  );
  const hasPrice = valued.some((r) => r.priceUsd !== undefined);

  return (
    <section className="bento-card rounded-2xl border border-line bg-surface p-5 sm:p-7">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex flex-wrap items-center gap-2 text-lg font-bold text-ink">
            {t('features.portfolio.title')}
            {live ? (
              <Badge variant="blue">
                {t('features.portfolio.liveBadge')}
              </Badge>
            ) : (
              <Badge variant="blue">
                {t('features.portfolio.waitingPrices')}
              </Badge>
            )}
          </h2>
          <p className="text-sm text-muted">
            {t('features.portfolio.assetsShown', {
              count: rows.filter((r) => r.balance > 0).length,
              shown: shown.length,
            })}
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <p className="text-right">
            <span className="block text-[11px] font-semibold uppercase tracking-wide text-muted">
              {t('features.portfolio.totalValue')}
            </span>
            <span className="font-mono text-xl font-bold tabular-nums text-ink">
              {hasPrice ? mask(formatMoney(total)) : '-'}
            </span>
          </p>
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-ink-2">
            <input
              type="checkbox"
              checked={settings.dustThreshold > 0}
              onChange={(e) =>
                setDustThreshold(e.target.checked ? 10 : 0)
              }
              className="h-4 w-4 accent-[#22D3EE]"
            />
            {t('features.portfolio.hideDust', {
              amount: formatMoneyCompact(settings.dustThreshold || 10),
            })}
          </label>
        </div>
      </div>

      {onChainFilter && (
        <div className="mb-3">
          <ChainFilterPills
            chains={chains}
            value={chainFilter}
            onChange={onChainFilter}
          />
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-line text-left text-[11px] uppercase tracking-wide text-muted">
              <th className="pb-2.5 pr-2 font-semibold">
                {t('features.portfolio.col.asset')}
              </th>
              <th className="pb-2.5 pr-2 font-semibold">
                {t('features.chain')}
              </th>
              <th className="pb-2.5 pr-2 text-right font-semibold">
                {t('features.portfolio.col.price')}
              </th>
              <th className="pb-2.5 pr-2 text-right font-semibold">
                {t('features.portfolio.col.balance')}
              </th>
              <th className="pb-2.5 pr-2 text-right font-semibold">
                {t('features.portfolio.col.value')}
              </th>
              <th className="pb-2.5 text-right font-semibold">24h %</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => {
              const chain = chainInfo(r.chain);
              const risk = r.contract
                ? (risks?.[r.contract.toLowerCase()] ?? null)
                : null;
              const honeypot = risk?.goplus?.isHoneypot ?? null;
              const scanTarget = holdingScanTarget(r);
              return (
                <tr
                  key={r.id}
                  role="button"
                  tabIndex={0}
                  aria-label={t('features.portfolio.viewDetailsAria', {
                    symbol: r.symbol,
                  })}
                  onClick={() => onSelect(r)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      // Space would otherwise scroll the page.
                      e.preventDefault();
                      onSelect(r);
                    }
                  }}
                  className="group cursor-pointer border-b border-line/70 transition-colors duration-150 last:border-0 hover:bg-ink/[0.04]"
                >
                  <td className="py-4 pr-2">
                    <span className="flex items-center gap-2.5">
                      <TokenAvatar
                        symbol={r.symbol}
                        chain={r.chain}
                        contract={r.contract}
                        chainColor={chain.color}
                      />
                      <span>
                        <span className="flex flex-wrap items-center gap-1.5">
                          <span className="block font-semibold text-ink">
                            {r.symbol}
                          </span>
                          {risk !== null &&
                            r.contract &&
                            !(
                              honeypot !== true &&
                              !risk.verified &&
                              isBlueChipSymbol(r.symbol)
                            ) && (
                            <Badge
                              variant={
                                honeypot === true
                                  ? 'red'
                                  : honeypot === false && risk.verified
                                    ? 'green'
                                    : 'amber'
                              }
                            >
                              {honeypot === true
                                ? t('features.honeypot')
                                : honeypot === false && risk.verified
                                  ? t('features.verified')
                                  : t('features.notVerified')}
                            </Badge>
                          )}
                          {scanTarget && (
                            <ScanContractButton
                              className="hover-reveal"
                              title={t('features.portfolio.scanTitle', {
                                symbol: r.symbol,
                                chain: chain.name,
                              })}
                              onScan={() =>
                                onScanContract(
                                  scanTarget.address,
                                  scanTarget.chain,
                                )
                              }
                            />
                          )}
                          {!privateMode &&
                            onYieldSuggestion &&
                            isIdleYieldAsset(r.symbol, r.value) &&
                            (() => {
                              const pool = bestYieldForSymbol(
                                pools,
                                r.symbol,
                                r.chain,
                              );
                              return pool ? (
                                <YieldBadge
                                  symbol={r.symbol}
                                  apy={pool.apy}
                                  onClick={() =>
                                    onYieldSuggestion(r.symbol)
                                  }
                                />
                              ) : null;
                            })()}
                        </span>
                        <span className="block text-xs text-muted">
                          {r.name}
                        </span>
                        {r.walletBreakdown &&
                          r.walletBreakdown.length > 1 && (
                            <span className="mt-1.5 flex flex-wrap gap-1">
                              {r.walletBreakdown.slice(0, 3).map((h) => (
                                <span
                                  key={h.walletAddress}
                                  title={`${h.walletLabel} · ${h.walletAddress}`}
                                  className="inline-flex items-center gap-1 rounded-full border border-line bg-bg px-2 py-0.5 text-[10px] font-medium text-ink-2"
                                >
                                  {h.walletLabel} ·{' '}
                                  {shortenAddress(h.walletAddress)}
                                </span>
                              ))}
                              {r.walletBreakdown.length > 3 && (
                                <span className="inline-flex items-center rounded-full border border-line bg-bg px-2 py-0.5 text-[10px] font-medium text-muted">
                                  {t('features.more', {
                                    count: r.walletBreakdown.length - 3,
                                  })}
                                </span>
                              )}
                            </span>
                          )}
                      </span>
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
                  <td className="py-4 pr-2 text-right font-mono tabular-nums">
                    {r.priceUsd !== undefined
                      ? mask(formatMoney(r.priceUsd))
                      : '-'}
                  </td>
                  <td className="py-4 pr-2 text-right font-mono tabular-nums">
                    {mask(
                      r.balance.toLocaleString('en-US', {
                        maximumFractionDigits: 6,
                      }),
                    )}
                  </td>
                  <td className="py-4 pr-2 text-right">
                    <span className="block font-mono font-semibold tabular-nums text-ink">
                      {r.value !== undefined ? mask(formatMoney(r.value)) : '-'}
                    </span>
                    {r.value !== undefined && total > 0 && (
                      <span className="mt-1 ml-auto block h-1 w-20 overflow-hidden rounded-full bg-surface-2">
                        <span
                          className="block h-full rounded-full bg-accent"
                          style={{
                            width: `${Math.max((r.value / total) * 100, 2)}%`,
                          }}
                        />
                      </span>
                    )}
                  </td>
                  <td
                    className={`py-4 text-right font-mono tabular-nums ${
                      r.change24h === undefined
                        ? 'text-muted'
                        : r.change24h >= 0
                          ? 'text-profit'
                          : 'text-loss'
                    }`}
                  >
                    {r.change24h !== undefined
                      ? formatPct(r.change24h)
                      : '-'}
                  </td>
                </tr>
              );
            })}
            {shown.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-muted">
                  {q !== ''
                    ? t('features.portfolio.noMatch', { query })
                    : chainFilter !== 'all'
                      ? t('features.chainFilter.empty')
                      : t('features.portfolio.noneShown')}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
