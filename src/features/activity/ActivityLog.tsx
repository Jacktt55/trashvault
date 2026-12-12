import { useState } from 'react';
import { Download, ExternalLink, FileSearch } from 'lucide-react';
import { chainInfo } from '../../data';
import type { ActivityResult } from '../../lib/blockscout';
import { useLanguage } from '../../i18n/useLanguage';
import type { TranslationKey } from '../../i18n/translations';
import { buildActivityValue } from '../../lib/activityValue';
import { formatDateTime, shortenAddress, timeAgo } from '../../lib/format';
import { usePrivacy } from '../../lib/privacy';
import { useSettings } from '../../lib/settings';
import type { ChainId, LiveTx, LiveTxKind } from '../../types';
import { activityScanTarget } from '../../lib/scanContract';
import ScanContractButton from '../../components/ui/ScanContractButton';
import {
  AddressLabelBadge,
  AddressLabelButton,
} from '../../components/ui/AddressLabel';
import SegmentedControl from '../../components/ui/SegmentedControl';
import ChainFilterPills, {
  type ChainFilter,
} from '../../components/ui/ChainFilterPills';
import type { ChainTotal } from '../../lib/upgrades';
import SkeletonRow from '../../components/ui/SkeletonRow';

const FILTERS = [
  { id: 'all', labelKey: 'common.all' },
  { id: 'transfer', labelKey: 'features.activity.kind.transfer' },
  { id: 'swap', labelKey: 'features.activity.kind.swap' },
  { id: 'approve', labelKey: 'features.activity.kind.approve' },
  { id: 'revoke', labelKey: 'features.activity.kind.revoke' },
  { id: 'mint', labelKey: 'features.activity.kind.mint' },
  { id: 'stake', labelKey: 'features.activity.kind.stake' },
  { id: 'contract', labelKey: 'features.activity.kind.contract' },
] as const satisfies readonly { id: string; labelKey: TranslationKey }[];

type FilterId = (typeof FILTERS)[number]['id'];

const KIND_LABEL_KEY: Record<LiveTxKind, TranslationKey> = {
  transfer: 'features.activity.kind.transfer',
  swap: 'features.activity.kind.swap',
  approve: 'features.activity.kind.approve',
  revoke: 'features.activity.kind.revoke',
  mint: 'features.activity.kind.mint',
  stake: 'features.activity.kind.stake',
  contract: 'features.activity.kind.contract',
};

/** History-source badge keys (lib/blockscout only exposes the enum). */
const SOURCE_LABEL_KEY: Record<
  NonNullable<ActivityResult['source']>,
  TranslationKey
> = {
  blockscout: 'features.activity.sourceBlockscout',
  alchemy: 'features.activity.sourceAlchemy',
  'alchemy+blockscout': 'features.activity.sourceBoth',
};

const STATUS_DOT = {
  success: 'bg-profit',
  pending: 'bg-amber',
  failed: 'bg-loss',
} as const;

const STATUS_LABEL_KEY = {
  success: 'features.activity.status.success',
  pending: 'features.activity.status.pending',
  failed: 'features.activity.status.failed',
} as const satisfies Record<string, TranslationKey>;

interface ActivityLogProps {
  /** Live activity state from useWalletActivity (null = not fetched yet). */
  activity: ActivityResult | null;
  loading: boolean;
  /** Show owning-wallet badges (All Tracked Wallets mode). */
  isAggregated: boolean;
  /** Live USD prices by symbol, for native-value conversion. */
  prices: Record<string, number> | null;
  /** Opens the Export Portfolio Report modal (optional entry point). */
  onExportReport?: () => void;
  /** Cross-link: jump to Contract Scan for the interacted contract. */
  onScanContract: (address: string, chain: ChainId) => void;
  /** Shared chain filter state from App. */
  chains?: readonly ChainTotal[];
  chainFilter?: ChainFilter;
  onChainFilter?: (value: ChainFilter) => void;
  /** Cross-link: open the Pre-Flight decoder on this tx hash. */
  onDecodeTx?: (hash: string, chain: ChainId) => void;
}

/**
 * Live on-chain transaction history for the active wallet(s), read
 * from public Blockscout instances. Every row is a real transaction
 * with an explorer link; chains that cannot be read say so honestly
 * instead of showing invented rows.
 */
