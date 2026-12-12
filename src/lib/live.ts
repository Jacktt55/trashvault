import type { Address } from '../types';
import type {
  ChainId,
  GasFee,
  PreparedTx,
  TokenApproval,
  YieldPool,
} from '../types';
import { chainInfo } from '../data';
import { formatUnits, formatUsd, shortenAddress } from './format';
import { cachedFetchJson } from './cache';
import { getGasPriceWei } from './viemClients';
import {
  SELECTORS,
  decodeAbiString,
  decodeUint256,
  encodeAddress,
  encodeUint256,
  ethCall,
  ethEstimateGas,
  ethGasPrice,
  ethGetBalance,
  getCustomEthereumRpc,
  rpcRequest,
} from './rpc';
import {
  SCAN_CHAINS,
  fetchContractOwnerCore,
  fetchGoPlusCore,
  scanContractBase,
  scanContractCore,
  type ContractRiskResult,
  type GoPlusSecurity,
  type LiveScanResult,
  type ScanDeps,
} from '../../api/_lib/contractScanCore.js';
import { fetchApiContractScan } from './apiClient';

/**
 * Live data layer, DefiLlama coins/yields, viem gas, public RPCs,
 * Sourcify, GoPlus. Every function throws on failure; callers fall
 * back to seed data or the localStorage cache. Nothing here
 * broadcasts a transaction.
 */

/**
 * CoinGecko ids for the price + 24h-change fetch. Polygon's native token
 * migrated from MATIC to POL: the legacy 'matic-network' id no longer
 * returns a price from DefiLlama (verified 2026-12-10, the coin is
 * absent from the response), so 'polygon-ecosystem-token' is listed
 * AFTER it and wins the symbol mapping when present. The legacy id is
 * kept as a fallback in case the new id ever disappears.
 */
const COINGECKO_IDS = [
  'bitcoin',
  'ethereum',
  'binancecoin',
  'solana',
  'tether',
  'matic-network',
  'polygon-ecosystem-token',
  'arbitrum',
] as const;

const COINGECKO_SYMBOL: Record<string, string> = {
  bitcoin: 'BTC',
  ethereum: 'ETH',
  binancecoin: 'BNB',
  solana: 'SOL',
  tether: 'USDT',
  'matic-network': 'POL',
  'polygon-ecosystem-token': 'POL',
  arbitrum: 'ARB',
};

/** Live USD prices by symbol, e.g. { BTC: 63809, ETH: 1804.18 }. */
export interface LivePrices {
  prices: Record<string, number>;
  /** 24h change in percent by symbol. */
  changes: Record<string, number>;
}

const LLAMA_COINS = [
  'coingecko:bitcoin',
  'coingecko:ethereum',
  'coingecko:binancecoin',
  'coingecko:solana',
  'coingecko:tether',
  'coingecko:matic-network',
  'coingecko:polygon-ecosystem-token',
  'coingecko:arbitrum',
] as const;

const LLAMA_SYMBOL: Record<string, string> = {
  'coingecko:bitcoin': 'BTC',
  'coingecko:ethereum': 'ETH',
  'coingecko:binancecoin': 'BNB',
  'coingecko:solana': 'SOL',
  'coingecko:tether': 'USDT',
  'coingecko:matic-network': 'POL',
  'coingecko:polygon-ecosystem-token': 'POL',
  'coingecko:arbitrum': 'ARB',
};

async function fetchCoinGecko(): Promise<LivePrices> {
  const res = await fetch(
    `https://api.coingecko.com/api/v3/simple/price?ids=${COINGECKO_IDS.join(',')}&vs_currencies=usd&include_24hr_change=true`,
    { signal: AbortSignal.timeout(8000) },
  );
  if (!res.ok) throw new Error(`CoinGecko HTTP ${res.status}`);
  const json = (await res.json()) as Record<
    string,
    { usd?: unknown; usd_24h_change?: unknown }
  >;
  const out: Record<string, number> = {};
  const chg: Record<string, number> = {};
  for (const id of COINGECKO_IDS) {
    const price = json[id]?.usd;
    const change = json[id]?.usd_24h_change;
    if (typeof price === 'number') out[COINGECKO_SYMBOL[id]] = price;
    if (typeof change === 'number') chg[COINGECKO_SYMBOL[id]] = change;
  }
  if (Object.keys(out).length === 0) throw new Error('CoinGecko empty');
  return { prices: out, changes: chg };
}

