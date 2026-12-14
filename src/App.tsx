import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  ArrowRight,
  ChevronRight,
  Download,
  Percent,
  RefreshCw,
  Share2,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import {
  useAccount,
  useDisconnect,
  useSwitchChain,
  useWriteContract,
} from 'wagmi';
import { waitForTransactionReceipt } from 'wagmi/actions';
import Sidebar, { MobileTabBar, PillNav } from './components/layout/Sidebar';
import Footer from './components/layout/Footer';
import Topbar from './components/layout/Topbar';
import Backdrop from './components/layout/Backdrop';
import ScrollProgress from './components/layout/ScrollProgress';
import GasPill from './components/layout/GasPill';
import WalletAddressPill from './components/layout/WalletAddressPill';
import PortfolioSparkline from './components/PortfolioSparkline';
// Lazy: d3-hierarchy only loads with the Overview treemap card.
const AllocationTreemap = lazy(
  () => import('./components/AllocationTreemap'),
);
import DetailDrawer from './components/layout/DetailDrawer';
import TokenQuickInspector from './components/TokenQuickInspector';
import Toast from './components/layout/Toast';
import type { ToastData } from './components/layout/Toast';
import SegmentedControl from './components/ui/SegmentedControl';
import ScanContractButton from './components/ui/ScanContractButton';
import WalletModal from './components/layout/WalletModal';
import CommandPalette from './components/layout/CommandPalette';
import SettingsDrawer from './components/layout/SettingsDrawer';
import PublicWalletEmptyState from './components/layout/PublicWalletEmptyState';
import {
  NotableWalletStrip,
  QuickInspectToast,
} from './components/layout/QuickInspectBar';
import TokenAvatar from './components/ui/TokenAvatar';
import ChainFilterPills, {
  type ChainFilter,
} from './components/ui/ChainFilterPills';
import YieldBadge from './components/ui/YieldBadge';
import { resolveAddressInput } from './lib/ens';
import {
  approvalExposure as computeApprovalExposure,
  bestYieldForSymbol,
  chainTotals,
  isIdleYieldAsset,
  parseWalletParam,
  walletHygiene,
  withWalletParam,
} from './lib/upgrades';
import { useQuickInspect } from './hooks/useQuickInspect';
import Badge from './components/ui/Badge';
import SkeletonRow from './components/ui/SkeletonRow';
import Tooltip from './components/ui/Tooltip';
import PortfolioTable, {
  type PortfolioRow,
} from './features/crypto/PortfolioTable';
import GasTracker from './features/crypto/GasTracker';
import YieldGrid, { poolAuditBadge } from './features/crypto/YieldGrid';
import YieldSimulatorDrawer from './components/YieldSimulatorDrawer';
import ShareCardModal from './components/ShareCardModal';
import ExportReportModal from './components/ExportReportModal';
import type { ShareCardAllocation } from './lib/shareCard';
import NftGrid, { NftGridSkeleton } from './features/nft/NftGrid';
import NftLookup from './features/nft/NftLookup';
import ContractScanner from './features/security/ContractScanner';
import ApprovalList from './features/security/ApprovalList';
import CalldataDecoder from './components/CalldataDecoder';
import ActivityLog from './features/activity/ActivityLog';
import { useLiveData } from './hooks/useLiveData';
import { useAggregatedData } from './hooks/useAggregatedData';
import {
  useWalletActivity,
  useWalletNfts,
} from './hooks/useOnChainHistory';
import { CHAINS, bestVerifiedApy, chainInfo } from './data';
import { tokenColor } from './lib/tokenColors';
import {
  formatDecimalPct,
  formatPct,
  formatProtocolName,
  formatUnits,
  isAddress,
  roundAllocationPcts,
  roundToCents,
  shortenAddress,
} from './lib/format';
import { isSuspectedSpamNft } from './lib/nftSpam';
import { useSettings } from './lib/settings';
import { useLanguage } from './i18n/useLanguage';
import { findWatch } from './lib/live';
import { PUBLIC_WALLET_ADDRESS } from './lib/publicWallet';
import { usePrivacy } from './lib/privacy';
import {
  MAX_WATCHLIST_ENTRIES,
  resolveActiveWallets,
  useWatchlist,
} from './lib/watchlist';
import {
  planQuickInspect,
  type QuickInspectResult,
} from './lib/quickInspect';
import {
  holdingScanTarget,
  type ScanRequest,
} from './lib/scanContract';
import { CHAIN_ID_NUMBERS } from './lib/rpc';
import { chainIdToName, wagmiConfig } from './lib/wagmi';
import {
  buildRevokeWriteArgs,
  revokeErrorMessage,
  revokeGate,
  revokeNeedsChainSwitch,
  type RevokeRowState,
} from './lib/revoke';
import type {
  Address,
  AlchemyTokenBalance,
  ChainId,
  LiveNft,
  TokenApproval,
  View,
  YieldPool,
} from './types';

const COIN_NAMES: Record<string, string> = {
  BTC: 'Bitcoin',
  ETH: 'Ethereum',
  BNB: 'BNB',
  SOL: 'Solana',
  USDT: 'Tether',
  ARB: 'Arbitrum',
};

/** Internal sentinel for a reverted revoke tx (display text is translated). */
const REVOKE_REVERTED = 'Revoke transaction reverted on-chain.';

interface KpiCardProps {
  label: string;
  value: string;
  sub: string;
  icon: LucideIcon;
  /** Plain-language "?" explanation shown next to the label. */
  info?: string;
  /** Show layout-matched shimmer bars instead of the value. */
  loading?: boolean;
  /** Optional action row under the subtitle (e.g. "Review Approvals →"). */
  action?: ReactNode;
}

function KpiCard({
  label,
  value,
  sub,
  icon: Icon,
  info,
  loading = false,
  action,
}: KpiCardProps) {
  return (
    <div className="bento-card flex h-full flex-col rounded-2xl border border-line bg-surface p-5 transition-colors duration-150 sm:p-6">
      <p className="flex items-center gap-2 text-xs font-medium text-muted">
        <Icon className="h-4 w-4 text-muted" />
        {label}
        {info && (
          <Tooltip text={info}>
            <span className="flex h-4 w-4 cursor-help items-center justify-center rounded-full border border-line bg-surface-2 text-[10px] font-bold text-muted hover:border-accent hover:text-ink">
              ?
            </span>
          </Tooltip>
        )}
      </p>
      {loading ? (
        <>
          <div className="skeleton-shimmer mt-2.5 h-7 w-3/4 rounded-lg" />
          <div className="skeleton-shimmer mt-2.5 h-3 w-1/2 rounded-lg" />
        </>
      ) : (
        <>
          <p className="mt-2.5 break-words num text-2xl font-semibold text-ink">
            {value}
          </p>
          {/* Subtitles wrap instead of truncating, the APY card's
              "Top pool · …" line must never ellipsis mid-value. */}
          <p className="mt-1 text-xs leading-relaxed text-muted">{sub}</p>
          {action && <div className="mt-auto pt-3">{action}</div>}
        </>
      )}
    </div>
  );
}

type DrawerState =
  | { kind: 'token'; row: PortfolioRow }
  | { kind: 'pool'; pool: YieldPool }
  | { kind: 'nft'; nft: LiveNft }
  | null;

