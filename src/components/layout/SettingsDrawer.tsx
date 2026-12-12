import { useEffect, useState, type ReactNode } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useLanguage } from '../../i18n/useLanguage';
import type { TranslationKey } from '../../i18n/translations';
import DetailDrawer from './DetailDrawer';
import SegmentedControl from '../ui/SegmentedControl';
import {
  CURRENCIES,
  formatDecimal,
  shortenAddress,
  type BaseCurrency,
} from '../../lib/format';
import {
  useSettings,
  type DustThreshold,
  type RefreshIntervalSec,
} from '../../lib/settings';
import type { UseWatchlist, WatchlistEntry } from '../../lib/watchlist';
import { resolveAddressInput } from '../../lib/ens';
import {
  ADDRESS_LABEL_BADGE_VARIANT,
  deleteAddressLabel,
  useAddressLabels,
  type AddressLabelStatus,
} from '../../lib/addressLabels';
import Badge from '../ui/Badge';

interface SettingsDrawerProps {
  open: boolean;
  onClose: () => void;
  /** The same watchlist state the header switcher reads/writes. */
  watchlist: UseWatchlist;
}

function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <section className="border-b border-line pb-5 last:border-0">
      <h3 className="text-sm font-bold text-ink">{title}</h3>
      {hint && (
        <p className="mt-1 text-xs leading-relaxed text-muted">{hint}</p>
      )}
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}

function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <p className="text-xs font-semibold text-ink-2">{children}</p>
  );
}

/** Address book list: every saved contract label + one-click delete. */
const LABEL_STATUS_KEYS: Record<AddressLabelStatus, TranslationKey> = {
  Safe: 'layout.settings.statusSafe',
  Trusted: 'layout.settings.statusTrusted',
  Watch: 'layout.settings.statusWatch',
  Risky: 'layout.settings.statusRisky',
};

