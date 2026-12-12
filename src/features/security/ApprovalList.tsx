import { chainInfo } from '../../data';
import { useLanguage } from '../../i18n/useLanguage';
import type { TranslationKey } from '../../i18n/translations';
import { formatDateTime, shortenAddress } from '../../lib/format';
import { findWatch, type ContractRiskResult } from '../../lib/live';
import { revokeGate, type RevokeRowState } from '../../lib/revoke';
import { usePrivacy } from '../../lib/privacy';
import { useSettings } from '../../lib/settings';
import type { HygieneLevel } from '../../lib/upgrades';
import type { Address, TokenApproval } from '../../types';
import Badge from '../../components/ui/Badge';
import {
  AddressLabelBadge,
  AddressLabelButton,
} from '../../components/ui/AddressLabel';
import CopyAddressButton from '../../components/ui/CopyAddressButton';
import SkeletonRow from '../../components/ui/SkeletonRow';
import Tooltip from '../../components/ui/Tooltip';

const RISK_BADGE = {
  low: 'green',
  medium: 'amber',
  high: 'red',
  critical: 'red',
} as const;

const RISK_LABEL_KEY: Record<keyof typeof RISK_BADGE, TranslationKey> = {
  low: 'features.risk.low',
  medium: 'features.risk.medium',
  high: 'features.risk.high',
  critical: 'features.risk.critical',
};

interface ApprovalListProps {
  /** Live allowances; null while the first on-chain read is pending. */
  approvals: readonly TokenApproval[] | null;
  /** True once a live on-chain read has completed (even if empty). */
  approvalsLive: boolean;
  /** GoPlus + Sourcify risk per token contract (lowercase address). */
  risks?: Record<string, ContractRiskResult | null> | null;
  /** True when a real wallet is connected via wagmi (revoke can send). */
  isConnected?: boolean;
  /**
   * Connected wagmi address. In aggregated mode a revoke is only
   * possible when the approval's wallet IS this address, approvals
   * belonging to other watched wallets stay read-only.
   */
  connectedAddress?: Address | null;
  /**
   * Address whose allowances are shown in single-wallet mode, the
   * approval owner when a row carries no aggregated wallet tag.
   */
  activeAddress?: Address | null;
  /** Per-row revoke tx state, keyed by approval id. */
  revokeStates?: Record<string, RevokeRowState>;
  /** One-click revoke: switch chain if needed, then approve(spender, 0). */
  onRevokeRequest: (approval: TokenApproval) => void;
  /** USD exposed to unlimited approvals, deduped per token. */
  valueAtRiskUsd?: number | null;
  hygiene?: HygieneLevel | null;
  unlimitedCount?: number;
  /** Unlimited approvals the connected wallet itself can revoke. */
  revocableUnlimitedCount?: number;
  revokeAllProgress?: { done: number; total: number } | null;
  onRevokeAllUnlimited?: () => void;
}

/**
 * Wallet approval checker, allowances read live on-chain for the
 * visitor's own wallet. Each row shows inline GoPlus (honeypot) and
 * Sourcify (source verification) badges for the token contract.
 * Revoke is one-click: with the connected owner wallet it switches
 * to the allowance's chain if needed and sends approve(spender, 0),
 * with per-row Signing/Confirming/Revoked state. In read-only watch
 * mode (or a connected wallet that is not the owner) the button is
 * disabled with a "Connect wallet to revoke" tooltip.
 */
