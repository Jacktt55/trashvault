import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Layers,
  Pencil,
  Plus,
  Settings,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import { useLanguage } from '../../i18n/useLanguage';
import {
  isTruncatedAddressLabel,
  shortenAddress,
} from '../../lib/format';
import { resolveAddressInput } from '../../lib/ens';
import type {
  AddEntryResult,
  WatchlistEntry,
  WatchlistSelection,
} from '../../lib/watchlist';
import type { Address } from '../../types';

export interface WalletSwitcherProps {
  entries: WatchlistEntry[];
  selection: WatchlistSelection;
  /** wagmi connected address, null when no wallet is connected. */
  connectedAddress: Address | null;
  /** Manual address typed in the Wallet modal, null when none. */
  manualAddress: Address | null;
  isConnected: boolean;
  onSelect: (selection: WatchlistSelection) => void;
  onAdd: (address: string, label: string, ensName?: string | null) => AddEntryResult;
  onRemove: (id: string) => void;
  onRename: (id: string, label: string) => void;
  /** Opens the Connect Wallet modal. */
  onOpenWalletModal: () => void;
  /** Opens the Settings drawer (Watchlist Manager section). */
  onOpenSettings: () => void;
}

/**
 * Compact wallet switcher pill in the top header. One click switches
 * between the connected browser wallet, any saved watchlist address
 * (with rename / delete), and the aggregated "All Wallets" mode,
 * plus a quick inline form to add a new address + label.
 */
