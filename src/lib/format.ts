/** Small, pure formatting helpers shared by every feature. */
import {
  createTranslator,
  getStoredLang,
  translateStored,
  type Lang,
} from '../i18n/translations';

/** Number locale follows the UI language: Indonesian uses a
 * decimal comma (1.234,56), English a decimal point (1,234.56),
 * consistently for fiat, percentages and compact figures. */
function numberLocale(): string {
  return getStoredLang() === 'id' ? 'id-ID' : 'en-US';
}

/** Round a USD total to whole cents. Two views that sum the same
 * rows from live prices ticking between renders can otherwise show
 * a 1-cent gap from float noise / a price tick, rounding both
 * totals to cents at the computation site keeps them in agreement. */
export function roundToCents(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 100) / 100;
}

/* ---------------- Base currency (Settings) ---------------- */

/** Display currencies for portfolio values. All on-chain values are
 * natively USD; EUR/IDR are converted from live FX rates. */
export type BaseCurrency = 'USD' | 'EUR' | 'IDR';

/** FX rates: units of the currency per 1 USD. */
export interface FxRates {
  EUR: number;
  IDR: number;
}

/** Static fallback rates (used when the live FX fetch fails, the
 * app must keep working and never show NaN). Refreshed in code only
 * when the fallback itself is clearly stale. */
export const FALLBACK_FX_RATES: FxRates = { EUR: 0.92, IDR: 16200 };

export const CURRENCIES: { id: BaseCurrency; label: string }[] = [
  { id: 'USD', label: 'USD ($)' },
  { id: 'EUR', label: 'EUR (€)' },
  { id: 'IDR', label: 'IDR (Rp)' },
];

/** Convert a USD value to the display currency. Falls back to the
 * raw USD value when the rate is missing/invalid, never NaN. */
export function convertUsd(
  valueUsd: number,
  currency: BaseCurrency,
  rates: FxRates,
): number {
  if (!Number.isFinite(valueUsd)) return 0;
  if (currency === 'USD') return valueUsd;
  const rate = rates[currency];
  if (!Number.isFinite(rate) || rate <= 0) return valueUsd;
  return valueUsd * rate;
}

function currencySymbol(currency: BaseCurrency): string {
  return currency === 'EUR' ? '€' : currency === 'IDR' ? 'Rp' : '$';
}

/**
 * Format a USD-denominated value in the chosen display currency.
 * One precision rule everywhere: zero and amounts of $0.01 or
 * more use 2 decimals, smaller nonzero amounts use 4, and dust
 * below $0.0001 uses 6; IDR always uses whole rupiah (no cents).
 * Zero therefore reads $0.00, never $0.000000.
 */