export default function ActivityLog({
  activity,
  loading,
  isAggregated,
  prices,
  onExportReport,
  onScanContract,
  chains = [],
  chainFilter = 'all',
  onChainFilter,
  onDecodeTx,
}: ActivityLogProps) {
  const [filter, setFilter] = useState<FilterId>('all');
  const { lang, t } = useLanguage();
  const { mask } = usePrivacy();
  const { formatMoney } = useSettings();

  const txs = activity?.txs ?? [];
  const shown = txs.filter(
    (tx) =>
      (filter === 'all' || tx.kind === filter) &&
      (chainFilter === 'all' || tx.chain === chainFilter),
  );

  /**
   * lib/activityValue composes the value line with English fragments
   * ("Approve unlimited X", "· token amount unavailable", "+2 more").
   * Map those known fragments through t() here, amounts, symbols
   * and signs pass through untouched, and the English keys reproduce
   * the original line exactly.
   */
  function localizeValueLine(line: string): string {
    if (line === 'Token amount unavailable') {
      return t('features.activity.value.tokenAmountUnavailable');
    }
    let out = line.replace(
      ' · token amount unavailable',
      t('features.activity.value.tokenAmountUnavailableSuffix'),
    );
    out = out.replace(/ · \+(\d+) more(?= ·|$)/, (_m, count: string) =>
      t('features.activity.value.moreSuffix', { count }),
    );
    const approveUnlimited = /^Approve unlimited (.+)$/.exec(out);
    if (approveUnlimited) {
      return t('features.activity.value.approveUnlimited', {
        label: approveUnlimited[1],
      });
    }
    const approveAll = /^Approve all (.+)$/.exec(out);
    if (approveAll) {
      return t('features.activity.value.approveAll', {
        label: approveAll[1],
      });
    }
    const revokeAll = /^Revoke all (.+)$/.exec(out);
    if (revokeAll) {
      return t('features.activity.value.revokeAll', {
        label: revokeAll[1],
      });
    }
    const approve = /^Approve (.+)$/.exec(out);
    if (approve) {
      return t('features.activity.value.approve', { rest: approve[1] });
    }
    const revoke = /^Revoke (.+)$/.exec(out);
    if (revoke) {
      return t('features.activity.value.revoke', { rest: revoke[1] });
    }
    return out;
  }

  function valueLine(tx: LiveTx): string {
    return localizeValueLine(
      buildActivityValue(
        tx,
        chainInfo(tx.chain).nativeSymbol,
        prices,
        formatMoney,
      ),
    );
  }

  return (
    <section className="bento-card rounded-2xl border border-line bg-surface p-5 sm:p-7">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-ink">
          {t('features.activity.title')}
        </h2>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted">
            {t(SOURCE_LABEL_KEY[activity?.source ?? 'blockscout'])}
            {loading && activity !== null
              ? t('features.activity.loadingMoreChains')
              : ''}
          </span>
          {onExportReport && (
            <button
              onClick={onExportReport}
              className="flex items-center gap-1.5 rounded-lg border border-line bg-bg px-3 py-1.5 text-xs font-semibold text-ink transition-colors duration-150 hover:border-line-strong hover:text-ink"
            >
              <Download className="h-3.5 w-3.5 text-accent" />
              {t('features.activity.exportReport')}
            </button>
          )}
        </div>
      </div>

      <div className="no-scrollbar mb-2 overflow-x-auto">
        <SegmentedControl
          options={FILTERS.map((f) => ({ id: f.id, label: t(f.labelKey) }))}
          value={filter}
          onChange={setFilter}
          ariaLabel={t('features.activity.filterAria')}
        />
      </div>

      {onChainFilter && (
        <div className="mb-2">
          <ChainFilterPills
            chains={chains}
            value={chainFilter}
            onChange={onChainFilter}
          />
        </div>
      )}

      {loading && activity === null ? (
        <div className="space-y-2.5 py-2">
          <SkeletonRow />
          <SkeletonRow />
          <SkeletonRow />
        </div>
      ) : shown.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted">
          {txs.length === 0
            ? t('features.activity.emptyNone')
            : chainFilter !== 'all'
              ? t('features.chainFilter.empty')
              : t('features.activity.emptyFilter')}
        </p>
      ) : (
        <ul className="divide-y divide-line">
          {shown.map((tx) => {
            const chain = chainInfo(tx.chain);
            const counterparty =
              tx.direction === 'in' ? tx.from : tx.to;
            const scanTarget = activityScanTarget(tx);
            return (
              <li
                key={`${tx.chain}:${tx.hash}`}
                className="group flex items-center gap-3 rounded-xl px-2 py-3 transition-colors duration-150 first:pt-2 last:pb-2 hover:bg-ink/[0.03]"
              >
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${STATUS_DOT[tx.status]}`}
                  title={t(STATUS_LABEL_KEY[tx.status])}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-ink">
                    {t(KIND_LABEL_KEY[tx.kind])}
                    {tx.method && tx.kind !== 'transfer'
                      ? ` · ${tx.method}`
                      : ''}
                  </span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-x-1.5 font-mono text-xs text-muted">
                    <a
                      href={`${chain.explorer}/tx/${tx.hash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-accent hover:underline"
                      title={t('features.activity.viewOnHost', {
                        host: new URL(chain.explorer).hostname,
                      })}
                    >
                      {shortenAddress(tx.hash)}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    <span className="inline-flex items-center gap-1 rounded-full border border-line bg-bg px-1.5 py-0.5 font-sans text-[10px] font-medium">
                      <i
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: chain.color }}
                      />
                      {chain.name}
                    </span>
                    <span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-1">
                      {counterparty ? (
                        <>
                          <span>
                            {t(
                              tx.direction === 'in'
                                ? 'features.activity.fromAddress'
                                : 'features.activity.toAddress',
                              { address: shortenAddress(counterparty) },
                            )}
                          </span>
                          <AddressLabelBadge address={counterparty} />
                          <AddressLabelButton address={counterparty} className="hover-reveal" />
                        </>
                      ) : (
                        <span>{t('features.activity.contractCreation')}</span>
                      )}
                      <span>
                        {' · '}
                        <span title={formatDateTime(tx.timestampIso)}>
                          {timeAgo(tx.timestampIso, lang)}
                        </span>
                      </span>
                    </span>
                    {isAggregated && (
                      <span className="rounded-full border border-line bg-bg px-1.5 py-0.5 font-sans text-[10px] font-medium">
                        {tx.walletLabel} · {shortenAddress(tx.walletAddress)}
                      </span>
                    )}
                  </span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-1 text-right">
                  <span className="block font-mono text-sm tabular-nums text-ink">
                    {mask(valueLine(tx))}
                  </span>
                  <span className="block text-xs text-muted">
                    {t(STATUS_LABEL_KEY[tx.status])}
                  </span>
                  <span className="flex min-h-7 items-center gap-1.5">
                    {onDecodeTx && (
                      <button
                        onClick={() => onDecodeTx(tx.hash, tx.chain)}
                        title={t('features.activity.decodeTitle', {
                          hash: shortenAddress(tx.hash),
                        })}
                        className="hover-reveal inline-flex items-center gap-1 rounded-lg border border-line bg-bg px-2.5 py-1.5 text-xs font-semibold text-ink-2 transition-colors duration-150 hover:border-accent/50 hover:text-ink"
                      >
                        <FileSearch className="h-3.5 w-3.5 text-accent" />
                        {t('features.activity.decode')}
                      </button>
                    )}
                    {scanTarget && (
                    <ScanContractButton
                      className="hover-reveal"
                      title={t('features.activity.scanContractTitle', {
                        address: shortenAddress(scanTarget.address),
                        chain: chain.name,
                      })}
                      onScan={() =>
                        onScanContract(scanTarget.address, scanTarget.chain)
                      }
                    />
                    )}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      )}

      {activity &&
        (activity.errors.length > 0 ||
          activity.unavailable.length > 0 ||
          activity.enrichmentIncomplete.length > 0) && (
        <div className="mt-4 space-y-1 border-t border-line pt-3 text-xs leading-relaxed text-muted">
          {activity.enrichmentIncomplete.map((chain) => (
            <p key={`enrichment-${chain}`}>
              {t('features.activity.enrichmentNote', {
                chain: chainInfo(chain).name,
              })}
            </p>
          ))}
          {activity.errors.map((e) => (
            <p key={e.chain}>
              {t('features.activity.errorNote', {
                chain: chainInfo(e.chain).name,
                message: e.message,
              })}
            </p>
          ))}
          {activity.unavailable.map((chain) => (
            <p key={chain}>
              {t('features.activity.unavailableNote', {
                chain: chainInfo(chain).name,
              })}
            </p>
          ))}
        </div>
      )}
    </section>
  );
}