export default function WalletSwitcher({
  closeSignal,
  entries,
  selection,
  connectedAddress,
  manualAddress,
  isConnected,
  onSelect,
  onAdd,
  onRemove,
  onRename,
  onOpenWalletModal,
  onOpenSettings,
}: WalletSwitcherProps & { closeSignal?: unknown }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [newAddress, setNewAddress] = useState('');
  const [newLabel, setNewLabel] = useState('');
  const [addError, setAddError] = useState('');
  const [addOk, setAddOk] = useState('');
  const [resolving, setResolving] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const panelRef = useRef<HTMLDivElement>(null);
  /** Add-address input, the bottom quick action scrolls to + focuses it. */
  const addInputRef = useRef<HTMLInputElement>(null);

  // Auto-close on sidebar navigation (render-adjust pattern).
  const [prevCloseSignal, setPrevCloseSignal] = useState(closeSignal);
  if (prevCloseSignal !== closeSignal) {
    setPrevCloseSignal(closeSignal);
    setOpen(false);
  }

  // Close on Escape.
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent): void {
      if (e.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open ]);

  const totalWallets =
    new Set(
      [
        connectedAddress,
        manualAddress,
        ...entries.map((e) => e.address),
      ]
        .filter((a): a is Address => a !== null)
        .map((a) => a.toLowerCase()),
    ).size;

  const selectedEntry =
    selection.kind === 'entry'
      ? (entries.find((e) => e.id === selection.entryId) ?? null)
      : null;

  const entryForAddr = (a: Address | null) =>
    a
      ? entries.find((e) => e.address.toLowerCase() === a.toLowerCase())
      : undefined;
  const pillLabel =
    selection.kind === 'all'
      ? t('layout.switcher.allTracked')
      : selectedEntry
        ? selectedEntry.label
        : connectedAddress
          ? (entryForAddr(connectedAddress)?.label ??
            t('layout.switcher.connectedWallet'))
          : manualAddress
            ? (entryForAddr(manualAddress)?.label ??
              t('layout.switcher.manualWallet'))
            : t('layout.connectWallet');

  const rawPillAddress =
    selection.kind === 'all'
      ? t(
          totalWallets === 1
            ? 'layout.switcher.walletCountOne'
            : 'layout.switcher.walletCountMany',
          { count: totalWallets },
        )
      : selectedEntry
        ? shortenAddress(selectedEntry.address)
        : connectedAddress
          ? shortenAddress(connectedAddress)
          : manualAddress
            ? shortenAddress(manualAddress)
            : null;
  // Entries added without a custom label carry their shortened
  // address as the label, don't render the same address twice.
  // Older entries use a wider truncation (8…6) than the current
  // 6…4 standard, so compare by address, not by exact string.
  const pillFullAddress =
    selection.kind === 'all'
      ? null
      : (selectedEntry?.address ??
        connectedAddress ??
        manualAddress ??
        null);
  const pillAddress =
    rawPillAddress &&
    pillLabel !== rawPillAddress &&
    !(
      pillFullAddress &&
      isTruncatedAddressLabel(pillLabel, pillFullAddress)
    )
      ? rawPillAddress
      : null;

  const isActive = (kind: WatchlistSelection['kind'], id?: string): boolean => {
    if (selection.kind !== kind) return false;
    if (kind === 'entry') return selectedEntry?.id === id;
    return true;
  };

  async function handleAdd(): Promise<void> {
    if (resolving) return;
    setResolving(true);
    const resolved = await resolveAddressInput(newAddress);
    setResolving(false);
    if (!resolved.ok) {
      setAddError(resolved.error);
      setAddOk('');
      return;
    }
    const res = onAdd(resolved.address, newLabel, resolved.ensName);
    if (!res.ok) {
      setAddError(res.error);
      setAddOk('');
      return;
    }
    setAddError('');
    setAddOk(t('layout.addedToWatchlist', { label: res.entry.label }));
    setNewAddress('');
    setNewLabel('');
  }

  function commitRename(id: string): void {
    if (renameValue.trim() !== '') onRename(id, renameValue);
    setRenamingId(null);
  }

  return (
    <div ref={panelRef} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="true"
        aria-expanded={open}
        title={t('layout.switcher.switchTitle')}
        className="flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-line bg-surface py-1.5 pl-3 pr-2.5 font-mono text-xs text-ink-2 transition-colors hover:border-accent/50"
      >
        {selection.kind === 'all' ? (
          <Layers className="h-3.5 w-3.5 shrink-0 text-accent-2" />
        ) : (
          <span className="h-2 w-2 shrink-0 rounded-full bg-accent" />
        )}
        <span className="hidden max-w-[110px] shrink-0 truncate whitespace-nowrap font-sans font-semibold sm:inline">
          {pillLabel}
        </span>
        {pillAddress && (
          <span className="hidden shrink-0 whitespace-nowrap text-muted md:inline">{pillAddress}</span>
        )}
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-muted transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <>
          <button
            aria-label={t('layout.switcher.closePicker')}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 cursor-default bg-black/40"
          />
          <div className="anim-fade absolute right-0 z-50 mt-2 w-[320px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-line bg-surface-solid shadow-2xl shadow-black/60">
            <div className="border-b border-line px-4 py-3">
              <p className="text-sm font-bold text-ink">
                {t('layout.switcher.activeWallet')}
              </p>
              <p className="text-xs text-muted">
                {t('layout.switcher.activeWalletHint')}
              </p>
            </div>

            <div className="max-h-[50vh] overflow-y-auto p-2">
              {/* All Tracked Wallets (aggregated), first option, only when 2+ wallets exist */}
              {totalWallets >= 2 && (
                <button
                  onClick={() => {
                    onSelect({ kind: 'all' });
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-surface-2 ${
                    isActive('all') ? 'bg-accent/10' : ''
                  }`}
                >
                  <Layers className="h-4 w-4 shrink-0 text-accent-2" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink">
                      {t(
                        totalWallets === 1
                          ? 'layout.switcher.allTrackedCountOne'
                          : 'layout.switcher.allTrackedCountMany',
                        { count: totalWallets },
                      )}
                      {isActive('all') && (
                        <span className="ml-2 text-[10px] font-bold uppercase text-accent-2">
                          {t('layout.switcher.active')}
                        </span>
                      )}
                    </span>
                    <span className="block truncate text-xs text-muted">
                      {t('layout.switcher.combinedDesc', {
                        count: totalWallets,
                      })}
                    </span>
                  </span>
                  {isActive('all') && (
                    <Check className="h-4 w-4 shrink-0 text-accent" />
                  )}
                </button>
              )}

              {/* Connected browser wallet */}
              {isConnected && connectedAddress ? (
                <button
                  onClick={() => {
                    onSelect({ kind: 'connected' });
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-surface-2 ${
                    isActive('connected') ? 'bg-accent/10' : ''
                  }`}
                >
                  <Wallet className="h-4 w-4 shrink-0 text-accent" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink">
                      {t('layout.switcher.connectedWallet')}
                      {isActive('connected') && (
                        <span className="ml-2 text-[10px] font-bold uppercase text-accent-2">
                          {t('layout.switcher.active')}
                        </span>
                      )}
                    </span>
                    <span className="block truncate font-mono text-xs text-muted">
                      {shortenAddress(connectedAddress)}
                    </span>
                  </span>
                  {isActive('connected') && (
                    <Check className="h-4 w-4 shrink-0 text-accent" />
                  )}
                </button>
              ) : (
                <button
                  onClick={() => {
                    setOpen(false);
                    onOpenWalletModal();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-surface-2"
                >
                  <Wallet className="h-4 w-4 shrink-0 text-accent-2" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink">
                      {t('layout.switcher.connectBrowserWallet')}
                    </span>
                    <span className="block truncate text-xs text-muted">
                      {t('layout.switcher.metaMaskHint')}
                    </span>
                  </span>
                </button>
              )}

              {/* Saved watchlist addresses */}
              {entries.length > 0 && (
                <>
                  <p className="px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wide text-muted">
                    {t('layout.switcher.watchlistCount', {
                      count: entries.length,
                    })}
                  </p>
                  {entries.map((e) => {
                    const active = isActive('entry', e.id);
                    return (
                      <div
                        key={e.id}
                        className={`flex items-center gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-surface-2 ${
                          active ? 'bg-accent/10' : ''
                        }`}
                      >
                        <button
                          onClick={() => {
                            onSelect({ kind: 'entry', entryId: e.id });
                            setOpen(false);
                          }}
                          className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-1 py-1 text-left"
                        >
                          <Wallet className="h-4 w-4 shrink-0 text-muted" />
                          <span className="min-w-0 flex-1">
                            {renamingId === e.id ? (
                              <span
                                className="block"
                                onClick={(ev) => ev.stopPropagation()}
                              >
                                <input
                                  value={renameValue}
                                  autoFocus
                                  onChange={(ev) =>
                                    setRenameValue(ev.target.value)
                                  }
                                  onKeyDown={(ev) => {
                                    if (ev.key === 'Enter')
                                      commitRename(e.id);
                                    if (ev.key === 'Escape')
                                      setRenamingId(null);
                                  }}
                                  onBlur={() => commitRename(e.id)}
                                  aria-label={t('layout.switcher.newNameAria')}
                                  className="w-full rounded-md border border-line bg-bg px-2 py-1 text-sm text-ink focus:border-accent focus:outline-none"
                                />
                              </span>
                            ) : (
                              <span className="block truncate text-sm font-semibold text-ink">
                                {e.label}
                                {active && (
                                  <span className="ml-2 text-[10px] font-bold uppercase text-accent-2">
                                    {t('layout.switcher.active')}
                                  </span>
                                )}
                              </span>
                            )}
                            <span className="block truncate font-mono text-xs text-muted">
                              {e.ensName && e.label !== e.ensName
                                ? `${e.ensName} · ${shortenAddress(e.address)}`
                                : shortenAddress(e.address)}
                            </span>
                          </span>
                          {active && (
                            <Check className="h-4 w-4 shrink-0 text-accent" />
                          )}
                        </button>
                        <span className="flex shrink-0 items-center">
                          <button
                            onClick={() => {
                              setRenameValue(e.label);
                              setRenamingId(e.id);
                            }}
                            title={t('layout.switcher.renameTitle', {
                              label: e.label,
                            })}
                            aria-label={t('layout.switcher.renameAria', {
                              label: e.label,
                            })}
                            className="rounded-lg p-1.5 text-muted transition-colors hover:bg-surface hover:text-ink"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => onRemove(e.id)}
                            title={t('layout.removeFromWatchlistTitle', {
                              label: e.label,
                            })}
                            aria-label={t('layout.removeAria', {
                              label: e.label,
                            })}
                            className="rounded-lg p-1.5 text-muted transition-colors hover:bg-loss/10 hover:text-loss"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </span>
                      </div>
                    );
                  })}
                </>
              )}

              {/* Quick add form */}
              <div className="mt-2 border-t border-line px-3 pb-1 pt-3">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted">
                  {t('layout.switcher.addToWatchlist')}
                </p>
                <div className="space-y-2">
                  <input
                    ref={addInputRef}
                    value={newAddress}
                    onChange={(e) => {
                      setNewAddress(e.target.value);
                      setAddError('');
                      setAddOk('');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') void handleAdd();
                    }}
                    type="text"
                    spellCheck={false}
                    placeholder={t('layout.addressPlaceholder')}
                    aria-label={t('layout.switcher.newAddressAria')}
                    className="w-full rounded-lg border border-line bg-bg px-2.5 py-2 font-mono text-xs text-ink placeholder:text-muted focus:border-accent focus:outline-none"
                  />
                  <div className="flex gap-2">
                    <input
                      value={newLabel}
                      onChange={(e) => {
                        setNewLabel(e.target.value);
                        setAddError('');
                        setAddOk('');
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAdd();
                      }}
                      type="text"
                      spellCheck={false}
                      placeholder={t('layout.switcher.labelPlaceholder')}
                      aria-label={t('layout.addressLabelAria')}
                      className="min-w-0 flex-1 rounded-lg border border-line bg-bg px-2.5 py-2 text-xs text-ink placeholder:text-muted focus:border-accent focus:outline-none"
                    />
                    <button
                      onClick={() => void handleAdd()}
                      className="flex shrink-0 items-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-xs font-semibold text-on-accent transition-colors hover:brightness-110"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {resolving ? t('layout.resolving') : t('layout.add')}
                    </button>
                  </div>
                  {addError !== '' && (
                    <p className="text-xs text-loss">{addError}</p>
                  )}
                  {addOk !== '' && (
                    <p className="text-xs text-accent">{addOk}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Quick action, jumps to the add-address form above. */}
            <button
              onClick={() => {
                addInputRef.current?.scrollIntoView({
                  block: 'nearest',
                  behavior: 'smooth',
                });
                addInputRef.current?.focus({ preventScroll: true });
              }}
              className="flex w-full items-center justify-center gap-1.5 border-t border-line px-4 py-2.5 text-xs font-semibold text-accent transition-colors hover:bg-surface-2"
            >
              <Plus className="h-3.5 w-3.5" />
              {t('layout.switcher.watchAddAddress')}
            </button>

            {/* Manage Watchlist, opens the Settings drawer. */}
            <button
              onClick={() => {
                setOpen(false);
                onOpenSettings();
              }}
              className="flex w-full items-center justify-center gap-1.5 border-t border-line px-4 py-2.5 text-xs font-semibold text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
            >
              <Settings className="h-3.5 w-3.5" />
              {t('layout.switcher.manageWatchlist')}
            </button>

            <div className="flex items-center justify-between border-t border-line px-4 py-2.5">
              <button
                onClick={() => {
                  setOpen(false);
                  onOpenWalletModal();
                }}
                className="text-xs font-semibold text-accent hover:underline"
              >
                {t('layout.switcher.openConnectWallet')}
              </button>
              <button
                onClick={() => setOpen(false)}
                aria-label={t('common.close')}
                className="rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
