import {
  Activity,
  Coins,
  Image as ImageIcon,
  LayoutDashboard,
  ShieldCheck,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { BrandMark, BrandWordmark } from '../ui/BrandMark';
import { chainInfo } from '../../data';
import { formatDecimal } from '../../lib/format';
import { useLanguage } from '../../i18n/useLanguage';
import { VIEWS } from '../../lib/router';
import { useSettings } from '../../lib/settings';
import type { ChainId, GasFee, View } from '../../types';

const VIEW_ICONS: Record<View, LucideIcon> = {
  overview: LayoutDashboard,
  crypto: Coins,
  nft: ImageIcon,
  security: ShieldCheck,
  activity: Activity,
};

interface SidebarProps {
  view: View;
  onNavigate: (view: View) => void;
  /** Live gas rows shared with the Topbar pill, no extra fetching. */
  gasFees?: readonly GasFee[];
  gasLive?: boolean;
  gasCached?: boolean;
}

/** Chains shown in the sidebar gas mini-widget, in display order. */
const SIDEBAR_GAS_CHAINS: readonly ChainId[] = [
  'ethereum',
  'base',
  'arbitrum',
  'polygon',
  'bsc',
];

/**
 * Slim desktop sidebar, monochrome icons + crisp labels, one quiet
 * active pill, live gas mini-widget pinned at the bottom. Wallet
 * switching lives in the Topbar pill.
 */
export default function Sidebar({
  view,
  onNavigate,
  gasFees = [],
  gasLive = false,
  gasCached = false,
}: SidebarProps) {
  const { t } = useLanguage();
  const { formatMoney } = useSettings();
  const gasRows = SIDEBAR_GAS_CHAINS.flatMap((chain) => {
    const fee = gasFees.find((g) => g.chain === chain);
    return fee ? [fee] : [];
  });
  return (
    <aside className="app-sidebar fixed inset-y-0 left-0 z-50 hidden w-56 flex-col border-r border-line bg-bg/90 backdrop-blur-xl lg:flex">
      <div className="flex h-14 flex-none items-center px-5">
        <button
          onClick={() => onNavigate('overview')}
          aria-label="TrashGod Vault"
          className="flex min-w-0 items-center gap-2.5"
        >
          <BrandMark className="h-6 w-6" />
          <BrandWordmark />
        </button>
      </div>

      <nav
        className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
        aria-label={t('layout.nav.mainNavigation')}
      >
        {VIEWS.map((v) => {
          const Icon = VIEW_ICONS[v.id];
          const active = v.id === view;
          return (
            <button
              key={v.id}
              onClick={() => onNavigate(v.id)}
              aria-current={active ? 'page' : undefined}
              className={`sidebar-nav-btn ${active ? 'is-active' : ''} relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
                active
                  ? 'bg-accent/[0.08] text-ink'
                  : 'text-muted hover:bg-surface hover:text-ink'
              }`}
            >
              {active && (
                <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-accent" />
              )}
              <Icon
                className={`h-4.5 w-4.5 shrink-0 ${active ? 'text-ink' : 'text-muted'}`}
              />
              <span>{t(v.labelKey)}</span>
            </button>
          );
        })}
      </nav>

      {/* Live gas mini-widget, reuses the shared gas state so the
          space below the nav carries useful data, no new fetching. */}
      <div className="flex-none px-3 pb-4">
        <div className="rounded-xl border border-line bg-surface p-3.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
              {t('layout.sidebar.liveGas')}
            </p>
            <span className="flex items-center gap-1.5 text-[11px] text-faint">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  gasLive && !gasCached ? 'bg-profit' : 'bg-amber'
                }`}
              />
              {gasLive && !gasCached
                ? t('layout.gas.live')
                : t('layout.gas.cached')}
            </span>
          </div>
          {gasRows.length === 0 ? (
            <p className="mt-3 text-xs text-muted">
              {t('layout.sidebar.gasLoading')}
            </p>
          ) : (
            <ul className="mt-2.5 space-y-2">
              {gasRows.map((fee) => {
                const chain = chainInfo(fee.chain);
                return (
                  <li
                    key={fee.chain}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="flex min-w-0 items-center gap-2 text-muted">
                      <i
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: chain.color }}
                      />
                      <span className="truncate">{chain.name}</span>
                    </span>
                    <span className="shrink-0 font-mono tabular-nums text-ink-2">
                      {fee.gasPriceGwei > 0
                        ? `${formatDecimal(fee.gasPriceGwei, fee.gasPriceGwei < 1 ? 3 : 1)} gwei`
                        : formatMoney(fee.transferUsd)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
          <button
            onClick={() => onNavigate('crypto')}
            className="mt-3 text-xs font-medium text-accent transition-colors duration-150 hover:text-ink"
          >
            {t('layout.sidebar.openGasTracker')}
          </button>
        </div>
      </div>
    </aside>
  );
}

/**
 * Minimal mobile bottom tab bar (h-14), the only navigation on
 * small screens. Five monochrome icons + tiny labels, accent for
 * the active tab.
 */
export function MobileTabBar({
  view,
  onNavigate,
}: {
  view: View;
  onNavigate: (view: View) => void;
}) {
  const { t } = useLanguage();
  return (
    <nav
      className="app-mobile-tabbar fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-bg/92 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
      aria-label={t('layout.nav.mainNavigation')}
    >
      {VIEWS.map((v) => {
        const Icon = VIEW_ICONS[v.id];
        const active = v.id === view;
        return (
          <button
            key={v.id}
            onClick={() => onNavigate(v.id)}
            aria-current={active ? 'page' : undefined}
            className={`flex min-h-14 flex-col items-center justify-center gap-0.5 py-1.5 text-[10px] font-medium transition-colors duration-150 ${
              active ? 'text-accent' : 'text-muted hover:text-ink'
            }`}
          >
            <span
              className={`flex items-center justify-center rounded-full px-3 py-1 transition-colors duration-150 ${
                active ? 'bg-accent/15' : ''
              }`}
            >
              <Icon className="h-5 w-5" />
            </span>
            <span>{t(v.labelKey).split(' ')[0]}</span>
          </button>
        );
      })}
    </nav>
  );
}

/**
 * Light-theme layout (preview B): horizontal pill navigation under
 * the blue gradient header, replacing the dark sidebar. Hidden in
 * dark mode by CSS (.app-pill-nav), same VIEWS + handler, no logic
 * duplicated.
 */
export function PillNav({
  view,
  onNavigate,
}: {
  view: View;
  onNavigate: (view: View) => void;
}) {
  const { t } = useLanguage();
  return (
    <nav className="app-pill-nav" aria-label={t('layout.nav.mainNavigation')}>
      {VIEWS.map((v) => {
        const Icon = VIEW_ICONS[v.id];
        const active = v.id === view;
        return (
          <button
            key={v.id}
            onClick={() => onNavigate(v.id)}
            aria-current={active ? 'page' : undefined}
            className={`app-pill-nav-btn ${active ? 'is-active' : ''}`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{t(v.labelKey)}</span>
          </button>
        );
      })}
    </nav>
  );
}