export default function App() {
  const { t, lang } = useLanguage();
  const [view, setView] = useState<View>('overview');
  /** Page scroll container (window scrolls; main ref kept in sync). */
  const mainRef = useRef<HTMLElement>(null);

  /**
   * Reliable scroll-to-top: instant assignment on every scroller
   * that might own the page (documentElement, body, window, and
   * the inner main container if it ever scrolls independently).
   * Smooth scrolling proved flaky when the new view's content
   * height changed mid-animation, leaving pages mid-scroll.
   */
  const scrollToTop = useCallback((): void => {
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    window.scrollTo(0, 0);
    if (mainRef.current) mainRef.current.scrollTop = 0;
  }, []);

  /**
   * Reset scroll to the top on sidebar page switches and Scan
   * cross-link jumps (both change `view`). Unrelated state,
   * popovers, data refreshes, never scrolls.
   */
  useEffect(() => {
    scrollToTop();
  }, [view, scrollToTop]);
  const [toast, setToast] = useState<ToastData | null>(null);
  /** Per-row revoke tx state, keyed by approval id. */
  const [revokeStates, setRevokeStates] = useState<
    Record<string, RevokeRowState>
  >({});
  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { mask, privateMode } = usePrivacy();
  /**
   * Shared chain filter for Holdings, Token Portfolio, and
   * Activity: one selection in App so every surface filters the
   * same way. 'all' shows every chain.
   */
  const [chainFilter, setChainFilter] = useState<ChainFilter>('all');
  /** Token the yield tab is pre-filtered for, from an earn badge. */
  const [yieldTokenFilter, setYieldTokenFilter] = useState<string | null>(
    null,
  );
  /** Pending tx-hash decode request from an Activity row. */
  const [decoderRequest, setDecoderRequest] = useState<{
    hash: string;
    chain: ChainId;
    nonce: number;
  } | null>(null);
  /** Sequential revoke-all progress, null when not running. */
  const [revokeAllProgress, setRevokeAllProgress] = useState<{
    done: number;
    total: number;
  } | null>(null);
  /**
   * Centralized preferences (Settings drawer): base currency,
   * dust threshold, refresh interval, custom RPC. The dust
   * threshold is the single source of truth for both the Overview
   * "Hide dust" toggle and the PortfolioTable filter, there is no
   * separate boolean dust state anymore.
   */
  const { settings, setDustThreshold, formatMoney, formatMoneyCompact } =
    useSettings();
  const [cryptoTab, setCryptoTab] = useState<'portfolio' | 'yields'>(
    'portfolio',
  );
  const [securityTab, setSecurityTab] = useState<
    'scan' | 'allowances' | 'decoder'
  >('scan');
  /**
   * Pending "Scan Contract" cross-link: set by Scan buttons on
   * Holdings / Token Portfolio / Activity rows, consumed once by
   * the Contract Scanner (pre-fill + immediate live scan).
   */
  const [scanRequest, setScanRequest] = useState<ScanRequest | null>(null);
  const [tabLoading, setTabLoading] = useState(false);
  /** Shimmer on the two wallet KPI cards until the first balance read lands (max 12s). */
  const [kpiLoading, setKpiLoading] = useState(false);
  const [drawer, setDrawer] = useState<DrawerState>(null);
  /** Pool open in the yield + IL simulator drawer. */
  const [simPool, setSimPool] = useState<YieldPool | null>(null);
  /** Share card ("Export Flex Card") modal on Overview. */
  const [shareCardOpen, setShareCardOpen] = useState(false);
  /** Portfolio export & snapshots modal ("Export Report"). */
  const [exportReportOpen, setExportReportOpen] = useState(false);
  /**
   * Manual sync: spin the icon and re-run every live refresh via the
   * hook (live.refreshAll). Each successful refresh re-stamps
   * live.lastUpdated, so the "updated" clock always reflects the
   * actual last data update, no local timestamp override is kept,
   * because a sticky override would freeze the clock at the click
   * time and shadow the polling updates forever.
   */
  const [syncing, setSyncing] = useState(false);
  const [tokenSimAmount, setTokenSimAmount] = useState('1');
  const [poolSimAmount, setPoolSimAmount] = useState('1000');
  const [poolSimMonths, setPoolSimMonths] = useState(12);
  /**
   * Active wallet, the VISITOR's own address, saved in this browser
   * only. Null = no wallet entered yet. The app has no default wallet
   * and no personal data: it is a public tool.
   */
  const [wallet, setWallet] = useState<Address | null>(() => {
    const saved =
      typeof window === 'undefined'
        ? null
        : window.localStorage.getItem('web3hub-wallet');
    return isAddress(saved) ? (saved as Address) : null;
  });

  /** Real connected wallet (wagmi), takes precedence over manual. */
  const {
    address: wagmiAddress,
    chainId: wagmiChainId,
    isConnected,
  } = useAccount();
  const { disconnect } = useDisconnect();

  /**
   * Multi-wallet watchlist, saved addresses + selection (connected /
   * single entry / all aggregated). The resolved list is what every
   * view reads; the first entry is the "primary" wallet for the
   * single-wallet live hook (prices, gas, yields, Alchemy).
   */
  const watchlist = useWatchlist();
  const activeWallets = useMemo(
    () =>
      resolveActiveWallets(watchlist.selection, {
        connectedAddress: (wagmiAddress as Address | undefined) ?? null,
        manualAddress: wallet,
        entries: watchlist.entries,
      }),
    [watchlist.selection, watchlist.entries, wagmiAddress, wallet],
  );
  const activeWallet: Address | null =
    activeWallets[0]?.address ?? null;
  /** True when "All Wallets" is selected and 2+ wallets exist. */
  const isAggregated =
    watchlist.selection.kind === 'all' && activeWallets.length > 1;
  /** Human scope label used by exports and snapshots. */
  const scopeLabel = isAggregated
    ? t('app.scope.allWallets', { count: activeWallets.length })
    : (activeWallets[0]?.label ?? t('app.scope.noWallet'));
  const aggregated = useAggregatedData(
    isAggregated ? activeWallets : [],
    isAggregated,
  );

  const live = useLiveData(activeWallet, {
    connected: isConnected,
    chainId: wagmiChainId,
    refreshIntervalSec: settings.refreshInterval,
  });

  /**
   * Live on-chain history (Blockscout), fetched lazily, only while
   * a surface that shows it is open, so explorer rate limits are
   * never burned in the background. Activity feeds the Activity
   * Log, the token drawer's recent activity, and the export report.
   */
  const walletActivity = useWalletActivity(
    activeWallets,
    view === 'activity' ||
      exportReportOpen ||
      drawer?.kind === 'token' ||
      (view === 'security' && securityTab === 'decoder'),
  );
  const walletNfts = useWalletNfts(
    activeWallets,
    isAggregated,
    view === 'nft',
  );
  const lastConnectedRef = useRef<string | null>(null);

  useEffect(() => {
    if (isConnected && wagmiAddress && lastConnectedRef.current !== wagmiAddress) {
      lastConnectedRef.current = wagmiAddress;
      showToast(
        wagmiChainId
          ? t('app.toast.walletConnectedChain', {
              address: shortenAddress(wagmiAddress),
              chain:
                chainIdToName(wagmiChainId) ??
                t('app.toast.chainFallback', { id: wagmiChainId }),
            })
          : t('app.toast.walletConnected', {
              address: shortenAddress(wagmiAddress),
            }),
        'success',
      );
    }
    if (!isConnected) lastConnectedRef.current = null;
  }, [isConnected, wagmiAddress, wagmiChainId, t]);

  /**
   * One-click revoke send (wagmi/viem): switch to the allowance's
   * chain when needed, writeContract approve(spender, 0), wait for
   * the receipt, then re-read allowances. State is tracked per
   * approval row so one row's pending tx never blocks or mislabels
   * another. Only the connected owner wallet can send, read-only
   * inspection never reaches here (button disabled in ApprovalList,
   * gate re-checked in the handler).
   */
  const { writeContractAsync } = useWriteContract();
  const { switchChainAsync } = useSwitchChain();

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  /** 800ms skeleton transition when switching tabs. */
  useEffect(() => {
    setTabLoading(true);
    const t = window.setTimeout(() => setTabLoading(false), 800);
    return () => window.clearTimeout(t);
  }, [cryptoTab]);

  /** Ctrl+K / Cmd+K opens the command palette from anywhere. */
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent): void {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  /** KPI shimmer: on while a wallet is set but no balance read has landed yet. */
  const balancesPending = isAggregated
    ? aggregated.loading
    : live.nativeBalances === null && live.tokenBalances === null;
  useEffect(() => {
    if (activeWallet === null) {
      setKpiLoading(false);
      return;
    }
    if (!balancesPending) {
      setKpiLoading(false);
      return;
    }
    setKpiLoading(true);
    const t = window.setTimeout(() => setKpiLoading(false), 12000);
    return () => window.clearTimeout(t);
  }, [activeWallet, balancesPending]);

  function showToast(message: string, kind: ToastData['kind'] = 'info'): void {
    setToast({ id: Date.now(), message, kind });
  }

  /** Merged portfolio rows: native balances + ERC-20 watchlist balances. */
  const portfolioRows = useMemo<PortfolioRow[]>(() => {
    if (!activeWallet) return [];
    // Aggregated mode: summed balances across all watched wallets,
    // with per-wallet attribution badges on each row. Alchemy overlay
    // is skipped here, it only covers the connected wallet.
    if (isAggregated) {
      if (!aggregated.native || !aggregated.tokens) return [];
      const rows: PortfolioRow[] = [];
      for (const n of aggregated.native) {
        const chain = chainInfo(n.chain);
        rows.push({
          id: `native-${n.chain}`,
          symbol: chain.nativeSymbol,
          name: t('app.nativeTokenName', { chain: chain.name }),
          chain: n.chain,
          isNative: true,
          balance: Number(formatUnits(n.balance, 18)),
          priceUsd: live.prices?.[chain.nativeSymbol],
          change24h: live.changes?.[chain.nativeSymbol],
          walletBreakdown: n.walletBreakdown.map((h) => ({
            walletAddress: h.walletAddress,
            walletLabel: h.walletLabel,
            balance: Number(formatUnits(h.balance, 18)),
          })),
        });
      }
      for (const t of aggregated.tokens) {
        const isStable = t.token === 'USDT' || t.token === 'USDC';
        const priceSymbol = t.token === 'WETH' ? 'ETH' : t.token;
        rows.push({
          id: `token-${t.token}-${t.chain}`,
          symbol: t.token,
          name:
            t.token === 'WETH'
              ? 'Wrapped Ether'
              : t.token === 'USDT'
                ? 'Tether'
                : t.token === 'USDC'
                  ? 'USD Coin'
                  : t.token,
          chain: t.chain,
          isNative: false,
          balance: Number(formatUnits(t.balance, t.decimals)),
          priceUsd: isStable
            ? (live.prices?.USDT ?? 1)
            : live.prices?.[priceSymbol],
          change24h: isStable
            ? (live.changes?.USDT ?? 0)
            : live.changes?.[priceSymbol],
          contract: t.contractAddress as Address,
          walletBreakdown: t.walletBreakdown.map((h) => ({
            walletAddress: h.walletAddress,
            walletLabel: h.walletLabel,
            balance: Number(formatUnits(h.balance, t.decimals)),
          })),
        });
      }
      return rows;
    }
    const rows: PortfolioRow[] = [];
    for (const b of live.nativeBalances ?? []) {
      const chain = chainInfo(b.chain);
      const symbol = chain.nativeSymbol;
      rows.push({
        id: `native-${b.chain}`,
        symbol,
        name: t('app.nativeTokenName', { chain: chain.name }),
        chain: b.chain,
        isNative: true,
        balance: Number(formatUnits(b.balance, 18)),
        priceUsd: live.prices?.[symbol],
        change24h: live.changes?.[symbol],
      });
    }
    for (const t of live.tokenBalances ?? []) {
      const isStable = t.token === 'USDT' || t.token === 'USDC';
      const priceSymbol = t.token === 'WETH' ? 'ETH' : t.token;
      rows.push({
        id: `token-${t.token}-${t.chain}`,
        symbol: t.token,
        name:
          t.token === 'WETH'
            ? 'Wrapped Ether'
            : t.token === 'USDT'
              ? 'Tether'
              : t.token === 'USDC'
                ? 'USD Coin'
                : t.token,
        chain: t.chain,
        isNative: false,
        balance: Number(formatUnits(t.balance, t.decimals)),
        priceUsd: isStable
          ? (live.prices?.USDT ?? 1)
          : live.prices?.[priceSymbol],
        change24h: isStable
          ? (live.changes?.USDT ?? 0)
          : live.changes?.[priceSymbol],
        contract: t.tokenAddress as Address,
      });
    }
    // Real Alchemy balances (connected wallet + key only): overlay the
    // watchlist rows by contract, keep only tokens with a known price.
    const seenContracts = new Set(
      rows
        .map((r) => r.contract?.toLowerCase())
        .filter((c): c is string => Boolean(c)),
    );
    const alchemyRows = (live.alchemyTokens ?? [])
      .map((t) => {
        const priceUsd = live.prices?.[t.symbol.toUpperCase()];
        return { t, priceUsd };
      })
      .filter(
        (x): x is { t: AlchemyTokenBalance; priceUsd: number } =>
          x.priceUsd !== undefined &&
          !seenContracts.has(x.t.contractAddress.toLowerCase()),
      )
      .map(({ t, priceUsd }) => ({
        id: `alchemy-${t.contractAddress.toLowerCase()}`,
        symbol: t.symbol,
        name: t.name,
        chain: (t.chainId === 1
          ? 'ethereum'
          : t.chainId === 8453
            ? 'base'
            : t.chainId === 42161
              ? 'arbitrum'
              : t.chainId === 137
                ? 'polygon'
                : 'bsc') as ChainId,
        isNative: false,
        balance: Number(formatUnits(t.balance, t.decimals)),
        priceUsd,
        change24h: live.changes?.[t.symbol.toUpperCase()],
        contract: t.contractAddress as Address,
      }))
      .sort((a, b) => b.balance * (b.priceUsd ?? 0) - a.balance * (a.priceUsd ?? 0))
      .slice(0, 12);
    rows.push(...alchemyRows);
    return rows;
  }, [
    activeWallet,
    isAggregated,
    aggregated.native,
    aggregated.tokens,
    live.nativeBalances,
    live.tokenBalances,
    live.alchemyTokens,
    live.prices,
    live.changes,
    t,
  ]);

  /** Null while the first wallet read is still pending. */
  const tableRows =
    activeWallet === null
      ? []
      : isAggregated
        ? aggregated.native === null && aggregated.tokens === null
          ? null
          : portfolioRows
        : live.nativeBalances === null && live.tokenBalances === null
          ? null
          : portfolioRows;

  const portfolioStats = useMemo(() => {
    const valued = portfolioRows.filter(
      (r) => r.priceUsd !== undefined && r.change24h !== undefined,
    );
    const total = roundToCents(
      portfolioRows.reduce(
        (s, r) =>
          s + (r.priceUsd !== undefined ? r.balance * r.priceUsd : 0),
        0,
      ),
    );
    const denom = valued.reduce(
      (s, r) => s + r.balance * (r.priceUsd ?? 0),
      0,
    );
    const weighted = valued.reduce(
      (s, r) => s + r.balance * (r.priceUsd ?? 0) * (r.change24h ?? 0),
      0,
    );
    return {
      total,
      changePct: denom > 0 ? weighted / denom : undefined,
      changeUsd: weighted / 100,
      chainCount: new Set(portfolioRows.map((r) => r.chain)).size,
      hasPrice: portfolioRows.some((r) => r.priceUsd !== undefined),
    };
  }, [portfolioRows]);

  /**
   * Overview APY card, verified, high-TVL pools only, so the card never
   * showcases an extreme outlier APY from a thin or risky pool.
   */
  const bestPool = useMemo(
    () => bestVerifiedApy(live.yields),
    [live.yields],
  );

  /**
   * Top-5 asset allocation by USD value, for the privacy-safe share
   * card, percentages only, no exact balances leave the browser.
   */
  const shareAllocation = useMemo<ShareCardAllocation[]>(() => {
    const bySymbol = new Map<
      string,
      { label: string; value: number; color: string }
    >();
    for (const row of portfolioRows) {
      if (row.priceUsd === undefined) continue;
      const value = row.balance * row.priceUsd;
      if (!(value > 0)) continue;
      const prev = bySymbol.get(row.symbol);
      if (prev) {
        prev.value += value;
      } else {
        bySymbol.set(row.symbol, {
          label: row.symbol,
          value,
          // Token brand color (shared map), the allocation bar and the
          // Holdings dots read the same color, so they cannot drift.
          color: tokenColor(row.symbol, chainInfo(row.chain).color),
        });
      }
    }
    const total = [...bySymbol.values()].reduce((s, x) => s + x.value, 0);
    const top = [...bySymbol.values()]
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
    // Largest-remainder rounding: displayed legend percentages sum
    // to the rounded true total (100.0 when these slices are the
    // whole portfolio), never 100.1.
    const pcts = roundAllocationPcts(
      top.map((x) => (total > 0 ? (x.value / total) * 100 : 0)),
    );
    return top.map((x, i) => ({
      label: x.label,
      pct: pcts[i],
      color: x.color,
    }));
  }, [portfolioRows]);

  /**
   * Top holdings by USD value for the Overview hero list, the full
   * table lives in Crypto & DeFi; this is the quiet top-8 summary.
   */
  const topHoldings = useMemo(
    () =>
      portfolioRows
        .map((r) => ({
          ...r,
          value:
            r.priceUsd !== undefined ? r.balance * r.priceUsd : undefined,
        }))
        .filter((r) => r.value !== undefined)
        .sort((a, b) => (b.value ?? 0) - (a.value ?? 0))
        .slice(0, 8),
    [portfolioRows],
  );

  /**
   * Exactly the rows the hero Holdings list renders (top-8, minus dust
   * when the threshold is on). The summary counter below derives from
   * THIS array, never from portfolioRows, so the "X assets · Y
   * chains" count and the rendered rows can never disagree again.
   * The dust threshold comes from Settings (shared with the
   * PortfolioTable filter); 0 = Off.
   * (Root cause of the old 7-vs-8 mismatch: the counter counted all
   * portfolioRows while Holdings dropped the unpriced Polygon/POL row,
   * DefiLlama no longer serves a price for the legacy
   * coingecko:matic-network id, so the row had no priceUsd. The POL
   * price source is fixed in src/lib/live.ts; the counter derivation
   * is the structural guard.)
   */
  const displayedHoldings = useMemo(
    () =>
      topHoldings.filter(
        (r) =>
          // Zero-balance rows never render or count as assets;
          // they only clutter the list at $0.00.
          r.balance > 0 &&
          (settings.dustThreshold === 0 ||
            (r.value ?? 0) >= settings.dustThreshold),
      ),
    [topHoldings, settings.dustThreshold],
  );

  const holdingCounts = useMemo(
    () => ({
      assets: displayedHoldings.length,
      chains: new Set(displayedHoldings.map((r) => r.chain)).size,
    }),
    [displayedHoldings],
  );

  /**
   * Effective approvals: in aggregated mode the union across all
   * watched wallets (each row tagged with its owner); otherwise the
   * single-wallet live read.
   */
  const effectiveApprovals = isAggregated
    ? aggregated.approvals
    : live.approvals;
  const effectiveApprovalsLive = isAggregated
    ? aggregated.approvals !== null
    : live.approvalsLive;

  /**
   * Drop per-row revoke state for approvals no longer listed (the
   * revoked row drops off after the post-confirm refresh) so a
   * later re-approval of the same pair starts from a clean button.
   * In-flight rows are kept even if a refresh momentarily omits them.
   */
  useEffect(() => {
    if (effectiveApprovals === null) return;
    const listed = new Set(effectiveApprovals.map((a) => a.id));
    setRevokeStates((prev) => {
      const entries = Object.entries(prev).filter(
        ([id, state]) =>
          listed.has(id) ||
          state.status === 'signing' ||
          state.status === 'confirming',
      );
      return entries.length === Object.keys(prev).length
        ? prev
        : Object.fromEntries(entries);
    });
  }, [effectiveApprovals]);

  /** Health score from live approvals: 100 minus penalties. */
  const securityScore = useMemo(() => {
    if (
      !activeWallet ||
      !effectiveApprovalsLive ||
      effectiveApprovals === null
    ) {
      return null;
    }
    let score = 100;
    for (const a of effectiveApprovals) {
      if (a.allowance === 'Unlimited') score -= 20;
      if (a.risk === 'medium') score -= 10;
      if (a.risk === 'high' || a.risk === 'critical') score -= 25;
    }
    return Math.max(0, score);
  }, [activeWallet, effectiveApprovals, effectiveApprovalsLive]);

  /**
   * Approval exposure from real balances and live prices, deduped
   * per token and chain so one balance approved to several
   * unlimited spenders counts once (lib/upgrades). The KPI card
   * reads totalUsd; the Allowances summary reads unlimitedUsd.
   */
  const exposure = useMemo(
    () =>
      effectiveApprovals === null
        ? null
        : computeApprovalExposure(effectiveApprovals, portfolioRows),
    [effectiveApprovals, portfolioRows],
  );
  const approvalExposure =
    exposure === null || effectiveApprovals === null
      ? null
      : { count: effectiveApprovals.length, atRisk: exposure.totalUsd };
  const hygiene =
    exposure === null || effectiveApprovals === null
      ? null
      : walletHygiene(effectiveApprovals, exposure);
  /** Unlimited approvals the connected wallet itself can revoke. */
  const revocableUnlimited = useMemo(
    () =>
      (effectiveApprovals ?? []).filter(
        (a) =>
          a.allowance === 'Unlimited' &&
          revokeGate({
            isConnected,
            connectedAddress: (wagmiAddress as Address | undefined) ?? null,
            ownerAddress: a.walletAddress ?? activeWallet,
            ownerLabel: a.walletLabel,
          }).canRevoke &&
          revokeStates[a.id]?.status !== 'revoked',
      ),
    [effectiveApprovals, isConnected, wagmiAddress, activeWallet, revokeStates],
  );

  /**
   * Chain filter pill data: per-chain USD totals from portfolio
   * rows, plus chains seen only in Activity so their pill still
   * renders above the Activity Log.
   */
  const chainFilterChains = useMemo(
    () =>
      chainTotals(
        portfolioRows,
        (walletActivity.data?.txs ?? []).map((tx) => tx.chain),
      ),
    [portfolioRows, walletActivity.data],
  );
  const filteredHoldings = useMemo(
    () =>
      chainFilter === 'all'
        ? displayedHoldings
        : displayedHoldings.filter((r) => r.chain === chainFilter),
    [displayedHoldings, chainFilter],
  );

  function handleApplyWallet(address: Address): void {
    setWallet(address);
    window.localStorage.setItem('web3hub-wallet', address);
    // A manually applied address is the "connected" source, the
    // switcher follows it so the views stay in sync.
    watchlist.select({ kind: 'connected' });
    setWalletModalOpen(false);
    scrollToTop();
    showToast(
      t('app.toast.activeWallet', { address: shortenAddress(address) }),
      'success',
    );
  }

  function handleDisconnectWallet(): void {
    if (isConnected) disconnect();
    setWallet(null);
    // Clear the shareable wallet parameter right away; the sync
    // effect also clears it once the active wallet settles to null.
    window.history.replaceState(
      null,
      '',
      window.location.pathname +
        withWalletParam(window.location.search, null) +
        window.location.hash,
    );
    window.localStorage.removeItem('web3hub-wallet');
    watchlist.select({ kind: 'connected' });
    setWalletModalOpen(false);
    showToast(t('app.toast.walletDisconnected'));
  }

  /** One-click public-wallet inspection (vitalik.eth, live read-only). */
  function handleInspectPublic(): void {
    handleApplyWallet(PUBLIC_WALLET_ADDRESS);
  }

  /**
   * Quick-inspect bar submit: add the resolved address to the
   * watchlist (ENS label persisted) and select it so its live
   * portfolio loads immediately. Already-saved addresses are just
   * re-selected; a full watchlist refuses honestly and saves nothing.
   */
  function handleQuickInspect(
    address: Address,
    ensName: string | null,
    presetLabel?: string,
  ): QuickInspectResult {
    const plan = planQuickInspect(
      watchlist.entries,
      address,
      MAX_WATCHLIST_ENTRIES,
    );
    if (plan.kind === 'error') {
      return { ok: false, error: plan.error };
    }
    if (plan.kind === 'select-existing') {
      watchlist.select({ kind: 'entry', entryId: plan.entryId });
      scrollToTop();
      return {
        ok: true,
        message: t('app.quickInspect.showingExisting', {
          label: plan.label,
        }),
      };
    }
    const added = watchlist.addEntry(address, presetLabel ?? '', ensName);
    if (!added.ok) {
      return { ok: false, error: added.error };
    }
    watchlist.select({ kind: 'entry', entryId: added.entry.id });
    scrollToTop();
    const displayName = ensName ?? presetLabel;
    return {
      ok: true,
      message: displayName
        ? t('app.quickInspect.inspectingNamed', {
            name: displayName,
            address: shortenAddress(address),
          })
        : t('app.quickInspect.inspecting', {
            address: shortenAddress(address),
          }),
    };
  }

  // Shared quick-inspect state, header search + preset strip.
  const quickInspect = useQuickInspect({
    onInspect: handleQuickInspect,
    isAggregated,
    activeAddresses: activeWallets.map((w) => w.address),
    watchlistEntries: watchlist.entries,
  });

  /**
   * Shareable wallet URL. On first load a ?wallet= or ?address=
   * parameter auto-inspects that wallet (address or ENS, validated
   * through the same resolver as the search bar; invalid values
   * toast and clear). Afterwards the active inspected wallet is
   * synced back to ?wallet= with history.replaceState, preserving
   * the ENS name when that is how the wallet was entered, and the
   * parameter clears on disconnect or in aggregated mode. The
   * pending ref stops the sync effect from wiping the parameter
   * before the initial inspection has run.
   */
  const urlParamPendingRef = useRef(
    typeof window !== 'undefined' &&
      parseWalletParam(window.location.search) !== null,
  );
  const syncWalletUrl = useCallback((value: string | null): void => {
    const next =
      window.location.pathname +
      withWalletParam(window.location.search, value) +
      window.location.hash;
    window.history.replaceState(null, '', next);
  }, []);

  useEffect(() => {
    if (!urlParamPendingRef.current) return;
    const param = parseWalletParam(window.location.search);
    if (param === null) {
      urlParamPendingRef.current = false;
      return;
    }
    let cancelled = false;
    void (async () => {
      const resolved = await resolveAddressInput(param);
      if (cancelled) return;
      urlParamPendingRef.current = false;
      if (!resolved.ok) {
        syncWalletUrl(null);
        showToast(resolved.error);
        return;
      }
      const result = handleQuickInspect(
        resolved.address,
        resolved.ensName,
      );
      if (!result.ok) {
        syncWalletUrl(null);
        showToast(result.error);
        return;
      }
      syncWalletUrl(resolved.ensName ?? resolved.address);
    })();
    return () => {
      cancelled = true;
    };
    // Initial load only; handleQuickInspect reads the first-render
    // watchlist, which is exactly the persisted state to merge with.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeEnsName = activeWallets[0]?.ensName ?? null;
  useEffect(() => {
    if (urlParamPendingRef.current) return;
    if (isAggregated || activeWallet === null) {
      syncWalletUrl(null);
      return;
    }
    syncWalletUrl(activeEnsName ?? activeWallet);
  }, [activeWallet, activeEnsName, isAggregated, syncWalletUrl]);

  /** Earn badge: jump to DeFi Yield & Risk filtered for the token. */
  function handleYieldSuggestion(symbol: string): void {
    setYieldTokenFilter(symbol.toUpperCase());
    setCryptoTab('yields');
    setView('crypto');
  }

  /** Activity Decode action: open the decoder on this tx hash. */
  const decoderNonceRef = useRef(0);
  function handleDecodeTx(hash: string, chain: ChainId): void {
    decoderNonceRef.current += 1;
    setDecoderRequest({ hash, chain, nonce: decoderNonceRef.current });
    setSecurityTab('decoder');
    setView('security');
  }

  /** Manual sync: spin the icon and re-run every live refresh. */
  function handleManualSync(): void {
    if (syncing) return;
    setSyncing(true);
    live.refreshAll();
    window.setTimeout(() => setSyncing(false), 800);
  }

  /** Jump to the Security Scanner's Allowances tab from a KPI card. */
  function handleReviewApprovals(): void {
    setSecurityTab('allowances');
    setView('security');
  }

  /**
   * Shared "Scan Contract" cross-link: switch to Security Scanner
   * -> Contract Scan with the contract pre-filled; the scanner
   * runs the live scan immediately on pickup. The nonce makes
   * repeated clicks re-trigger even for the same address.
   */
  const scanNonceRef = useRef(0);
  const handleScanContract = useCallback(
    (address: string, chain: ChainId): void => {
      scanNonceRef.current += 1;
      setScanRequest({
        address,
        chain,
        nonce: scanNonceRef.current,
      });
      setSecurityTab('scan');
      setView('security');
    },
    [],
  );
  // Scan jumps from within the Security view don't change `view`,
  // so the scroll-reset effect above won't fire, reset here too.
  const handleScanContractFromAnyView = useCallback(
    (address: string, chain: ChainId): void => {
      if (view === 'security') scrollToTop();
      handleScanContract(address, chain);
    },
    [view, handleScanContract, scrollToTop],
  );
  const handleScanRequestConsumed = useCallback((): void => {
    setScanRequest(null);
  }, []);

  /**
   * Returns true only when the revoke confirmed on-chain, so the
   * sequential revoke-all flow can stop at the first rejection.
   */
  async function handleRevokeRequest(
    approval: TokenApproval,
  ): Promise<boolean> {
    const gate = revokeGate({
      isConnected,
      connectedAddress: (wagmiAddress as Address | undefined) ?? null,
      ownerAddress: approval.walletAddress ?? activeWallet,
      ownerLabel: approval.walletLabel,
    });
    if (!gate.canRevoke) {
      showToast(gate.hint);
      return false;
    }
    const current = revokeStates[approval.id];
    if (
      current?.status === 'signing' ||
      current?.status === 'confirming' ||
      current?.status === 'revoked'
    ) {
      return current?.status === 'revoked';
    }
    const watch = findWatch(approval.token, approval.spender);
    if (!watch) {
      showToast(t('app.revoke.notInWatchlist'));
      return false;
    }
    const setRow = (state: RevokeRowState) =>
      setRevokeStates((prev) => ({ ...prev, [approval.id]: state }));
    setRow({ status: 'signing' });
    try {
      const neededChain = CHAIN_ID_NUMBERS[approval.chain];
      if (revokeNeedsChainSwitch(approval, wagmiChainId)) {
        await switchChainAsync({
          chainId: neededChain as 1 | 56 | 8453 | 42161 | 137,
        });
      }
      const hash = await writeContractAsync(
        buildRevokeWriteArgs(approval, watch),
      );
      setRow({ status: 'confirming', hash });
      const receipt = await waitForTransactionReceipt(wagmiConfig, {
        hash,
        chainId: neededChain as 1 | 56 | 8453 | 42161 | 137,
      });
      if (receipt.status !== 'success') {
        throw new Error(REVOKE_REVERTED);
      }
      setRow({ status: 'revoked', hash });
      showToast(
        t('app.toast.revoked', {
          token: approval.token,
          spender: approval.spender,
          hash: `${hash.slice(0, 10)}…${hash.slice(-8)}`,
        }),
        'success',
      );
      // Re-read allowances so the revoked row drops off the list,
      // single-wallet read and, in aggregated mode, the union too
      // (cache-bypassing, so it cannot serve the pre-revoke row).
      live.refreshApprovals();
      if (isAggregated) aggregated.refresh();
      return true;
    } catch (error) {
      const msg =
        error instanceof Error && error.message === REVOKE_REVERTED
          ? t('app.revoke.reverted')
          : revokeErrorMessage(error);
      setRow({ status: 'error', error: msg });
      showToast(msg);
      return false;
    }
  }

  /**
   * Revoke All Unlimited: prompt each unlimited approval the
   * connected wallet owns, one transaction at a time, each
   * confirmed separately in the wallet. Stops at the first
   * rejection or failure. Nothing is ever signed automatically.
   */
  async function handleRevokeAllUnlimited(): Promise<void> {
    if (revokeAllProgress !== null) return;
    const queue = revocableUnlimited;
    if (queue.length === 0) return;
    setRevokeAllProgress({ done: 0, total: queue.length });
    try {
      for (let i = 0; i < queue.length; i += 1) {
        const ok = await handleRevokeRequest(queue[i]);
        if (!ok) break;
        setRevokeAllProgress({ done: i + 1, total: queue.length });
      }
    } finally {
      setRevokeAllProgress(null);
      live.refreshApprovals();
      if (isAggregated) aggregated.refresh();
    }
  }

  function openTokenDrawer(row: PortfolioRow): void {
    setTokenSimAmount('1');
    setDrawer({ kind: 'token', row });
  }

  function openPoolDrawer(pool: YieldPool): void {
    setPoolSimAmount('1000');
    setPoolSimMonths(12);
    setDrawer({ kind: 'pool', pool });
  }

  function openNftDrawer(nft: LiveNft): void {
    setDrawer({ kind: 'nft', nft });
  }

  /**
   * Per-chain explorer links for one wallet address, shared by the
   * single-wallet and aggregate renderings of "History in Explorer".
   */
  function explorerLinksFor(address: Address): ReactNode {
    return CHAINS.filter((c) =>
      ['ethereum', 'bsc', 'base', 'arbitrum', 'polygon'].includes(c.id),
    ).map((c) => (
      <li
        key={c.id}
        className="flex items-center justify-between gap-3 py-3.5"
      >
        <span className="flex items-center gap-2 text-sm font-medium text-ink">
          <i
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: c.color }}
          />
          {c.name}
        </span>
        <a
          href={`${c.explorer}/address/${address}`}
          target="_blank"
          rel="noreferrer"
          className="text-xs font-semibold text-accent hover:underline"
        >
          {t('app.explorer.viewOn', { host: new URL(c.explorer).hostname })}
        </a>
      </li>
    ));
  }

  return (
    <div className="min-h-screen">
      <Backdrop />
      <ScrollProgress />
      <Sidebar
        view={view}
        onNavigate={setView}
        gasFees={live.gas}
        gasLive={live.gasLive}
        gasCached={live.gasCached}
      />

      <div className="app-content relative z-10 lg:pl-56">
        <Topbar
          view={view}
          gasFees={live.gas}
          gasLive={live.gasLive}
          gasCached={live.gasCached}
          prices={live.prices}
          onPriceAlert={(message) => showToast(message, 'success')}
          quickInspect={quickInspect}
          watchlist={{
            entries: watchlist.entries,
            selection: watchlist.selection,
            connectedAddress: (wagmiAddress as Address | undefined) ?? null,
            manualAddress: wallet,
            isConnected,
            onSelect: watchlist.select,
            onAdd: watchlist.addEntry,
            onRemove: watchlist.removeEntry,
            onRename: watchlist.renameEntry,
            onOpenWalletModal: () => setWalletModalOpen(true),
            onOpenSettings: () => setSettingsOpen(true),
          }}
          onWalletClick={() => setWalletModalOpen(true)}
          onOpenPalette={() => setPaletteOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        <main ref={mainRef} className="app-main mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6 lg:pb-14">
          <PillNav view={view} onNavigate={setView} />
          <div className="mb-6 flex flex-wrap items-center gap-2 text-xs text-muted">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                live.live ? 'bg-accent' : 'bg-amber'
              }`}
            />
            <span>
              {live.live
                ? t('app.status.liveUpdated', {
                    time:
                      live.lastUpdated?.toLocaleTimeString(
                        lang === 'id' ? 'id-ID' : 'en-GB',
                      ) ?? '-',
                  })
                : live.pricesCached || live.gasCached
                  ? t('app.status.cached')
                  : t('app.status.waiting')}
            </span>
            {/* Manual-only mode: background polling is off. */}
            {settings.refreshInterval === 0 && live.live && (
              <span className="rounded-full border border-line bg-surface px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-muted">
                {t('app.status.manualRefresh')}
              </span>
            )}
            {/* Manual sync, spins and re-runs every live refresh. */}
            <button
              onClick={handleManualSync}
              disabled={syncing}
              title={t('app.status.refreshNow')}
              aria-label={t('app.status.refreshNow')}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-muted transition-colors duration-150 hover:border-line-strong hover:text-ink disabled:opacity-70"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`}
              />
            </button>
            {/* Gas pill, mobile only; on sm+ it lives in the top header. */}
            <div className="sm:hidden">
              <GasPill
                gasFees={live.gas}
                gasLive={live.gasLive}
                gasCached={live.gasCached}
                prices={live.prices}
                onPriceAlert={(message) => showToast(message, 'success')}
                closeSignal={view}
              />
            </div>
            {/* Active wallet address pill: right on sm+, wraps
                left-aligned on mobile instead of dangling right. */}
            <div className="ml-auto max-sm:ml-0">
              <WalletAddressPill address={activeWallet} />
            </div>
          </div>

          <div key={view} className="anim-view">
          {view === 'overview' && (
            <div className="space-y-4 sm:space-y-5">
              {/* Notable Wallets presets, one click runs the same
                  quick-inspect handler as the header search. */}
              <NotableWalletStrip state={quickInspect} />
              {activeWallet === null && (
                <PublicWalletEmptyState
                  onInspectPublic={handleInspectPublic}
                  onConnect={() => setWalletModalOpen(true)}
                />
              )}
              {/* Serene hero, Net Worth, allocation bar, top holdings. */}
              <section className="bento-card anim-view rounded-xl border border-line bg-surface p-5 sm:p-7">
                <div className="grid items-stretch gap-6 lg:grid-cols-[1fr_minmax(320px,460px)]">
                  <div className="flex min-w-0 flex-col">
                    <p className="text-sm font-semibold tracking-wide text-muted">
                      {t('app.overview.totalNetWorth')}
                    </p>
                    {kpiLoading ? (
                      <>
                        <div className="skeleton-shimmer mt-3 h-11 w-64 rounded-lg" />
                        <div className="skeleton-shimmer mt-3 h-3 w-40 rounded-lg" />
                      </>
                    ) : (
                      <>
                        <p className="mt-2 break-words num text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
                          {activeWallet === null
                            ? '-'
                            : portfolioStats.hasPrice
                              ? mask(formatMoney(portfolioStats.total))
                              : '-'}
                        </p>
                        <p className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
                          <span>
                            {activeWallet === null
                              ? t('app.overview.enterWalletValue')
                              : isAggregated
                                ? t('app.overview.combinedCounts', {
                                    wallets: activeWallets.length,
                                    assets: holdingCounts.assets,
                                    chains: holdingCounts.chains,
                                  })
                                : t('app.overview.counts', {
                                    assets: holdingCounts.assets,
                                    chains: holdingCounts.chains,
                                  })}
                          </span>
                          {portfolioStats.changePct !== undefined && (
                            <span
                              className={`font-mono tabular-nums ${
                                portfolioStats.changePct >= 0
                                  ? 'text-profit'
                                  : 'text-loss'
                              }`}
                            >
                              {mask(formatPct(portfolioStats.changePct))} · 24h
                            </span>
                          )}
                        </p>
                      </>
                    )}
                    {shareAllocation.length > 0 && (
                      <div className="mt-6 max-w-xl">
                        <div className="flex h-2 w-full overflow-hidden rounded-full bg-surface-2">
                          {shareAllocation.map((a) => (
                            <span
                              key={a.label}
                              className="h-full"
                              style={{
                                width: `${a.pct}%`,
                                backgroundColor: a.color,
                              }}
                            />
                          ))}
                        </div>
                        <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1">
                          {shareAllocation.map((a) => (
                            <span
                              key={a.label}
                              className="flex items-center gap-1.5 text-xs text-muted"
                            >
                              <i
                                className="h-2 w-2 rounded-full"
                                style={{
                                  backgroundColor: a.color,
                                }}
                              />
                              {a.label}{' '}
                              <span className="font-mono tabular-nums text-ink-2">
                                {formatDecimalPct(a.pct)}
                              </span>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
                    <button
                      onClick={() => setShareCardOpen(true)}
                      className="flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink transition-colors duration-150 hover:border-line-strong hover:text-ink"
                    >
                      <Share2 className="h-4 w-4 text-accent" />
                      {t('app.exportFlexCard')}
                    </button>
                    <button
                      onClick={() => setExportReportOpen(true)}
                      className="flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink transition-colors duration-150 hover:border-line-strong hover:text-ink"
                    >
                      <Download className="h-4 w-4 text-accent" />
                      {t('app.overview.exportReport')}
                    </button>
                    </div>
                  </div>
                  {activeWallet !== null &&
                    portfolioStats.hasPrice &&
                    portfolioStats.changePct !== undefined && (
                      <PortfolioSparkline
                        total={portfolioStats.total}
                        changePct={portfolioStats.changePct}
                      />
                    )}
                </div>
              </section>

              {activeWallet !== null && displayedHoldings.length > 0 && (
                <section
                  className="bento-card anim-view rounded-xl border border-line bg-surface p-6"
                  style={{ animationDelay: '40ms' }}
                >
                  <div className="mb-1 flex items-center justify-between gap-3">
                    <h2 className="text-sm font-semibold text-ink">
                      {t('app.holdings.title')}
                    </h2>
                    <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-muted">
                      <input
                        type="checkbox"
                        checked={settings.dustThreshold > 0}
                        onChange={(e) =>
                          setDustThreshold(e.target.checked ? 10 : 0)
                        }
                        className="h-4 w-4 accent-[#22D3EE]"
                      />
                      {t('app.holdings.hideDust', {
                        amount: formatMoneyCompact(
                          settings.dustThreshold || 10,
                        ),
                      })}
                    </label>
                  </div>
                  <div className="mt-3">
                    <ChainFilterPills
                      chains={chainFilterChains}
                      value={chainFilter}
                      onChange={setChainFilter}
                    />
                  </div>
                  {filteredHoldings.length === 0 ? (
                    <p className="py-8 text-center text-sm text-muted">
                      {t('features.chainFilter.empty')}
                    </p>
                  ) : (
                  <ul className="divide-y divide-line">
                    {filteredHoldings.map((r) => {
                      const chain = chainInfo(r.chain);
                      const scanTarget = holdingScanTarget(r);
                      return (
                        <li
                          key={r.id}
                          className="group flex items-center gap-2 transition-colors duration-150 hover:bg-ink/[0.04]"
                        >
                          <button
                            onClick={() => openTokenDrawer(r)}
                            aria-label={t('app.holdings.viewDetails', { symbol: r.symbol })}
                            className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-3 px-2 py-4 text-left"
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              <TokenAvatar
                                symbol={r.symbol}
                                chain={r.chain}
                                contract={r.contract}
                                chainColor={chain.color}
                                size={28}
                              />
                                <span className="truncate text-sm font-semibold text-ink">
                                  {r.symbol}
                                </span>
                                <span className="hidden truncate text-xs text-muted sm:inline">
                                  {r.name}
                                </span>
                                <span className="hidden shrink-0 items-center gap-1 rounded-full border border-line bg-bg px-2 py-0.5 text-[10px] font-medium text-muted sm:inline-flex">
                                  <i
                                    className="h-1.5 w-1.5 rounded-full"
                                    style={{
                                      backgroundColor: chain.color,
                                    }}
                                  />
                                  {chain.name}
                                </span>
                                {isAggregated &&
                                  r.walletBreakdown &&
                                  r.walletBreakdown.length > 1 && (
                                    <span className="hidden flex-wrap gap-1 sm:inline-flex">
                                      {r.walletBreakdown
                                        .slice(0, 3)
                                        .map((h) => (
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
                                          {t('app.holdings.more', {
                                            count:
                                              r.walletBreakdown.length - 3,
                                          })}
                                        </span>
                                      )}
                                    </span>
                                  )}
                              </span>
                              <span className="flex shrink-0 items-center gap-1.5">
                                <span className="text-right">
                                  <span className="block font-mono text-sm tabular-nums text-ink">
                                    {r.value !== undefined
                                      ? mask(formatMoney(r.value))
                                      : '-'}
                                  </span>
                                  <span className="block font-mono text-xs tabular-nums text-muted">
                                    {mask(
                                      r.balance.toLocaleString(lang === 'id' ? 'id-ID' : 'en-US', {
                                        maximumFractionDigits: 4,
                                      }),
                                    )}{' '}
                                    {r.symbol}
                                  </span>
                                </span>
                              </span>
                            </button>
                          {!privateMode &&
                            isIdleYieldAsset(r.symbol, r.value) &&
                            (() => {
                              const pool = bestYieldForSymbol(
                                live.yields,
                                r.symbol,
                                r.chain,
                              );
                              return pool ? (
                                <YieldBadge
                                  symbol={r.symbol}
                                  apy={pool.apy}
                                  onClick={() =>
                                    handleYieldSuggestion(r.symbol)
                                  }
                                />
                              ) : null;
                            })()}
                          {scanTarget && (
                            <ScanContractButton
                              className="hover-reveal"
                              title={t('app.holdings.scanContract', {
                                symbol: r.symbol,
                                chain: chain.name,
                              })}
                              onScan={() =>
                                handleScanContractFromAnyView(
                                  scanTarget.address,
                                  scanTarget.chain,
                                )
                              }
                            />
                          )}
                          <ChevronRight className="h-4 w-4 shrink-0 text-faint transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-muted" />
                          </li>
                        );
                      })}
                  </ul>
                  )}
                </section>
              )}

              {activeWallet !== null && (
                <Suspense
                  fallback={
                    <section className="bento-card rounded-xl border border-line bg-surface p-6">
                      <div className="skeleton-shimmer h-[340px] rounded-lg" />
                    </section>
                  }
                >
                  <AllocationTreemap
                    rows={portfolioRows}
                    loading={balancesPending}
                    onSelect={openTokenDrawer}
                  />
                </Suspense>
              )}

              <div
                className="anim-view grid grid-cols-1 items-stretch gap-4 sm:grid-cols-3 sm:gap-5"
                style={{ animationDelay: '80ms' }}
              >
                <KpiCard
                  label={t('app.kpi.change24h')}
                  value={
                    portfolioStats.changePct !== undefined
                      ? mask(formatPct(portfolioStats.changePct))
                      : '-'
                  }
                  sub={
                    portfolioStats.changePct !== undefined
                      ? t('app.kpi.changeIn24h', {
                          amount: mask(
                            formatMoney(portfolioStats.changeUsd),
                          ),
                        })
                      : t('app.kpi.enterWalletChange')
                  }
                  icon={TrendingUp}
                  loading={kpiLoading}
                />
                <KpiCard
                  label={t('app.kpi.topMarketApy')}
                  value={bestPool ? formatDecimalPct(bestPool.apy) : '-'}
                  sub={
                    bestPool
                      ? t('app.kpi.topPool', {
                          protocol: formatProtocolName(bestPool.protocol),
                          pair: bestPool.pair,
                          tvl: formatMoneyCompact(bestPool.tvlUsd),
                          risk: t(
                            bestPool.risk === 'low'
                              ? 'app.riskLevel.low'
                              : bestPool.risk === 'medium'
                                ? 'app.riskLevel.medium'
                                : 'app.riskLevel.high',
                          ),
                        })
                      : live.yields.length === 0
                        ? t('app.kpi.poolDataUnavailable')
                        : t('app.kpi.noVerifiedPools')
                  }
                  icon={Percent}
                  info={t('app.apyInfo')}
                />
                <KpiCard
                  label={t('app.kpi.securityScore')}
                  value={
                    securityScore !== null ? `${securityScore}/100` : '-'
                  }
                  sub={
                    securityScore === null
                      ? activeWallet !== null
                        ? t('app.kpi.checkingApprovals')
                        : t('app.kpi.enterWalletScore')
                      : approvalExposure !== null
                        ? t(
                            approvalExposure.count === 1
                              ? 'app.kpi.approvalsAtRiskOne'
                              : 'app.kpi.approvalsAtRiskMany',
                            {
                              count: approvalExposure.count,
                              amount: mask(
                                formatMoney(approvalExposure.atRisk),
                              ),
                            },
                          )
                        : securityScore >= 80
                          ? t('app.kpi.healthy')
                          : securityScore >= 50
                            ? t('app.kpi.fair')
                            : t('app.kpi.needsAttention')
                  }
                  icon={ShieldCheck}
                  action={
                    activeWallet !== null ? (
                      <button
                        onClick={handleReviewApprovals}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-bg px-3 py-1.5 text-xs font-semibold text-accent transition-colors duration-150 hover:border-accent/50 hover:text-ink"
                      >
                        {t('app.kpi.reviewApprovals')}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    ) : undefined
                  }
                />
              </div>

              <div
                className="anim-view grid items-stretch gap-4 sm:gap-5 xl:grid-cols-[1.55fr_1fr]"
                style={{ animationDelay: '120ms' }}
              >
                <GasTracker
                  fees={live.gas}
                  live={live.gasLive}
                  cached={live.gasCached}
                  pending={live.gasPending}
                />
                <section className="bento-card h-full rounded-2xl border border-line bg-surface p-5 sm:p-7">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-bold text-ink">
                      {t('app.prices.title')}
                    </h2>
                    {live.prices ? (
                      live.pricesCached ? (
                        <Badge variant="amber">{t('app.prices.cachedSource')}</Badge>
                      ) : (
                        <Badge variant="blue">DefiLlama</Badge>
                      )
                    ) : (
                      <Badge variant="blue">{t('app.prices.waiting')}</Badge>
                    )}
                  </div>
                  {live.prices ? (
                    <ul className="space-y-2.5">
                      {(
                        ['BTC', 'ETH', 'BNB', 'SOL', 'USDT', 'ARB'] as const
                      )
                        .filter((s) => live.prices?.[s] !== undefined)
                        .map((s) => {
                          const change = live.changes?.[s];
                          return (
                            <li
                              key={s}
                              className="flex items-center justify-between gap-3 rounded-lg border border-line bg-bg px-4 py-3"
                            >
                              <span className="text-sm font-semibold text-ink">
                                {s}{' '}
                                <span className="text-xs font-normal text-muted">
                                  {COIN_NAMES[s]}
                                </span>
                              </span>
                              <span className="text-right">
                                <span className="block font-mono font-semibold tabular-nums text-ink">
                                  {mask(formatMoney(live.prices?.[s] ?? 0))}
                                </span>
                                <span
                                  className={`block font-mono text-xs tabular-nums ${
                                    change === undefined
                                      ? 'text-muted'
                                      : change >= 0
                                        ? 'text-profit'
                                        : 'text-loss'
                                  }`}
                                >
                                  {change !== undefined
                                    ? t('app.prices.change24h', { change: mask(formatPct(change)) })
                                    : '-'}
                                </span>
                              </span>
                            </li>
                          );
                        })}
                    </ul>
                  ) : (
                    <div className="space-y-2.5">
                      <SkeletonRow />
                      <SkeletonRow />
                      <SkeletonRow />
                    </div>
                  )}
                </section>
              </div>
            </div>
          )}

          {view === 'crypto' && (
            <div className="space-y-6">
              <SegmentedControl
                options={
                  [
                    { id: 'portfolio', label: t('app.crypto.tokenPortfolio') },
                    { id: 'yields', label: t('app.crypto.yieldRisk') },
                  ] as const
                }
                value={cryptoTab}
                onChange={setCryptoTab}
                ariaLabel={t('app.crypto.workspaceAria')}
              />

              {tabLoading ? (
                <section className="bento-card rounded-2xl border border-line bg-surface p-5 sm:p-7">
                  <div className="space-y-2.5">
                    <SkeletonRow />
                    <SkeletonRow />
                    <SkeletonRow />
                  </div>
                </section>
              ) : cryptoTab === 'portfolio' ? (
                <PortfolioTable
                  wallet={activeWallet}
                  rows={tableRows}
                  live={live.prices !== null}
                  risks={live.approvalRisks}
                  onSelect={openTokenDrawer}
                  onConnect={() => setWalletModalOpen(true)}
                  onInspectPublic={handleInspectPublic}
                  onScanContract={handleScanContractFromAnyView}
                  chains={chainFilterChains}
                  chainFilter={chainFilter}
                  onChainFilter={setChainFilter}
                  pools={live.yields}
                  onYieldSuggestion={handleYieldSuggestion}
                />
              ) : (
                <YieldGrid
                  pools={live.yields}
                  live={live.yieldsLive}
                  onSelect={openPoolDrawer}
                  onSimulate={(p) => setSimPool(p)}
                  tokenFilter={yieldTokenFilter}
                  onClearTokenFilter={() => setYieldTokenFilter(null)}
                />
              )}

            </div>
          )}

          {view === 'nft' && (
            <div className="space-y-6">
              <section>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-ink">
                    {t('app.nft.title')}
                  </h2>
                  <Badge variant="blue">{t('app.nft.liveBadge')}</Badge>
                </div>
                {activeWallet === null ? (
                  <PublicWalletEmptyState
                    onInspectPublic={handleInspectPublic}
                    onConnect={() => setWalletModalOpen(true)}
                    title={t('app.nft.emptyTitle')}
                  />
                ) : walletNfts.loading && walletNfts.data === null ? (
                  <NftGridSkeleton />
                ) : walletNfts.data === null ||
                  walletNfts.data.nfts.length === 0 ? (
                  <div className="rounded-lg border border-line bg-surface p-6 text-center">
                    <p className="text-sm font-semibold text-ink">
                      {t('app.nft.noneFound')}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      {t('app.nft.readFrom', {
                        scope: isAggregated
                          ? t('app.nft.acrossWallets')
                          : '',
                      })}
                    </p>
                  </div>
                ) : (
                  <NftGrid
                    items={walletNfts.data.nfts}
                    onSelect={openNftDrawer}
                    showWalletBadges={isAggregated}
                  />
                )}
                {activeWallet !== null && walletNfts.data !== null && (
                  <div className="mt-3 space-y-1 text-xs leading-relaxed text-muted">
                    <p>
                      {t('app.nft.realNote', {
                        showing:
                          walletNfts.data.totalFetched >
                          walletNfts.data.nfts.length
                            ? t('app.nft.showing', {
                                shown: walletNfts.data.nfts.length,
                                total: walletNfts.data.totalFetched,
                              })
                            : '',
                      })}
                    </p>
                    {walletNfts.data.errors.map((e) => (
                      <p key={e.chain}>
                        {t('app.nft.chainLoadError', {
                          chain: chainInfo(e.chain).name,
                          message: e.message,
                        })}
                      </p>
                    ))}
                    {walletNfts.data.unavailable.map((chain) => (
                      <p key={chain}>
                        {t('app.nft.chainUnavailable', {
                          chain: chainInfo(chain).name,
                        })}
                      </p>
                    ))}
                  </div>
                )}
              </section>
              <NftLookup />
            </div>
          )}

          {view === 'security' && (
            <div className="space-y-6">
              <SegmentedControl
                options={
                  [
                    { id: 'scan', label: t('app.security.contractScan') },
                    { id: 'allowances', label: t('app.security.allowances') },
                    { id: 'decoder', label: t('app.security.decoder') },
                  ] as const
                }
                value={securityTab}
                onChange={setSecurityTab}
                ariaLabel={t('app.security.toolsAria')}
              />

              {securityTab === 'scan' && (
                <ContractScanner
                  scanRequest={scanRequest}
                  onScanRequestConsumed={handleScanRequestConsumed}
                />
              )}

              {securityTab === 'allowances' &&
                (activeWallet ? (
                  <ApprovalList
                    approvals={effectiveApprovals}
                    approvalsLive={effectiveApprovalsLive}
                    risks={live.approvalRisks}
                    isConnected={isConnected}
                    connectedAddress={
                      (wagmiAddress as Address | undefined) ?? null
                    }
                    activeAddress={activeWallet}
                    revokeStates={revokeStates}
                    onRevokeRequest={(a) => void handleRevokeRequest(a)}
                    valueAtRiskUsd={exposure?.unlimitedUsd ?? null}
                    hygiene={hygiene}
                    unlimitedCount={exposure?.unlimitedCount ?? 0}
                    revocableUnlimitedCount={revocableUnlimited.length}
                    revokeAllProgress={revokeAllProgress}
                    onRevokeAllUnlimited={() =>
                      void handleRevokeAllUnlimited()
                    }
                  />
                ) : (
                  <PublicWalletEmptyState
                    onInspectPublic={handleInspectPublic}
                    onConnect={() => setWalletModalOpen(true)}
                    title={t('app.security.approvalCheckerTitle')}
                  />
                ))}

              {securityTab === 'decoder' && (
                <CalldataDecoder
                  request={decoderRequest}
                  activityTxs={walletActivity.data?.txs ?? null}
                />
              )}
            </div>
          )}

          {view === 'activity' && (
            <div className="space-y-6">
              {activeWallet === null ? (
                <PublicWalletEmptyState
                  onInspectPublic={handleInspectPublic}
                  onConnect={() => setWalletModalOpen(true)}
                  title={t('app.activity.emptyTitle')}
                />
              ) : (
                <>
                  <ActivityLog
                    activity={walletActivity.data}
                    loading={walletActivity.loading}
                    isAggregated={isAggregated}
                    prices={live.prices}
                    onExportReport={() => setExportReportOpen(true)}
                    onScanContract={handleScanContractFromAnyView}
                    chains={chainFilterChains}
                    chainFilter={chainFilter}
                    onChainFilter={setChainFilter}
                    onDecodeTx={handleDecodeTx}
                  />
              <section className="bento-card rounded-2xl border border-line bg-surface p-5 sm:p-7">
              <h2 className="mb-1 text-base font-semibold text-ink">
                {t('app.activity.historyTitle')}
              </h2>
              <p className="mb-2 text-sm text-muted">
                {t('app.activity.historyBody')}
              </p>
              {isAggregated ? (
                  <div className="space-y-5">
                    {activeWallets.map((w) => (
                      <div key={w.address}>
                        <p className="mb-1 text-sm font-semibold text-ink">
                          {w.label}{' '}
                          <span className="font-mono text-xs font-normal text-muted">
                            {shortenAddress(w.address)}
                          </span>
                        </p>
                        <ul className="divide-y divide-line">
                          {explorerLinksFor(w.address)}
                        </ul>
                      </div>
                    ))}
                  </div>
              ) : (
                <ul className="divide-y divide-line">
                  {explorerLinksFor(activeWallet)}
                </ul>
              )}
              </section>
                </>
              )}
            </div>
          )}
        </div>

          {/* Minimalist studio footer, bottom of the main scroll container.
              Quick-nav reuses view state (the view effect resets scroll
              instantly); re-clicking the active view smooth-scrolls up. */}
          <Footer
            view={view}
            onNavigate={(v) => {
              if (v === view) {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              } else {
                setView(v);
              }
            }}
          />
        </main>
      </div>

      <MobileTabBar view={view} onNavigate={setView} />

      <WalletModal
        open={walletModalOpen}
        current={activeWallet}
        onClose={() => setWalletModalOpen(false)}
        onApply={handleApplyWallet}
        onDisconnect={handleDisconnectWallet}
      />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={(v) => setView(v)}
        onInspect={(address) => {
          handleApplyWallet(address);
          setView('overview');
        }}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenExportReport={() => setExportReportOpen(true)}
      />

      <SettingsDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        watchlist={watchlist}
      />

      <YieldSimulatorDrawer
        pool={simPool}
        open={simPool !== null}
        onClose={() => setSimPool(null)}
      />

      <ShareCardModal
        open={shareCardOpen}
        onClose={() => setShareCardOpen(false)}
        allocation={shareAllocation}
        totalUsd={portfolioStats.hasPrice ? portfolioStats.total : null}
        hasPrice={portfolioStats.hasPrice}
        securityScore={securityScore}
        chainCount={portfolioStats.chainCount}
        walletAddress={activeWallet}
        onNotify={(message, kind) => showToast(message, kind ?? 'info')}
      />

      <ExportReportModal
        open={exportReportOpen}
        onClose={() => setExportReportOpen(false)}
        rows={portfolioRows}
        netWorthUsd={portfolioStats.hasPrice ? portfolioStats.total : null}
        scopeLabel={scopeLabel}
        isAggregated={isAggregated}
        watchlist={watchlist.entries.map((e) => ({
          label: e.label,
          address: e.address,
        }))}
        activity={walletActivity.data?.txs ?? null}
        activityLoading={walletActivity.loading}
        onNotify={(message, kind) => showToast(message, kind ?? 'info')}
      />

      <DetailDrawer
        open={drawer !== null}
        onClose={() => setDrawer(null)}
        size={drawer?.kind === 'token' ? 'lg' : undefined}
        title={
          drawer?.kind === 'token'
            ? `${drawer.row.symbol} · ${drawer.row.name}`
            : drawer?.kind === 'pool'
              ? `${formatProtocolName(drawer.pool.protocol)} · ${drawer.pool.pair}`
              : drawer?.kind === 'nft'
                ? drawer.nft.title
                : t('app.drawer.detail')
        }
      >
        {drawer?.kind === 'token' && (
          <TokenQuickInspector
            key={drawer.row.id}
            row={drawer.row}
            allRows={portfolioRows}
            isAggregated={isAggregated}
            activity={walletActivity.data?.txs ?? null}
            activityLoading={walletActivity.loading}
            activitySource={walletActivity.data?.source}
            simAmount={tokenSimAmount}
            onSimAmountChange={setTokenSimAmount}
          />
        )}

        {drawer?.kind === 'pool' && (
          <div className="space-y-4 text-sm">
            <dl className="space-y-2.5">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">{t('app.drawer.chain')}</dt>
                <dd className="font-medium text-ink">
                  {chainInfo(drawer.pool.chain).name}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">APY</dt>
                <dd className="font-mono font-bold tabular-nums text-profit">
                  {formatDecimalPct(drawer.pool.apy)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">TVL</dt>
                <dd className="font-mono tabular-nums text-ink">
                  {formatMoneyCompact(drawer.pool.tvlUsd)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">{t('app.drawer.risk')}</dt>
                <dd className="font-medium capitalize text-ink">
                  {t(
                    drawer.pool.risk === 'low'
                      ? 'app.riskLevel.low'
                      : drawer.pool.risk === 'medium'
                        ? 'app.riskLevel.medium'
                        : 'app.riskLevel.high',
                  )}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">{t('app.drawer.category')}</dt>
                <dd className="font-medium capitalize text-ink">
                  {t(
                    drawer.pool.category === 'lending'
                      ? 'app.category.lending'
                      : drawer.pool.category === 'lp'
                        ? 'app.category.lp'
                        : drawer.pool.category === 'staking'
                          ? 'app.category.staking'
                          : 'app.category.vault',
                  )}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">{t('app.drawer.audit')}</dt>
                <dd>
                  <Badge variant={poolAuditBadge(drawer.pool, t).variant}>
                    {poolAuditBadge(drawer.pool, t).label}
                  </Badge>
                </dd>
              </div>
            </dl>
            <p className="leading-relaxed text-ink-2">
              {t('app.drawer.auditSummary')}
            </p>
            <div className="rounded-lg border border-line bg-bg p-3.5">
              <label
                htmlFor="drawer-deposit-amount"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-muted"
              >
                {t('app.drawer.stakeSimulation')}
              </label>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm text-muted">$</span>
                <input
                  id="drawer-deposit-amount"
                  value={poolSimAmount}
                  onChange={(e) =>
                    setPoolSimAmount(e.target.value.replace(/[^0-9.]/g, ''))
                  }
                  inputMode="decimal"
                  aria-label={t('app.drawer.depositAmountAria')}
                  className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 font-mono text-sm tabular-nums text-ink focus:border-accent focus:outline-none"
                />
                <select
                  value={poolSimMonths}
                  onChange={(e) =>
                    setPoolSimMonths(Number.parseInt(e.target.value, 10))
                  }
                  aria-label={t('app.drawer.simulationDurationAria')}
                  className="rounded-lg border border-line bg-surface px-2 py-1.5 text-sm text-ink focus:border-accent focus:outline-none"
                >
                  <option value={1}>{t('app.drawer.oneMonth')}</option>
                  <option value={3}>{t('app.drawer.threeMonths')}</option>
                  <option value={6}>{t('app.drawer.sixMonths')}</option>
                  <option value={12}>{t('app.drawer.oneYear')}</option>
                </select>
              </div>
              <p className="mt-2 font-mono text-xs tabular-nums text-ink-2">
                {t('app.drawer.estimatedReturn')}{' '}
                {Number.parseFloat(poolSimAmount) > 0 ? (
                  <b className="text-profit">
                    {formatMoney(
                      (Number.parseFloat(poolSimAmount) *
                        drawer.pool.apy) /
                        100 *
                        (poolSimMonths / 12),
                    )}
                  </b>
                ) : (
                  '-'
                )}{' '}
                {t('app.drawer.apyMayChange')}
              </p>
            </div>
          </div>
        )}

        {drawer?.kind === 'nft' && (
          <div className="space-y-4 text-sm">
            <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg bg-surface-2">
              {drawer.nft.imageUrl ? (
                <img
                  src={drawer.nft.imageUrl}
                  alt={drawer.nft.title}
                  className={`aspect-square h-full w-full object-cover ${
                    isSuspectedSpamNft(drawer.nft)
                      ? 'scale-110 blur-xl'
                      : ''
                  }`}
                />
              ) : (
                <span className="px-4 text-center text-xs text-muted">
                  {t('app.drawer.noArtwork')}
                </span>
              )}
              {isSuspectedSpamNft(drawer.nft) && (
                <span className="absolute left-3 top-3 rounded-full bg-amber px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-black">
                  {t('features.nft.suspectedSpam')}
                </span>
              )}
            </div>
            {isSuspectedSpamNft(drawer.nft) && (
              <p className="rounded-lg border border-amber/40 bg-amber/10 px-3 py-2 text-xs leading-relaxed text-amber">
                {t('features.nft.spamWarning')}
              </p>
            )}
            <p className="leading-relaxed text-ink-2">
              {t('app.drawer.nftNote')}
            </p>
            <dl className="space-y-2.5">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">{t('app.drawer.collection')}</dt>
                <dd className="font-medium text-ink">
                  {drawer.nft.collection}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">{t('app.drawer.chain')}</dt>
                <dd className="font-medium text-ink">
                  {chainInfo(drawer.nft.chain).name}
                </dd>
              </div>
              {isAggregated &&
                drawer.nft.walletAddress &&
                drawer.nft.walletLabel && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">{t('app.drawer.owner')}</dt>
                    <dd className="font-medium text-ink">
                      {drawer.nft.walletLabel} ·{' '}
                      {shortenAddress(drawer.nft.walletAddress)}
                    </dd>
                  </div>
                )}
              <div className="flex justify-between gap-3">
                <dt className="text-muted">{t('app.drawer.tokenId')}</dt>
                <dd className="max-w-[60%] truncate font-mono text-ink">
                  #{drawer.nft.tokenId}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">{t('app.drawer.tokenType')}</dt>
                <dd className="font-mono text-ink">
                  {drawer.nft.tokenType}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">{t('app.drawer.contract')}</dt>
                <dd>
                  <a
                    href={`${chainInfo(drawer.nft.chain).explorer}/token/${drawer.nft.contractAddress}?a=${drawer.nft.tokenId}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono text-accent hover:underline"
                  >
                    {shortenAddress(drawer.nft.contractAddress)}
                  </a>
                </dd>
              </div>
              {drawer.nft.traits.length > 0 && (
                <div>
                  <dt className="mb-1.5 text-muted">{t('app.drawer.traits')}</dt>
                  <dd className="space-y-1.5">
                    {drawer.nft.traits.map((t) => (
                      <p
                        key={t.trait}
                        className="flex justify-between gap-3 rounded-lg border border-line bg-bg px-3 py-2"
                      >
                        <span className="text-muted">{t.trait}</span>
                        <span className="text-ink">{t.value}</span>
                      </p>
                    ))}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        )}
      </DetailDrawer>

      <Toast toast={toast} />
      <QuickInspectToast state={quickInspect} />
    </div>
  );
}