/**
 * Live token prices, primary source is the DefiLlama coins API
 * (no key, 60-second localStorage cache so refreshes and tab
 * switches do not spam it). The coins API serves no 24h change, so
 * changes come from CoinGecko best-effort; when DefiLlama is down
 * and nothing is cached, CoinGecko serves the whole response.
 */
export async function fetchLivePrices(): Promise<LivePrices> {
  let prices: Record<string, number> = {};
  try {
    const json = await cachedFetchJson<{
      coins: Record<string, { price?: unknown }>;
    }>(
      'web3hub-cache-llama-prices',
      `https://coins.llama.fi/prices/current/${LLAMA_COINS.join(',')}`,
      60_000,
      10_000,
    );
    for (const id of LLAMA_COINS) {
      const price = json.coins?.[id]?.price;
      if (typeof price === 'number') prices[LLAMA_SYMBOL[id]] = price;
    }
  } catch {
    // fall through to the CoinGecko fallback below
  }
  if (Object.keys(prices).length === 0) {
    return fetchCoinGecko();
  }
  const changes = await fetchCoinGecko()
    .then((g) => g.changes)
    .catch(() => ({} as Record<string, number>));
  return { prices, changes };
}

/* ------------------------------- Gas ------------------------------- */

const EVM_GAS_CHAINS: readonly ChainId[] = [
  'ethereum',
  'bsc',
  'base',
  'arbitrum',
  'polygon',
] as const;

const GAS_NATIVE_SYMBOL: Record<ChainId, string> = {
  ethereum: 'ETH',
  bsc: 'BNB',
  base: 'ETH',
  solana: 'SOL',
  arbitrum: 'ETH',
  polygon: 'POL',
  bitcoin: 'BTC',
};

/**
 * Live gas per chain via viem getGasPrice() over the public RPCs.
 * Chains are read in parallel and each row is reported through
 * onRow the moment it lands, so the Gas Tracker fills in
 * progressively instead of sitting empty until the slowest RPC
 * answers. Chains that fail simply never report a row (the
 * caller merges live over previous per chain).
 */
export async function fetchLiveGas(
  prices: Record<string, number>,
  onRow?: (row: GasFee) => void,
): Promise<GasFee[]> {
  const now = new Date().toISOString();
  const out: GasFee[] = [];
  const emit = (row: GasFee): void => {
    out.push(row);
    onRow?.(row);
  };

  // Solana: 5,000 lamports per signature. Solana has no gwei,
  // gasPriceGwei stays 0 and the UI shows the SOL fee instead.
  const solPrice = prices.SOL;
  if (typeof solPrice === 'number') {
    emit({
      chain: 'solana',
      gasPriceGwei: 0,
      transferUsd: 0.000005 * solPrice,
      swapUsd: 0.00001 * solPrice,
      updatedAt: now,
      status: 'live',
    });
  }

  // Bitcoin: no gasPrice RPC in scope, keep a flat estimate.
  emit({
    chain: 'bitcoin',
    gasPriceGwei: 0,
    transferUsd: 0.42,
    swapUsd: 0,
    updatedAt: now,
    status: 'estimate',
  });

  await Promise.all(
    EVM_GAS_CHAINS.map(async (chain) => {
      try {
        const gasPrice = await getGasPriceWei(chain);
        const nativePrice = prices[GAS_NATIVE_SYMBOL[chain]] ?? 0;
        const gwei = Number(gasPrice) / 1e9;
        const transferUsd =
          (Number(gasPrice * 21000n) * nativePrice) / 1e18;
        const swapUsd = (Number(gasPrice * 150000n) * nativePrice) / 1e18;
        emit({
          chain,
          gasPriceGwei: Math.round(gwei * 1000) / 1000,
          transferUsd,
          swapUsd,
          updatedAt: now,
          status: 'live',
        });
      } catch {
        // keep previous row for this chain
      }
    }),
  );

  return out;
}

