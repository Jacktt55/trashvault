import type { ChainId, TokenApproval, YieldPool } from '../types';

/**
 * Pure helpers for the five portfolio and security upgrades:
 * shareable wallet URL, chain filter totals, idle asset yield
 * matching, allowance value at risk, and wallet hygiene scoring.
 * Kept side-effect free so the logic can be verified headlessly.
 */

/* ---------------- Shareable wallet URL ---------------- */

/**
 * Read the wallet to inspect from a query string. `?wallet=` wins
 * over the legacy `?address=` alias. Returns the trimmed value, or
 * null when neither parameter carries anything usable.
 */
export function parseWalletParam(search: string): string | null {
  const params = new URLSearchParams(
    search.startsWith('?') ? search.slice(1) : search,
  );
  const wallet = params.get('wallet')?.trim();
  if (wallet) return wallet;
  const address = params.get('address')?.trim();
  if (address) return address;
  return null;
}

/**
 * Return a new query string (leading `?`, or empty) with the
 * wallet parameter set to `value`, or removed when value is null.
 * The legacy `address` alias is always dropped so the canonical
 * `wallet` parameter is the only one that survives a sync.
 * Unrelated parameters are preserved untouched.
 */
export function withWalletParam(
  search: string,
  value: string | null,
): string {
  const params = new URLSearchParams(
    search.startsWith('?') ? search.slice(1) : search,
  );
  params.delete('address');
  if (value === null || value.trim() === '') {
    params.delete('wallet');
  } else {
    params.set('wallet', value.trim());
  }
  const out = params.toString();
  return out === '' ? '' : `?${out}`;
}

/* ---------------- Chain filter totals ---------------- */

export interface ChainTotal {
  chain: ChainId;
  /** Summed USD value of priced holdings on this chain. */
  totalUsd: number;
}

interface ValuedRow {
  chain: ChainId;
  balance: number;
  priceUsd?: number;
}

/**
 * Per-chain USD totals for the chain filter pills, derived from
 * the same portfolio rows every surface renders. A chain appears
 * when the wallet holds a nonzero balance on it, even if the
 * price is still loading (total stays 0 until priced). Extra
 * chains (for example chains seen only in Activity) can be merged
 * in with a zero total so their pill still renders. Sorted by
 * total descending, ties keep first-seen order.
 */
export function chainTotals(
  rows: readonly ValuedRow[],
  extraChains: readonly ChainId[] = [],
): ChainTotal[] {
  const totals = new Map<ChainId, number>();
  for (const row of rows) {
    if (!(row.balance > 0)) continue;
    const value =
      row.priceUsd !== undefined ? row.balance * row.priceUsd : 0;
    totals.set(row.chain, (totals.get(row.chain) ?? 0) + value);
  }
  for (const chain of extraChains) {
    if (!totals.has(chain)) totals.set(chain, 0);
  }
  return [...totals.entries()]
    .map(([chain, totalUsd]) => ({ chain, totalUsd }))
    .sort((a, b) => b.totalUsd - a.totalUsd);
}

/* ---------------- Idle asset yield suggestion ---------------- */

/** Symbols treated as idle yield candidates (stables plus ETH). */
export const IDLE_YIELD_SYMBOLS = new Set([
  'USDT',
  'USDC',
  'DAI',
  'ETH',
  'WETH',
]);

/** Minimum USD holding value before an earn badge is suggested. */
export const IDLE_YIELD_MIN_USD = 100;

export function isIdleYieldAsset(
  symbol: string,
  valueUsd: number | undefined,
): boolean {
  return (
    valueUsd !== undefined &&
    valueUsd >= IDLE_YIELD_MIN_USD &&
    IDLE_YIELD_SYMBOLS.has(symbol.toUpperCase())
  );
}

/** Pool pair tokens, e.g. "USDC-USDT" or "WETH" split into symbols. */
export function poolPairTokens(pair: string): string[] {
  return pair
    .toUpperCase()
    .split(/[^A-Z0-9]+/)
    .filter((s) => s !== '');
}

/**
 * True when a pool can actually take this asset: the symbol (or
 * its wrapped twin for ETH) appears as a whole token in the pool
 * pair. Substring matches never count, so "ETH" does not match
 * a hypothetical "ETHFI" pair token.
 */
export function poolMatchesSymbol(
  pool: YieldPool,
  symbol: string,
): boolean {
  const wanted = symbol.toUpperCase();
  const aliases =
    wanted === 'ETH' || wanted === 'WETH'
      ? ['ETH', 'WETH']
      : [wanted];
  const tokens = poolPairTokens(pool.pair);
  return aliases.some((a) => tokens.includes(a));
}