export default function ApprovalList({
  approvals,
  approvalsLive,
  risks = null,
  isConnected = false,
  connectedAddress = null,
  activeAddress = null,
  revokeStates = {},
  onRevokeRequest,
  valueAtRiskUsd = null,
  hygiene = null,
  unlimitedCount = 0,
  revocableUnlimitedCount = 0,
  revokeAllProgress = null,
  onRevokeAllUnlimited,
}: ApprovalListProps) {
  const { mask } = usePrivacy();
  const { formatMoney } = useSettings();
  const { t } = useLanguage();

  return (
    <section className="rounded-xl border border-line bg-surface p-6">
      <div className="mb-1 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-ink">
          {t('features.security.approvals.title')}
        </h2>
        <span className="flex items-center gap-2">
          {approvalsLive ? (
            <Badge variant="blue">
              {t('features.security.approvals.liveBadge')}
            </Badge>
          ) : (
            <Badge variant="blue">
              {t('features.security.approvals.waitingData')}
            </Badge>
          )}
          <Badge
            variant={
              approvals === null || approvals.length > 0 ? 'amber' : 'green'
            }
          >
            {approvals === null
              ? '…'
              : t('features.security.approvals.activeCount', {
                  count: approvals.length,
                })}
          </Badge>
        </span>
      </div>
      <p className="mb-4 text-sm text-muted">
        {t('features.security.approvals.description')}
      </p>

      {approvals !== null && valueAtRiskUsd !== null && hygiene !== null && (
        <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-lg border border-line bg-bg p-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
              {t('features.security.approvals.valueAtRisk')}
            </p>
            <p className="font-mono text-xl font-bold tabular-nums text-ink">
              {mask(formatMoney(valueAtRiskUsd))}
            </p>
            <p className="mt-0.5 max-w-xs text-xs leading-relaxed text-muted">
              {t('features.security.approvals.valueAtRiskNote')}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
              {t('features.security.approvals.hygiene')}
            </p>
            <p className="mt-1">
              <Badge
                variant={
                  hygiene === 'clean'
                    ? 'green'
                    : hygiene === 'moderate'
                      ? 'amber'
                      : 'red'
                }
              >
                {t(
                  hygiene === 'clean'
                    ? 'features.security.approvals.hygieneClean'
                    : hygiene === 'moderate'
                      ? 'features.security.approvals.hygieneModerate'
                      : 'features.security.approvals.hygieneHighRisk',
                )}
              </Badge>
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted">
              {t('features.security.approvals.hygieneNote')}
            </p>
          </div>
          <div className="ml-auto max-sm:ml-0">
            {revocableUnlimitedCount > 0 && onRevokeAllUnlimited ? (
              <button
                onClick={onRevokeAllUnlimited}
                disabled={revokeAllProgress !== null}
                title={t('features.security.approvals.revokeAllHint')}
                className="rounded-lg border border-loss/40 bg-loss/10 px-4 py-2.5 text-sm font-semibold text-loss transition-colors hover:bg-loss/20 disabled:cursor-wait disabled:opacity-70"
              >
                {revokeAllProgress !== null
                  ? t('features.security.approvals.revokeAllProgress', {
                      done: revokeAllProgress.done,
                      total: revokeAllProgress.total,
                    })
                  : t('features.security.approvals.revokeAllUnlimited', {
                      count: revocableUnlimitedCount,
                    })}
              </button>
            ) : (
              <Tooltip
                text={
                  unlimitedCount === 0
                    ? t('features.security.approvals.revokeAllNone')
                    : t('features.security.approvals.hintConnect')
                }
              >
                <span className="inline-flex">
                  <button
                    disabled
                    aria-label={
                      unlimitedCount === 0
                        ? t('features.security.approvals.revokeAllNone')
                        : t('features.security.approvals.hintConnect')
                    }
                    className="cursor-not-allowed rounded-lg border border-line bg-surface-2 px-4 py-2.5 text-sm font-semibold text-muted opacity-70"
                  >
                    {t('features.security.approvals.revokeAllUnlimited', {
                      count: unlimitedCount,
                    })}
                  </button>
                </span>
              </Tooltip>
            )}
            <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-muted">
              {t('features.security.approvals.revokeAllHint')}
            </p>
          </div>
        </div>
      )}

      {approvals === null ? (
        <div className="space-y-2.5">
          <SkeletonRow />
          <SkeletonRow />
          <SkeletonRow />
        </div>
      ) : approvals.length === 0 ? (
        <div className="rounded-lg border border-line bg-bg p-6 text-center">
          {approvalsLive ? (
            <>
              <p className="text-sm font-semibold text-profit">
                {t('features.security.approvals.emptyClean')}
              </p>
              <p className="mt-1 text-xs text-muted">
                {t('features.security.approvals.emptyCleanNote')}
              </p>
            </>
          ) : (
            <>
              <p className="text-sm font-semibold text-amber">
                {t('features.security.approvals.emptyNotRead')}
              </p>
              <p className="mt-1 text-xs text-muted">
                {t('features.security.approvals.emptyNotReadNote')}
              </p>
            </>
          )}
        </div>
      ) : (
        <ul className="space-y-2.5">
          {approvals.map((a) => {
            const chain = chainInfo(a.chain);
            const watch = findWatch(a.token, a.spender);
            const risk = watch
              ? (risks?.[watch.tokenAddress.toLowerCase()] ?? null)
              : null;
            const honeypot = risk?.goplus?.isHoneypot ?? null;
            // The revoke can only come from the wallet that owns
            // the approval: the aggregated row's wallet, or the
            // active address in single-wallet mode. A connected
            // wallet that is not the owner stays read-only.
            const ownerAddress = a.walletAddress ?? activeAddress;
            const { canRevoke } = revokeGate({
              isConnected,
              connectedAddress,
              ownerAddress,
              ownerLabel: a.walletLabel,
            });
            // Same three cases revokeGate distinguishes, with the
            // hint text localized here (lib/revoke stays English).
            const revokeHint =
              !isConnected || !connectedAddress
                ? t('features.security.approvals.hintConnect')
                : ownerAddress &&
                    connectedAddress.toLowerCase() !==
                      ownerAddress.toLowerCase()
                  ? t('features.security.approvals.hintOwnerMismatch', {
                      owner:
                        a.walletLabel ?? shortenAddress(ownerAddress),
                      ownerAddress: shortenAddress(ownerAddress),
                      connected: shortenAddress(connectedAddress),
                    })
                  : t('features.security.approvals.hintSend');
            const rowState = revokeStates[a.id];
            const rowBusy =
              rowState?.status === 'signing' ||
              rowState?.status === 'confirming';
            const rowLabel =
              rowState?.status === 'signing'
                ? t('features.security.approvals.signing')
                : rowState?.status === 'confirming'
                  ? t('features.security.approvals.confirming')
                  : rowState?.status === 'revoked'
                    ? t('features.security.approvals.revoked')
                    : t('features.security.approvals.revoke');
            return (
              <li
                key={a.id}
                className="rounded-lg border border-line bg-bg p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 font-semibold text-ink">
                      {a.token} → {a.spender}
                      {a.walletLabel && a.walletAddress && (
                        <Badge variant="blue">
                          {a.walletLabel} · {shortenAddress(a.walletAddress)}
                        </Badge>
                      )}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted">
                      <span className="inline-flex items-center gap-1">
                        <i
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: chain.color }}
                        />
                        {chain.name}
                      </span>
                      <span>·</span>
                      <span>
                        {t('features.security.approvals.allowance', {
                          amount: mask(a.allowance),
                        })}
                      </span>
                      <span>·</span>
                      <span>
                        {t('features.security.approvals.lastUsed', {
                          when:
                            a.lastUsed === ''
                              ? t('features.security.approvals.notRecorded')
                              : formatDateTime(a.lastUsed),
                        })}
                      </span>
                    </p>
                    {/* Inline GoPlus / Sourcify risk badges for the token. */}
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {risk === null ? (
                        <Badge variant="muted">
                          {t('features.security.approvals.tokenRiskChecking')}
                        </Badge>
                      ) : (
                        <>
                          <Badge
                            variant={
                              honeypot === true
                                ? 'red'
                                : honeypot === false
                                  ? 'green'
                                  : 'muted'
                            }
                          >
                            {honeypot === true
                              ? t('features.honeypot')
                              : honeypot === false
                                ? t(
                                    'features.security.approvals.notHoneypotGoplus',
                                  )
                                : t(
                                    'features.security.approvals.honeypotUnknown',
                                  )}
                          </Badge>
                          <Badge
                            variant={risk.verified ? 'green' : 'amber'}
                          >
                            {risk.verified
                              ? t('features.sourceVerified')
                              : t('features.sourceNotVerified')}
                          </Badge>
                          {risk.goplus?.buyTax !== null &&
                            risk.goplus?.buyTax !== undefined && (
                              <Badge variant="muted">
                                {t('features.security.approvals.buyTax', {
                                  tax: risk.goplus.buyTax,
                                })}
                              </Badge>
                            )}
                        </>
                      )}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <CopyAddressButton address={a.spenderAddress} />
                      <AddressLabelBadge address={a.spenderAddress} />
                      <AddressLabelButton
                        address={a.spenderAddress}
                        suggestedLabel={a.spender}
                      />
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge variant={RISK_BADGE[a.risk]}>
                      {t(RISK_LABEL_KEY[a.risk])}
                    </Badge>
                    {canRevoke ? (
                      <button
                        onClick={() => onRevokeRequest(a)}
                        disabled={rowBusy || rowState?.status === 'revoked'}
                        title={
                          rowState?.status === 'error'
                            ? rowState.error
                            : revokeHint
                        }
                        className={
                          rowState?.status === 'revoked'
                            ? 'cursor-default rounded-lg border border-profit/40 bg-profit/10 px-3 py-1.5 text-xs font-semibold text-profit'
                            : 'rounded-lg border border-loss/40 bg-loss/10 px-3 py-1.5 text-xs font-semibold text-loss transition-colors hover:bg-loss/20 disabled:cursor-wait disabled:opacity-70'
                        }
                      >
                        {rowLabel}
                      </button>
                    ) : (
                      <Tooltip text={revokeHint}>
                        <span className="inline-flex">
                          <button
                            disabled
                            aria-label={revokeHint}
                            className="cursor-not-allowed rounded-lg border border-line bg-surface-2 px-3 py-1.5 text-xs font-semibold text-muted opacity-70"
                          >
                            {t('features.security.approvals.revoke')}
                          </button>
                        </span>
                      </Tooltip>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