/* ------------------------------ Yields ----------------------------- */

interface LlamaPool {
  chain: string;
  project: string;
  symbol: string;
  tvlUsd: number;
  apy: number;
}

const LLAMA_CHAIN_MAP: Record<string, ChainId> = {
  Ethereum: 'ethereum',
  BSC: 'bsc',
  Base: 'base',
  Solana: 'solana',
  Arbitrum: 'arbitrum',
  Polygon: 'polygon',
};

const LENDING_PROJECTS = new Set([
  'aave',
  'venus',
  'kamino',
  'compound',
  'morpho',
  'spark',
]);
const STAKING_PROJECTS = new Set(['lido', 'rocket-pool', 'jito', 'marinade']);

function deriveCategory(pool: LlamaPool): YieldPool['category'] {
  const project = pool.project.toLowerCase();
  if (LENDING_PROJECTS.has(project)) return 'lending';
  if (STAKING_PROJECTS.has(project)) return 'staking';
  if (pool.symbol.includes('-') || pool.symbol.includes('/')) return 'lp';
  return 'vault';
}

function deriveRisk(apy: number): YieldPool['risk'] {
  if (apy > 15) return 'high';
  if (apy > 8) return 'medium';
  return 'low';
}

/** Top live yield pools from DefiLlama (risk/category derived, labelled). */
export async function fetchLiveYields(): Promise<YieldPool[]> {
  const json = await cachedFetchJson<{ data: LlamaPool[] }>(
    'web3hub-cache-llama-yields',
    'https://yields.llama.fi/pools',
    60_000,
    15_000,
  );
  // Spec: top pools on Ethereum, Arbitrum and Base with TVL > $5M.
  // Sorted by TVL (not APY) on purpose: sorting by APY returns the
  // 12 most extreme pools (APYs of 35–260%+), every one of which is
  // derived 'high' risk, so bestVerifiedApy found nothing and the
  // Overview APY card went blank ("- / No pools") whenever live
  // yields loaded. TVL-sorted pools are the most meaningful ones
  // (Lido, Aave, Ethena…) with realistic single-digit APYs that the
  // verified filter can actually showcase.
  const YIELD_CHAINS = new Set(['Ethereum', 'Arbitrum', 'Base']);
  const eligible = json.data.filter(
    (p) =>
      YIELD_CHAINS.has(p.chain) && p.apy > 0 && p.tvlUsd > 5_000_000,
  );
  const top = [...eligible]
    .sort((a, b) => b.tvlUsd - a.tvlUsd)
    .slice(0, 12);
  // The top 12 by TVL can contain no pool at all for an idle
  // asset the earn badge supports (ETH, for example: the slice
  // is staking and stablecoin giants), so the badge silently
  // never rendered for ETH or WETH holdings. Add the largest
  // verified pool per idle symbol when it is missing. Largest
  // by TVL, not highest APY, so the suggestion stays the most
  // established pool rather than a thin high-yield outlier.
  const IDLE_SYMBOLS: readonly (readonly string[])[] = [
    ['USDT'],
    ['USDC'],
    ['DAI'],
    ['ETH', 'WETH'],
  ];
  const seen = new Set(top);
  for (const aliases of IDLE_SYMBOLS) {
    const best = eligible
      .filter(
        (p) =>
          p.tvlUsd >= 10_000_000 &&
          p.apy <= 15 &&
          p.symbol
            .toUpperCase()
            .split(/[^A-Z0-9]+/)
            .some((token) => aliases.includes(token)),
      )
      .sort((a, b) => b.tvlUsd - a.tvlUsd)[0];
    if (best && !seen.has(best)) {
      seen.add(best);
      top.push(best);
    }
  }
  return top.map((p) => ({
    id: `llama-${p.chain}-${p.project}-${p.symbol}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-'),
    protocol: p.project,
    pair: p.symbol,
    chain: LLAMA_CHAIN_MAP[p.chain],
    apy: Math.round(p.apy * 100) / 100,
    tvlUsd: p.tvlUsd,
    risk: deriveRisk(p.apy),
    category: deriveCategory(p),
  }));
}

/* --------------------------- NFT metadata -------------------------- */

function toGateway(uri: string): string {
  if (uri.startsWith('ipfs://')) {
    return `https://ipfs.io/ipfs/${uri.slice('ipfs://'.length)}`;
  }
  return uri;
}

export interface NftMetadata {
  name: string;
  image: string | null;
  description: string;
  attributes: { trait_type: string; value: string }[];
}

/**
 * Read an NFT's metadata on-chain: tokenURI → metadata JSON.
 * Works for any ERC-721 contract + token ID the visitor enters.
 * Returns null on any failure (not an ERC-721, no tokenURI, bad JSON).
 */
export async function fetchNftMetadata(
  chain: ChainId,
  contract: string,
  tokenId: string,
): Promise<NftMetadata | null> {
  try {
    const uriData = SELECTORS.tokenURI + encodeUint256(BigInt(tokenId));
    const raw = await ethCall(chain, contract, uriData);
    const uri = decodeAbiString(raw);
    if (!uri) return null;
    const res = await fetch(toGateway(uri), {
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return null;
    const meta = (await res.json()) as {
      name?: unknown;
      image?: unknown;
      description?: unknown;
      attributes?: unknown;
    };
    const attributes = Array.isArray(meta.attributes)
      ? meta.attributes
          .filter(
            (a): a is { trait_type: unknown; value: unknown } =>
              typeof a === 'object' &&
              a !== null &&
              'trait_type' in a &&
              'value' in a,
          )
          .map((a) => ({
            trait_type: String(a.trait_type),
            value: String(a.value),
          }))
      : [];
    return {
      name:
        typeof meta.name === 'string' && meta.name !== ''
          ? meta.name
          : `#${tokenId}`,
      image: typeof meta.image === 'string' ? toGateway(meta.image) : null,
      description:
        typeof meta.description === 'string' ? meta.description : '',
      attributes,
    };
  } catch {
    return null;
  }
}

/* ---------------------------- Approvals ---------------------------- */

export interface ApprovalWatch {
  token: string;
  tokenAddress: string;
  decimals: number;
  chain: ChainId;
  spender: string;
  spenderAddress: string;
}

/** Curated token × spender pairs to check on-chain (no indexer needed). */
export const APPROVAL_WATCHLIST: readonly ApprovalWatch[] = [
  {
    token: 'USDT',
    tokenAddress: '0x55d398326f99059fF775485246999027B3197955',
    decimals: 18,
    chain: 'bsc',
    spender: 'PancakeSwap Router v2',
    spenderAddress: '0x10ED43C718714eb63d5aA57B78B54704E256024E',
  },
  {
    token: 'USDC',
    tokenAddress: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
    decimals: 6,
    chain: 'ethereum',
    spender: 'Aave Pool V3',
    spenderAddress: '0x87870BCA3F3fD6335c3F4Ce839eF49DD3b25b3A1',
  },
  {
    token: 'WETH',
    tokenAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
    decimals: 18,
    chain: 'ethereum',
    spender: 'Uniswap V3 Router',
    spenderAddress: '0xE592427A0AEce92De3Edee1F18E0157C05861564',
  },
] as const;

export function findWatch(
  token: string,
  spender: string,
): ApprovalWatch | undefined {
  return APPROVAL_WATCHLIST.find(
    (w) => w.token === token && w.spender === spender,
  );
}

/** Native balances (wei) per EVM chain for an address. */
export async function fetchNativeBalances(
  owner: string,
): Promise<{ chain: ChainId; balance: bigint }[]> {
  const out: { chain: ChainId; balance: bigint }[] = [];
  for (const chain of EVM_GAS_CHAINS) {
    try {
      const balance = await ethGetBalance(chain, owner);
      out.push({ chain, balance });
    } catch {
      // skip this chain on RPC failure
    }
  }
  return out;
}

export interface TokenBalance {
  token: string;
  tokenAddress: string;
  decimals: number;
  chain: ChainId;
  balance: bigint;
}

/**
 * ERC-20 balances for the same watchlist tokens (balanceOf, no indexer).
 * Zero balances are included, the caller decides what to show.
 */
export async function fetchTokenBalances(
  owner: string,
): Promise<TokenBalance[]> {
  const out: TokenBalance[] = [];
  for (const w of APPROVAL_WATCHLIST) {
    try {
      const data = SELECTORS.balanceOf + encodeAddress(owner);
      const raw = await ethCall(w.chain, w.tokenAddress, data);
      out.push({
        token: w.token,
        tokenAddress: w.tokenAddress,
        decimals: w.decimals,
        chain: w.chain,
        balance: decodeUint256(raw),
      });
    } catch {
      // skip this token on RPC failure
    }
  }
  return out;
}

export interface LiveApprovalsResult {
  approvals: TokenApproval[];
  /**
   * True only when EVERY watchlist pair was read successfully.
   * False means at least one pair's RPC read failed, the caller
   * must NOT treat the (possibly empty) list as a verified "clean"
   * wallet; keep the previous list / show a pending state instead.
   */
  complete: boolean;
}

/**
 * Live allowances for the watchlist, an empty approvals list from a
 * COMPLETE read means truly none. An incomplete read returns
 * complete: false and the caller must not publish the partial list
 * as the wallet's state.
 */
export async function fetchLiveApprovals(
  owner: string,
): Promise<LiveApprovalsResult> {
  const out: TokenApproval[] = [];
  let failed = 0;
  for (const w of APPROVAL_WATCHLIST) {
    try {
      const data =
        SELECTORS.allowance +
        encodeAddress(owner) +
        encodeAddress(w.spenderAddress);
      const raw = await ethCall(w.chain, w.tokenAddress, data);
      const value = decodeUint256(raw);
      if (value === 0n) continue;
      const unlimited = value >= 2n ** 255n;
      out.push({
        id: `live-${w.token}-${w.spender}`
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-'),
        token: w.token,
        spender: w.spender,
        spenderAddress: w.spenderAddress as Address,
        chain: w.chain,
        allowance: unlimited
          ? 'Unlimited'
          : `${formatUnits(value, w.decimals)} ${w.token}`,
        risk: unlimited ? 'medium' : 'low',
        lastUsed: '',
      });
    } catch {
      // skip this pair on RPC failure, counted, not silently dropped
      failed++;
    }
  }
  return { approvals: out, complete: failed === 0 };
}

/* --------------------------- Live scanner -------------------------- */
/*
 * Contract risk scan, one shared core (api/_lib/contractScanCore.js)
 * behind two routes: the Vercel serverless proxy
 * (/api/contract-scan, server-side Sourcify/GoPlus/RPC so browser
 * CORS/rate-limits never bite) and the direct browser path
 * (GitHub Pages has no serverless functions). Honest failure
 * semantics are identical: RPC failure throws (never rendered as
 * "not a contract (EOA)"), Sourcify unreachable = verification
 * unknown, GoPlus down = null ("Unknown" pills).
 */

export type {
  ContractRiskResult,
  GoPlusSecurity,
  LiveScanResult,
} from '../../api/_lib/contractScanCore.js';

const scanDeps: ScanDeps = {
  rpcCall: (chain, method, params) => rpcRequest(chain, method, params),
  fetchText: async (url) => {
    const res = await fetch(url, { signal: AbortSignal.timeout(12000) });
    return { ok: res.ok, status: res.status, text: await res.text() };
  },
  fetchJson: async (url) => {
    const res = await fetch(url, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) throw new Error(`Upstream HTTP ${res.status}`);
    return res.json() as Promise<unknown>;
  },
};

/**
 * Live contract check: bytecode presence (eth_getCode) + source
 * verification (Sourcify v2), direct from the browser.
 */
export async function scanContractLive(
  address: string,
  chain: ChainId,
): Promise<LiveScanResult> {
  return scanContractBase(address, chain, scanDeps);
}

/**
 * GoPlus token_security (public, no key): honeypot flag, buy/sell
 * tax, owner, open-source, DEX presence, mintable, locked-holder
 * share. Returns null on any failure.
 */
export async function fetchGoPlusSecurity(
  chain: ChainId,
  address: string,
): Promise<GoPlusSecurity | null> {
  return fetchGoPlusCore(chain, address, scanDeps);
}

/** owner() (Ownable) via eth_call, null when the call fails. */
export async function fetchContractOwner(
  chain: ChainId,
  address: string,
): Promise<string | null> {
  return fetchContractOwnerCore(chain, address, scanDeps);
}

/**
 * Full contract risk check. Tries the serverless proxy first
 * (CDN-cached, no browser CORS/rate-limit exposure); falls back
 * to the direct scan when the route is unavailable (GitHub
 * Pages), when the server-side base scan failed, or when the
 * visitor configured a custom Ethereum RPC (their endpoint is
 * tried first for ethereum reads, which a server proxy cannot
 * honor). A base-scan failure on BOTH routes propagates:
 * substituting hasCode:false would claim "not a contract (EOA)"
 * on a network error.
 */
export async function scanContractRisk(
  address: string,
  chain: ChainId,
): Promise<ContractRiskResult> {
  const useProxy =
    SCAN_CHAINS.includes(chain) &&
    !(chain === 'ethereum' && getCustomEthereumRpc() !== null);
  if (useProxy) {
    try {
      return await fetchApiContractScan(address, chain);
    } catch {
      // Route unavailable or server scan failed, direct path
      // below has identical semantics.
    }
  }
  return scanContractCore(address, chain, scanDeps);
}

/* --------------------- Transaction preparation --------------------- */
/* Preview only, nothing here signs or broadcasts. The visitor     */
/* executes from their own wallet after checking the details.      */

export async function prepareRevokeTx(
  watch: ApprovalWatch,
  nativePriceUsd: number,
  wallet: Address,
): Promise<PreparedTx> {
  const calldata =
    SELECTORS.approve + encodeAddress(watch.spenderAddress) + encodeUint256(0n);
  const [gas, gasPrice] = await Promise.all([
    ethEstimateGas(watch.chain, {
      from: wallet,
      to: watch.tokenAddress,
      data: calldata,
    }).catch(() => 60000n),
    ethGasPrice(watch.chain).catch(() => 0n),
  ]);
  const feeWei = gas * gasPrice;
  const nativeSymbol = chainInfo(watch.chain).nativeSymbol;
  const feeNative = `${formatUnits(feeWei, 18)} ${nativeSymbol}`;
  const feeUsd = formatUsd((Number(feeWei) * nativePriceUsd) / 1e18);
  return {
    title: `Revoke ${watch.token} → ${watch.spender}`,
    chain: watch.chain,
    from: wallet,
    to: watch.tokenAddress as Address,
    functionName: `approve(${shortenAddress(watch.spenderAddress)}, 0)`,
    value: '0',
    gasEstimate: gas,
    gasPriceWei: gasPrice,
    feeNative,
    feeUsd,
    calldata,
    summary: `Revoke ${watch.token} → ${watch.spender} | ${chainInfo(watch.chain).name} | approve(spender, 0) | value 0 | gas ~${gas} | fee ~${feeNative} (~${feeUsd})`,
  };
}