/**
 * Best live pool for an idle asset, or undefined when nothing
 * honest matches (the badge simply does not render). Preference
 * order: same chain first, then verified pools (TVL at least
 * $10M, APY at most 200%, risk not high, the same bar the
 * Overview KPI card uses), then highest APY. A thin outlier pool
 * never becomes the suggestion while a verified pool exists.
 */
export function bestYieldForSymbol(
  pools: readonly YieldPool[],
  symbol: string,
  chain?: ChainId,
): YieldPool | undefined {
  const matching = pools.filter(
    (p) => p.apy > 0 && poolMatchesSymbol(p, symbol),
  );
  if (matching.length === 0) return undefined;
  const verified = matching.filter(
    (p) =>
      p.tvlUsd >= 10_000_000 && p.apy <= 200 && p.risk !== 'high',
  );
  const pool = verified.length > 0 ? verified : matching;
  return [...pool].sort((a, b) => {
    const aSame = chain !== undefined && a.chain === chain ? 0 : 1;
    const bSame = chain !== undefined && b.chain === chain ? 0 : 1;
    if (aSame !== bSame) return aSame - bSame;
    return b.apy - a.apy;
  })[0];
}

/* ---------------- Value at risk and hygiene ---------------- */

export interface ApprovalExposure {
  /** USD value exposed to unlimited approvals, deduped per token. */
  unlimitedUsd: number;
  /** USD value exposed to all approvals, deduped per token. */
  totalUsd: number;
  /** Number of unlimited approvals. */
  unlimitedCount: number;
}

/**
 * Value at risk from allowances, computed from real balances and
 * live prices, never hardcoded. Exposure is grouped by token and
 * chain and capped at the balance actually held, so the same
 * balance approved to three unlimited spenders counts once, not
 * three times. Unlimited allowances expose the full balance;
 * concrete allowances expose min(allowance, balance) each, summed
 * across spenders but still capped at the balance. Rows without
 * a live price contribute $0 rather than a guessed figure.
 */
export function approvalExposure(
  approvals: readonly TokenApproval[],
  rows: readonly (ValuedRow & { symbol: string })[],
): ApprovalExposure {
  const balanceByKey = new Map<
    string,
    { tokens: number; priceUsd: number }
  >();
  for (const row of rows) {
    if (row.priceUsd === undefined) continue;
    const key = `${row.symbol}|${row.chain}`;
    const prev = balanceByKey.get(key);
    if (prev) {
      prev.tokens += row.balance;
    } else {
      balanceByKey.set(key, {
        tokens: row.balance,
        priceUsd: row.priceUsd,
      });
    }
  }

  interface Group {
    unlimited: boolean;
    concreteTokens: number;
  }
  const groups = new Map<string, Group>();
  let unlimitedCount = 0;
  for (const a of approvals) {
    const key = `${a.token}|${a.chain}`;
    const group = groups.get(key) ?? {
      unlimited: false,
      concreteTokens: 0,
    };
    if (a.allowance === 'Unlimited') {
      group.unlimited = true;
      unlimitedCount += 1;
    } else {
      const m = a.allowance.match(/([\d.]+)/);
      const amt = m ? Number.parseFloat(m[1]) : Number.NaN;
      if (Number.isFinite(amt)) group.concreteTokens += amt;
    }
    groups.set(key, group);
  }

  let unlimitedUsd = 0;
  let totalUsd = 0;
  for (const [key, group] of groups) {
    const balance = balanceByKey.get(key);
    if (!balance) continue;
    const balanceUsd = balance.tokens * balance.priceUsd;
    if (group.unlimited) {
      unlimitedUsd += balanceUsd;
      totalUsd += balanceUsd;
    } else {
      totalUsd +=
        Math.min(group.concreteTokens, balance.tokens) *
        balance.priceUsd;
    }
  }
  return { unlimitedUsd, totalUsd, unlimitedCount };
}

export type HygieneLevel = 'clean' | 'moderate' | 'high-risk';

/**
 * Wallet hygiene from approval exposure. Thresholds:
 * - High Risk: 3 or more unlimited approvals, or at least
 *   $10,000 exposed to unlimited approvals, or any approval the
 *   checker already rates high or critical.
 * - Moderate: any unlimited approval, or at least $100 exposed
 *   in total.
 * - Clean: everything else, including no approvals at all and
 *   small concrete allowances under $100.
 */
export function walletHygiene(
  approvals: readonly TokenApproval[],
  exposure: ApprovalExposure,
): HygieneLevel {
  if (
    exposure.unlimitedCount >= 3 ||
    exposure.unlimitedUsd >= 10_000 ||
    approvals.some((a) => a.risk === 'high' || a.risk === 'critical')
  ) {
    return 'high-risk';
  }
  if (exposure.unlimitedCount > 0 || exposure.totalUsd >= 100) {
    return 'moderate';
  }
  return 'clean';
}