export function formatMoney(
  valueUsd: number,
  currency: BaseCurrency = 'USD',
  rates: FxRates = FALLBACK_FX_RATES,
): string {
  if (!Number.isFinite(valueUsd)) return `${currencySymbol(currency)}-`;
  const converted = convertUsd(valueUsd, currency, rates);
  const wholeRupiah = currency === 'IDR';
  const abs = Math.abs(converted);
  const fractionDigits = wholeRupiah
    ? 0
    : abs === 0 || abs >= 0.01
      ? 2
      : abs < 0.0001
        ? 6
        : 4;
  return new Intl.NumberFormat(numberLocale(), {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(converted);
}

/** Compact currency for TVL / large totals (e.g. €869.7M, Rp15.3T). */
export function formatMoneyCompact(
  valueUsd: number,
  currency: BaseCurrency = 'USD',
  rates: FxRates = FALLBACK_FX_RATES,
): string {
  if (!Number.isFinite(valueUsd)) return '-';
  const converted = convertUsd(valueUsd, currency, rates);
  return new Intl.NumberFormat(numberLocale(), {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(converted);
}

/** $33,643.12, same precision rule as formatMoney: zero and
 * amounts of $0.01 or more use 2 decimals, smaller nonzero
 * amounts use 4, dust below $0.0001 uses 6. */
export function formatUsd(n: number): string {
  if (!Number.isFinite(n)) return '$-';
  const abs = Math.abs(n);
  const fractionDigits =
    abs === 0 || abs >= 0.01 ? 2 : abs < 0.0001 ? 6 : 4;
  return new Intl.NumberFormat(numberLocale(), {
    style: 'currency',
    currency: 'USD',
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(n);
}

/** 1.2M / 840K / 12.4B, compact numbers for TVL and supplies. */
export function formatCompact(n: number): string {
  if (!Number.isFinite(n)) return '-';
  return new Intl.NumberFormat(numberLocale(), {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(n);
}

/** +1.23% / -0.45% with an explicit sign. */
export function formatPct(n: number): string {
  if (!Number.isFinite(n)) return '-';
  const body = new Intl.NumberFormat(numberLocale(), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
  return `${n > 0 ? '+' : ''}${body}%`;
}

/** Unsigned percentage with fixed decimals, locale-aware decimal
 * separator (APY, allocation shares): "12.3%" / "12,3%". */
export function formatDecimalPct(n: number, digits = 1): string {
  if (!Number.isFinite(n)) return '-';
  const body = new Intl.NumberFormat(numberLocale(), {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n);
  return `${body}%`;
}

/** Plain fixed-decimal number, locale-aware (FX rates, gwei). */
export function formatDecimal(n: number, digits: number): string {
  if (!Number.isFinite(n)) return '-';
  return new Intl.NumberFormat(numberLocale(), {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n);
}

/**
 * Gas bar width on a log scale. Transfer costs span orders of
 * magnitude (Bitcoin $0.42 vs Solana $0.0001), a linear bar makes
 * every cheap chain an invisible dot. Log width keeps relative
 * differences readable; the cheapest visible chain still gets a
 * small minimum fill.
 */
export function gasBarWidthPct(costUsd: number, maxCostUsd: number): number {
  if (!Number.isFinite(costUsd) || costUsd <= 0) return 1.5;
  if (!Number.isFinite(maxCostUsd) || maxCostUsd <= costUsd) return 100;
  const floor = Math.min(costUsd, maxCostUsd) / 1000;
  const span = Math.log10(maxCostUsd) - Math.log10(floor);
  if (span <= 0) return 100;
  const pct = ((Math.log10(costUsd) - Math.log10(floor)) / span) * 100;
  return Math.min(100, Math.max(4, pct));
}

/** True when the value is a well-formed 0x + 40 hex address. */
export function isAddress(value: string | null | undefined): boolean {
  return typeof value === 'string' && /^0x[0-9a-fA-F]{40}$/.test(value);
}

/** 0xd8dA…6045, shortened address, standardized 6…4 everywhere. */
export function shortenAddress(address: string): string {
  if (address.length <= 10) return address;
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

/**
 * True when a stored label is just a truncated rendering of the
 * same address, in ANY truncation width. Entries saved before the
 * 6…4 standard carry 8…6 labels (0xc0c0c3…b6dc57), so an exact
 * string compare against shortenAddress() misses them and the
 * header pill printed the address twice.
 */
export function isTruncatedAddressLabel(
  label: string,
  address: string,
): boolean {
  const m = /^(0x[0-9a-fA-F]+)…([0-9a-fA-F]+)$/.exec(label.trim());
  if (!m) return false;
  const addr = address.toLowerCase();
  return (
    addr.startsWith(m[1].toLowerCase()) &&
    addr.endsWith(m[2].toLowerCase())
  );
}

/**
 * Round percentages to one decimal with the largest-remainder
 * method so the displayed values sum to the rounded true total
 * (exactly 100.0 when the slices cover the whole portfolio,
 * instead of 100.1 from rounding each slice on its own).
 */
export function roundAllocationPcts(
  pcts: readonly number[],
): number[] {
  if (pcts.length === 0) return [];
  const targetTenths = Math.round(
    pcts.reduce((s, p) => s + p, 0) * 10,
  );
  const floors = pcts.map((p) => Math.floor(p * 10));
  let remainder = targetTenths - floors.reduce((s, f) => s + f, 0);
  const byFraction = pcts
    .map((p, i) => ({ i, frac: p * 10 - floors[i] }))
    .sort((a, b) => b.frac - a.frac);
  const tenths = [...floors];
  for (const { i } of byFraction) {
    if (remainder <= 0) break;
    tenths[i] += 1;
    remainder -= 1;
  }
  return tenths.map((t) => t / 10);
}

/* ---------------- DefiLlama protocol slug formatting ---------------- */

/** Whole-slug special cases a generic Title-Caser would mangle. */
const PROTOCOL_SPECIAL_CASES: Record<string, string> = {
  'ether.fi-stake': 'Ether.fi',
  'ether.fi': 'Ether.fi',
  'binance-staked-eth': 'Binance Staked ETH',
  'sky-lending': 'Sky Lending',
  'aave-v3': 'Aave V3',
  'aave-v2': 'Aave V2',
  'rocket-pool': 'Rocket Pool',
  'pancakeswap-amm': 'PancakeSwap',
  pancakeswap: 'PancakeSwap',
  uniswap: 'Uniswap',
  'uniswap-v3': 'Uniswap V3',
  'uniswap-v2': 'Uniswap V2',
  'curve-dex': 'Curve',
  'balancer-v2': 'Balancer V2',
  'compound-v3': 'Compound V3',
  'compound-v2': 'Compound V2',
  'morpho-blue': 'Morpho',
  'spark-lending': 'Spark Lending',
  'lido': 'Lido',
  'ethena-usde': 'Ethena USDe',
  'coinbase-wrapped-staked-eth': 'Coinbase Wrapped Staked ETH',
};

/** Word-level casing for tickers/acronyms inside a slug. */
const PROTOCOL_WORD_CASES: Record<string, string> = {
  eth: 'ETH',
  btc: 'BTC',
  usd: 'USD',
  usdt: 'USDT',
  usdc: 'USDC',
  usde: 'USDe',
  dai: 'DAI',
  bnb: 'BNB',
  sol: 'SOL',
  arb: 'ARB',
  op: 'OP',
  pol: 'POL',
  matic: 'MATIC',
  lp: 'LP',
  tvl: 'TVL',
  apy: 'APY',
  defi: 'DeFi',
  nft: 'NFT',
  wsteth: 'wstETH',
  steth: 'stETH',
  reth: 'rETH',
  cbeth: 'cbETH',
  weeth: 'weETH',
  ezeth: 'ezETH',
  rseth: 'rsETH',
  susde: 'sUSDe',
  pancakeswap: 'PancakeSwap',
  uniswap: 'Uniswap',
  sushiswap: 'SushiSwap',
  quickswap: 'QuickSwap',
  aerodrome: 'Aerodrome',
  kamino: 'Kamino',
  marinade: 'Marinade',
  jito: 'Jito',
  venus: 'Venus',
  gmx: 'GMX',
  yearn: 'Yearn',
  ethena: 'Ethena',
  sky: 'Sky',
  spark: 'Spark',
  morpho: 'Morpho',
  compound: 'Compound',
  balancer: 'Balancer',
  curve: 'Curve',
  aave: 'Aave',
  lido: 'Lido',
  binance: 'Binance',
};

/**
 * "binance-staked-eth" -> "Binance Staked ETH", "aave-v3" -> "Aave V3".
 * Display-only: the raw DefiLlama slug stays in the data model, so
 * risk classification / search matching are untouched. Unknown slugs
 * still Title-Case cleanly instead of leaking raw kebab-case.
 */
export function formatProtocolName(slug: string): string {
  const raw = slug.trim();
  if (raw === '') return raw;
  const special = PROTOCOL_SPECIAL_CASES[raw.toLowerCase()];
  if (special) return special;
  // Already human-formatted (contains a space), leave as-is.
  if (/\s/.test(raw)) return raw;
  return raw
    .split('-')
    .filter((w) => w !== '')
    .map((word) => {
      const lower = word.toLowerCase();
      const known = PROTOCOL_WORD_CASES[lower];
      if (known) return known;
      // Version tokens: v2 / v3 -> V2 / V3.
      if (/^v\d+$/.test(lower)) return lower.toUpperCase();
      // Dotted brands (ether.fi): capitalize the first letter only.
      if (lower.includes('.')) {
        return lower.charAt(0).toUpperCase() + lower.slice(1);
      }
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');
}

/** 1.2345, bigint token units to a human amount (up to 4 decimals). */
export function formatUnits(value: bigint, decimals: number): string {
  const divisor = 10n ** BigInt(decimals);
  const whole = value / divisor;
  const frac = value % divisor;
  if (frac === 0n) return whole.toString();
  const fracStr = frac
    .toString()
    .padStart(decimals, '0')
    .slice(0, 4)
    .replace(/0+$/, '');
  return fracStr === '' ? whole.toString() : `${whole}.${fracStr}`;
}

/** "19 Nov 2026, 08:01", short, locale-neutral timestamp. */
export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

/** Coarse relative time in the active language: "just now",
 * "5m ago", "3h ago", "1d ago" in English; "baru saja",
 * "5 menit lalu", "3 jam lalu", "1 hari lalu" in Indonesian.
 * Pass the React language when available so a live language
 * switch re-renders correctly; non-React callers fall back to
 * the persisted language. */
export function timeAgo(iso: string, lang?: Lang): string {
  const tr = lang ? createTranslator(lang) : translateStored;
  const then = new Date(iso).getTime();
  const diff = Date.now() - then;
  if (Number.isNaN(then) || diff < 60_000) return tr('lib.time.justNow');
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 60) return tr('lib.time.minutesAgo', { n: minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return tr('lib.time.hoursAgo', { n: hours });
  const days = Math.floor(hours / 24);
  if (days < 30) return tr('lib.time.daysAgo', { n: days });
  return formatDateTime(iso);
}

/**
 * Human token amount from raw base units, with sensible precision:
 * grouped thousands, at most 2 decimals for large amounts, up to 6
 * for sub-unit amounts, and "<0.000001" for positive dust instead
 * of a misleading "0". Returns null when decimals are unknown,
 * a raw base-unit integer would misrepresent the amount.
 */
export function formatTokenAmount(
  amountRaw: bigint,
  decimals: number | null,
): string | null {
  if (decimals === null || decimals < 0 || decimals > 36) return null;
  if (amountRaw === 0n) return '0';
  const negative = amountRaw < 0n;
  const abs = negative ? -amountRaw : amountRaw;
  const divisor = 10n ** BigInt(decimals);
  const whole = abs / divisor;
  const frac = abs % divisor;
  const fracStr = frac.toString().padStart(decimals, '0');
  const wholeNum = Number(whole);
  let text: string;
  if (whole >= 1000n) {
    const grouped = wholeNum.toLocaleString('en-US', {
      maximumFractionDigits: 0,
    });
    const cents = fracStr.slice(0, 2).replace(/0+$/, '');
    text = cents === '' ? grouped : `${grouped}.${cents}`;
  } else if (whole >= 1n) {
    const trimmed = fracStr.slice(0, 4).replace(/0+$/, '');
    text = trimmed === '' ? whole.toString() : `${whole}.${trimmed}`;
  } else {
    const trimmed = fracStr.slice(0, 6).replace(/0+$/, '');
    text = trimmed === '' ? '<0.000001' : `0.${trimmed}`;
  }
  return negative ? `-${text}` : text;
}

/** Numeric token amount for fiat conversion; null if decimals unknown. */
export function tokenAmountNumber(
  amountRaw: bigint,
  decimals: number | null,
): number | null {
  if (decimals === null || decimals < 0 || decimals > 36) return null;
  const n = Number(amountRaw) / 10 ** decimals;
  return Number.isFinite(n) ? n : null;
}