function SavedContractLabels() {
  const { t } = useLanguage();
  const labels = useAddressLabels();
  const entries = Object.entries(labels).sort((a, b) =>
    a[1].label.localeCompare(b[1].label),
  );

  if (entries.length === 0) {
    return (
      <p className="rounded-lg border border-line bg-bg px-3 py-2.5 text-xs text-muted">
        {t('layout.settings.noSavedLabels')}
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {entries.map(([address, saved]) => (
        <div
          key={address}
          className="flex items-center gap-2 rounded-lg border border-line bg-bg px-2.5 py-2"
        >
          <Badge variant={ADDRESS_LABEL_BADGE_VARIANT[saved.status]}>
            {saved.label}
          </Badge>
          <span className="shrink-0 text-[11px] font-medium text-muted">
            {t(LABEL_STATUS_KEYS[saved.status])}
          </span>
          <span
            className="min-w-0 flex-1 truncate font-mono text-xs text-muted"
            title={address}
          >
            {shortenAddress(address)}
          </span>
          <button
            onClick={() => deleteAddressLabel(address)}
            title={t('layout.settings.deleteLabelTitle', {
              label: saved.label,
            })}
            aria-label={t('layout.settings.deleteLabelAria', {
              label: saved.label,
            })}
            className="shrink-0 rounded-lg p-1.5 text-muted transition-colors hover:bg-loss/10 hover:text-loss"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}

/** One watchlist row: editable label, copy + remove. */
function WatchlistRow({
  entry,
  onRename,
  onRemove,
  copied,
  onCopy,
}: {
  entry: WatchlistEntry;
  onRename: (id: string, label: string) => void;
  onRemove: (id: string) => void;
  copied: boolean;
  onCopy: (address: string, id: string) => void;
}) {
  const { t } = useLanguage();
  const [draft, setDraft] = useState(entry.label);
  // No sync effect here: the parent keys each row by `${id}:${label}`,
  // so an external rename remounts the row with a fresh draft.

  return (
    <div className="flex items-center gap-2 rounded-lg border border-line bg-bg px-2.5 py-2">
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => {
          if (draft.trim() !== '' && draft !== entry.label) {
            onRename(entry.id, draft);
          } else {
            setDraft(entry.label);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
        }}
        aria-label={t('layout.settings.labelForAddress', {
          address: entry.address,
        })}
        className="min-w-0 flex-1 rounded-md bg-transparent px-1 py-1 text-sm font-medium text-ink focus:bg-surface focus:outline-none"
      />
      <span className="shrink-0 font-mono text-xs text-muted">
        {entry.ensName && entry.label !== entry.ensName
          ? `${entry.ensName} (${shortenAddress(entry.address)})`
          : entry.ensName
            ? `(${shortenAddress(entry.address)})`
            : shortenAddress(entry.address)}
      </span>
      <button
        onClick={() => void onCopy(entry.address, entry.id)}
        title={
          copied
            ? t('layout.copiedExclaim')
            : t('layout.settings.copyAddressTitle', {
                address: entry.address,
              })
        }
        aria-label={
          copied
            ? t('layout.copiedExclaim')
            : t('layout.settings.copyLabelAria', { label: entry.label })
        }
        className="rounded-lg p-1.5 text-muted transition-colors hover:bg-surface-2 hover:text-ink"
      >
        {copied ? (
          <Check className="h-3.5 w-3.5 text-accent" />
        ) : (
          <Copy className="h-3.5 w-3.5" />
        )}
      </button>
      <button
        onClick={() => onRemove(entry.id)}
        title={t('layout.removeFromWatchlistTitle', {
          label: entry.label,
        })}
        aria-label={t('layout.removeAria', { label: entry.label })}
        className="rounded-lg p-1.5 text-muted transition-colors hover:bg-loss/10 hover:text-loss"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

/**
 * Settings slide-over, right side, max-w-md, backdrop blur, Esc /
 * backdrop click to close. Every control writes straight into the
 * centralized settings context (localStorage), so preferences apply
 * instantly and survive reloads. Labels follow the UI language.
 */
export default function SettingsDrawer({
  open,
  onClose,
  watchlist,
}: SettingsDrawerProps) {
  const { lang, setLang, t } = useLanguage();
  const {
    settings,
    setBaseCurrency,
    setDustThreshold,
    setRefreshInterval,
    applyCustomRpc,
    resetSettings,
    applyCustomRpcUnverified,
    clearRpcError,
    fxRates,
    fxSource,
    fxUpdatedAt,
    rpcStatus,
    rpcChainId,
    rpcError,
    formatMoneyCompact,
  } = useSettings();

  const [rpcInput, setRpcInput] = useState('');
  const [rpcBusy, setRpcBusy] = useState(false);
  /**
   * URL whose probe failed in a way that leaves it possibly usable
   * (network/CORS block, timeout, HTTP 5xx), the drawer offers an
   * "Apply anyway" button for it. Null otherwise.
   */
  const [rpcFailedUrl, setRpcFailedUrl] = useState<string | null>(null);
  const [newAddress, setNewAddress] = useState('');
  const [newLabel, setNewLabel] = useState('');
  const [addError, setAddError] = useState('');
  const [addOk, setAddOk] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [resolving, setResolving] = useState(false);
  const [resetArmed, setResetArmed] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  // Sync the RPC input with the stored URL whenever the drawer opens.
  useEffect(() => {
    if (open) {
      setRpcInput(settings.customRpcUrl ?? '');
      setRpcFailedUrl(null);
      setResetArmed(false);
      setResetDone(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open ]);

  // Esc closes the drawer (DetailDrawer already handles backdrop click).
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent): void {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  // Reset confirmation auto-disarms after 5s.
  useEffect(() => {
    if (!resetArmed) return;
    const t = window.setTimeout(() => setResetArmed(false), 5000);
    return () => window.clearTimeout(t);
  }, [resetArmed]);

  async function handleSaveRpc(): Promise<void> {
    if (rpcBusy) return;
    setRpcBusy(true);
    setRpcFailedUrl(null);
    const res = await applyCustomRpc(rpcInput.trim() === '' ? null : rpcInput);
    setRpcBusy(false);
    if (!res.ok) {
      // Network/CORS blocks, timeouts and HTTP 5xx leave the
      // endpoint possibly usable, offer to apply it anyway (the
      // reads fall back to the defaults if it fails).
      if (res.canApplyAnyway && rpcInput.trim() !== '') {
        setRpcFailedUrl(rpcInput.trim());
      }
    }
    // The result message is rendered from the context RPC state
    // (see rpcDetail below), no second local copy, so the status
    // line and the detail line can never disagree.
  }

  /** Apply a probe-failed URL anyway, clearly marked unverified. */
  function handleApplyRpcAnyway(): void {
    if (rpcBusy || rpcFailedUrl === null) return;
    applyCustomRpcUnverified(rpcFailedUrl);
    setRpcFailedUrl(null);
  }

  async function handleResetRpc(): Promise<void> {
    if (rpcBusy) return;
    setRpcBusy(true);
    await applyCustomRpc(null);
    setRpcBusy(false);
    setRpcInput('');
    setRpcFailedUrl(null);
  }

  async function handleAddWatchlist(): Promise<void> {
    if (resolving) return;
    setResolving(true);
    const resolved = await resolveAddressInput(newAddress);
    setResolving(false);
    if (!resolved.ok) {
      setAddError(resolved.error);
      setAddOk('');
      return;
    }
    const res = watchlist.addEntry(
      resolved.address,
      newLabel,
      resolved.ensName,
    );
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

  async function handleCopy(address: string, id: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(address);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((c) => (c === id ? null : c)), 2000);
    } catch {
      // Clipboard unavailable, the address is still shown in full
      // on hover via the title attribute.
    }
  }

  function handleResetAll(): void {
    if (!resetArmed) {
      setResetArmed(true);
      return;
    }
    resetSettings();
    setResetArmed(false);
    setResetDone(true);
    setRpcInput('');
    setRpcFailedUrl(null);
  }

  const dustValue =
    settings.dustThreshold === 0 ? 'off' : String(settings.dustThreshold);
  const refreshValue =
    settings.refreshInterval === 0
      ? 'manual'
      : String(settings.refreshInterval);

  /**
   * The full RPC status message, rendered exactly once in the detail
   * line below the field. Derived from the persisted context state
   * (rpcStatus / rpcError / rpcChainId), not a second local copy,
   * so it can never disagree with the short indicator next to
   * Reset, and it survives the drawer being reopened. No detail
   * line while testing; the short indicator covers that state.
   */
  const rpcDetail: { kind: 'ok' | 'error' | 'info'; text: string } | null =
    rpcStatus === 'error' && rpcError !== null
      ? { kind: 'error', text: rpcError }
      : rpcStatus === 'ok'
        ? {
            kind: 'ok',
            text: t('layout.settings.rpcConnectedDetail', {
              chainId: rpcChainId ?? '?',
            }),
          }
        : rpcStatus === 'unverified'
          ? {
              kind: 'info',
              text: t('layout.settings.rpcUnverifiedDetail'),
            }
          : rpcStatus === 'default'
            ? { kind: 'info', text: t('layout.settings.rpcDefaultDetail') }
            : null;

  return (
    <DetailDrawer open={open} onClose={onClose} title={t('layout.settings.title')}>
      <div className="space-y-5 text-sm">
        <Section
          title={t('layout.settings.displayTitle')}
          hint={t('layout.settings.displayHint')}
        >
          <div>
            <FieldLabel>{t('common.language')}</FieldLabel>
            <div className="mt-1.5">
              <SegmentedControl
                options={[
                  { id: 'en', label: 'English' },
                  { id: 'id', label: 'Bahasa Indonesia' },
                ]}
                value={lang}
                onChange={setLang}
                ariaLabel={t('common.language')}
              />
            </div>
            <p className="mt-1.5 text-xs text-muted">
              {t('layout.settings.languageHint')}
            </p>
          </div>

          <div>
            <FieldLabel>{t('layout.settings.baseCurrency')}</FieldLabel>
            <div className="mt-1.5">
              <SegmentedControl
                options={CURRENCIES.map((c) => ({
                  id: c.id,
                  label: c.label,
                }))}
                value={settings.baseCurrency}
                onChange={(c: BaseCurrency) => setBaseCurrency(c)}
                ariaLabel={t('layout.settings.baseCurrencyAria')}
              />
            </div>
            <p className="mt-1.5 flex flex-wrap gap-x-1.5 text-xs leading-relaxed text-muted">
              <span>{t('layout.settings.ratesPrefix')}</span>
              {fxSource === 'live' ? (
                <>
                  <span className="whitespace-nowrap">
                    {t('layout.settings.ratesLive')}
                    {fxUpdatedAt !== null &&
                      ` ${t('layout.settings.ratesUpdated', {
                        time: new Date(fxUpdatedAt).toLocaleTimeString(
                          'en-GB',
                          { hour: '2-digit', minute: '2-digit' },
                        ),
                      })}`}
                  </span>
                  <span className="whitespace-nowrap">
                    {`€1 = $${formatDecimal(1 / fxRates.EUR, 2)}`}
                  </span>
                  <span className="whitespace-nowrap">
                    {`Rp1 = $${formatDecimal(1 / fxRates.IDR, 6)}`}
                  </span>
                </>
              ) : (
                <span>{t('layout.settings.ratesFallback')}</span>
              )}
            </p>
          </div>

          <div>
            <FieldLabel>{t('layout.settings.dustLabel')}</FieldLabel>
            <div className="mt-1.5">
              <SegmentedControl
                options={[
                  { id: 'off', label: t('layout.settings.dustOff') },
                  { id: '1', label: `<${formatMoneyCompact(1)}` },
                  { id: '10', label: `<${formatMoneyCompact(10)}` },
                  { id: '50', label: `<${formatMoneyCompact(50)}` },
                ]}
                value={dustValue}
                onChange={(v) =>
                  setDustThreshold(
                    v === 'off' ? 0 : (Number.parseInt(v, 10) as DustThreshold),
                  )
                }
                ariaLabel={t('layout.settings.dustAria')}
              />
            </div>
            <p className="mt-1.5 text-xs text-muted">
              {t('layout.settings.dustHint')}
            </p>
          </div>
        </Section>

        <Section
          title={t('layout.settings.networkTitle')}
          hint={t('layout.settings.networkHint')}
        >
          <div>
            <FieldLabel>{t('layout.settings.refreshLabel')}</FieldLabel>
            <div className="mt-1.5">
              <SegmentedControl
                options={[
                  { id: '15', label: '15s' },
                  { id: '30', label: '30s' },
                  { id: '60', label: '60s' },
                  { id: 'manual', label: t('layout.settings.manualOnly') },
                ]}
                value={refreshValue}
                onChange={(v) =>
                  setRefreshInterval(
                    v === 'manual'
                      ? 0
                      : (Number.parseInt(v, 10) as RefreshIntervalSec),
                  )
                }
                ariaLabel={t('layout.settings.refreshAria')}
              />
            </div>
            <p className="mt-1.5 text-xs text-muted">
              {t('layout.settings.refreshHint')}
            </p>
          </div>

          <div>
            <FieldLabel>{t('layout.settings.rpcLabel')}</FieldLabel>
            <div className="mt-1.5 flex gap-2">
              <input
                value={rpcInput}
                onChange={(e) => {
                  setRpcInput(e.target.value);
                  setRpcFailedUrl(null);
                  // A stale probe error must not survive the user
                  // typing a new URL or emptying the field.
                  if (
                    e.target.value.trim() === '' ||
                    rpcStatus === 'error'
                  ) {
                    clearRpcError();
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void handleSaveRpc();
                }}
                type="url"
                spellCheck={false}
                placeholder="https://eth-mainnet.g.alchemy.com/v2/…"
                aria-label={t('layout.settings.rpcAria')}
                className="min-w-0 flex-1 rounded-lg border border-line bg-bg px-2.5 py-2 font-mono text-xs text-ink placeholder:text-muted focus:border-accent focus:outline-none"
              />
              <button
                onClick={() => void handleSaveRpc()}
                disabled={rpcBusy}
                className="shrink-0 rounded-lg bg-accent px-3 py-2 text-xs font-semibold text-on-accent transition-colors hover:brightness-110 disabled:opacity-60"
              >
                {rpcBusy
                  ? t('layout.settings.testing')
                  : t('layout.settings.saveAndTest')}
              </button>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <button
                onClick={() => void handleResetRpc()}
                disabled={
                  rpcBusy ||
                  (settings.customRpcUrl === null &&
                    rpcInput.trim() === '')
                }
                className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-2 transition-colors hover:border-line-strong hover:text-ink disabled:opacity-50"
              >
                {t('layout.settings.resetDefault')}
              </button>
              {rpcStatus === 'ok' && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-accent">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  {t('layout.settings.connected')}
                </span>
              )}
              {rpcStatus === 'unverified' && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-amber">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  {t('layout.settings.unverified')}
                </span>
              )}
              {rpcStatus === 'testing' && (
                <span className="text-xs text-muted">
                  {t('layout.settings.testing')}
                </span>
              )}
              {rpcStatus === 'error' && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-loss">
                  <span className="h-1.5 w-1.5 rounded-full bg-loss" />
                  {t('layout.settings.error')}
                </span>
              )}
              {rpcStatus === 'default' && (
                <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                  <span className="h-1.5 w-1.5 rounded-full bg-muted" />
                  {t('layout.settings.default')}
                </span>
              )}
            </div>
            {rpcFailedUrl !== null && (
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <button
                  onClick={handleApplyRpcAnyway}
                  disabled={rpcBusy}
                  className="rounded-lg border border-amber/40 bg-amber/10 px-3 py-1.5 text-xs font-semibold text-amber transition-colors hover:border-amber/60 disabled:opacity-50"
                >
                  {t('layout.settings.applyAnyway')}
                </button>
                <span className="text-xs text-muted">
                  {t('layout.settings.applyAnywayHint')}
                </span>
              </div>
            )}
            {rpcDetail !== null && (
              <p
                className={`mt-1.5 text-xs ${
                  rpcDetail.kind === 'error'
                    ? 'text-loss'
                    : rpcDetail.kind === 'ok'
                      ? 'text-accent'
                      : 'text-muted'
                }`}
              >
                {rpcDetail.text}
              </p>
            )}
            <p className="mt-1.5 text-xs text-muted">
              {t('layout.settings.rpcHint')}
            </p>
          </div>
        </Section>

        <Section
          title={t('layout.settings.walletWatchlistTitle')}
          hint={t('layout.settings.walletWatchlistHint')}
        >
          {watchlist.entries.length === 0 ? (
            <p className="rounded-lg border border-line bg-bg px-3 py-2.5 text-xs text-muted">
              {t('layout.settings.noSavedAddresses')}
            </p>
          ) : (
            <div className="space-y-2">
              {watchlist.entries.map((e) => (
                <WatchlistRow
                  key={`${e.id}:${e.label}`}
                  entry={e}
                  onRename={watchlist.renameEntry}
                  onRemove={watchlist.removeEntry}
                  copied={copiedId === e.id}
                  onCopy={handleCopy}
                />
              ))}
            </div>
          )}

          <div>
            <FieldLabel>{t('layout.settings.addWatchlistLabel')}</FieldLabel>
            <div className="mt-1.5 space-y-2">
              <input
                value={newAddress}
                onChange={(e) => {
                  setNewAddress(e.target.value);
                  setAddError('');
                  setAddOk('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void handleAddWatchlist();
                }}
                type="text"
                spellCheck={false}
                placeholder={t('layout.addressPlaceholder')}
                aria-label={t('layout.settings.newAddressAria')}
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
                    if (e.key === 'Enter') void handleAddWatchlist();
                  }}
                  type="text"
                  spellCheck={false}
                  placeholder={t('layout.settings.labelPlaceholder')}
                  aria-label={t('layout.addressLabelAria')}
                  className="min-w-0 flex-1 rounded-lg border border-line bg-bg px-2.5 py-2 text-xs text-ink placeholder:text-muted focus:border-accent focus:outline-none"
                />
                <button
                  onClick={() => void handleAddWatchlist()}
                  className="flex shrink-0 items-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-xs font-semibold text-on-accent transition-colors hover:brightness-110"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {resolving ? t('layout.resolving') : t('layout.add')}
                </button>
              </div>
              {addError !== '' && (
                <p className="text-xs text-loss">{addError}</p>
              )}
              {addOk !== '' && <p className="text-xs text-accent">{addOk}</p>}
            </div>
          </div>
        </Section>

        <Section
          title={t('layout.settings.labelsTitle')}
          hint={t('layout.settings.labelsHint')}
        >
          <SavedContractLabels />
        </Section>

        <section className="rounded-xl border border-loss/30 bg-loss/5 p-4">
          <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
            <AlertTriangle className="h-4 w-4 text-loss" />
            {t('layout.settings.dangerTitle')}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            {t('layout.settings.dangerHint')}
          </p>
          <button
            onClick={handleResetAll}
            className={`mt-3 flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
              resetArmed
                ? 'border-loss bg-loss text-white hover:brightness-110'
                : 'border-loss/50 bg-transparent text-loss hover:bg-loss/10'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {resetArmed
              ? t('layout.settings.resetConfirm')
              : t('layout.settings.resetAll')}
          </button>
          {resetDone && (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-accent">
              <Check className="h-3.5 w-3.5" />
              {t('layout.settings.resetDone')}
            </p>
          )}
        </section>
      </div>
    </DetailDrawer>
  );
}
