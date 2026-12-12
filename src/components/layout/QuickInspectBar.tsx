import { useEffect } from 'react';
import { CheckCircle2, Loader2, Search, ShieldCheck, X } from 'lucide-react';
import { useLanguage } from '../../i18n/useLanguage';
import { NOTABLE_WALLETS } from '../../lib/notableWallets';
import type { QuickInspectState } from '../../hooks/useQuickInspect';
import Badge from '../ui/Badge';

/** Read-only trust pill shown next to the header search / presets. */
export function ReadOnlyTrustPill({ className = '' }: { className?: string }) {
  const { t } = useLanguage();
  return (
    <Badge variant="blue" className={`shrink-0 ${className}`}>
      <ShieldCheck className="h-3 w-3" />
      {t('layout.readOnlyBadge')}
    </Badge>
  );
}

/**
 * Sleek centered header search: paste any 0x/.eth and press Enter
 * (or Inspect) to load its live portfolio, no Connect modal, no
 * wallet, no signature. The Ctrl+K shortcut lives inside the bar
 * as a clickable kbd chip opening the command palette.
 * Error/success feedback renders as a dismissible auto-hiding
 * toast (QuickInspectToast), never squeezed inside the bar and
 * never inflating the sticky header.
 */
export function QuickInspectSearch({
  state,
  onOpenPalette,
}: {
  state: QuickInspectState;
  onOpenPalette: () => void;
}) {
  const { t } = useLanguage();
  const { input, resolving, resolvingKey } = state;
  return (
    <div className="relative min-w-0 flex-1">
      <form
        onSubmit={state.handleSubmit}
        role="search"
        aria-label={t('layout.quickInspect.searchAria')}
        className="flex items-center gap-2"
      >
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 shrink-0 -translate-y-1/2 text-muted" />
          <input
            value={input}
            onChange={(e) => state.handleInputChange(e.target.value)}
            placeholder={t('layout.quickInspect.placeholder')}
            aria-label={t('layout.quickInspect.inputAria')}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            disabled={resolving}
            className="min-h-10 w-full rounded-xl border border-line bg-surface py-2 pl-9 pr-3 font-mono text-sm text-ink placeholder:font-sans placeholder:text-[13px] placeholder:text-muted transition-colors duration-150 focus:border-accent/60 focus:outline-none disabled:opacity-60 xl:pr-16"
          />
          <button
            type="button"
            onClick={onOpenPalette}
            title={t('layout.quickInspect.quickCommandsTitle')}
            aria-label={t('layout.quickInspect.openQuickCommands')}
            className="absolute right-2 top-1/2 hidden shrink-0 -translate-y-1/2 items-center gap-1 whitespace-nowrap rounded-md border border-line bg-bg px-1.5 py-0.5 font-mono text-[10px] text-muted transition-colors duration-150 hover:border-accent/50 hover:text-ink xl:flex"
          >
            Ctrl K
          </button>
        </div>
        <button
          type="submit"
          disabled={resolving || input.trim() === ''}
          className="flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-accent px-3.5 text-sm font-semibold text-on-accent transition duration-150 hover:brightness-110 disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-muted disabled:ring-1 disabled:ring-inset disabled:ring-line-strong sm:px-4"
        >
          {resolvingKey === 'form' ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="hidden sm:inline">{t('layout.resolving')}</span>
            </>
          ) : (
            t('layout.quickInspect.inspect')
          )}
        </button>
      </form>
    </div>
  );
}

/**
 * Quick-inspect feedback as a dismissible toast that auto-hides
 * after 3.5s, rendered fixed (outside the sticky header) so the
 * header height stays compact. The wrapper is pointer-events-none
 * and only the dismiss button takes clicks, so it never blocks
 * the page or traps focus. Status-clear-on-wallet-switch is
 * preserved upstream: visibleSuccess already empties the moment
 * the selection scope changes.
 */
export function QuickInspectToast({ state }: { state: QuickInspectState }) {
  const { t } = useLanguage();
  const { error, visibleSuccess, statusNonce, dismissStatus } = state;
  const message = error || visibleSuccess;
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(dismissStatus, 3500);
    return () => window.clearTimeout(timer);
    // statusNonce re-arms the timer when a fresh status replaces
    // an identical message.
  }, [message, statusNonce, dismissStatus]);
  if (!message) return null;
  return (
    <div className="anim-fade pointer-events-none fixed bottom-20 right-5 z-[70] flex w-[calc(100%-40px)] max-w-sm lg:bottom-5">
      <div
        role={error ? 'alert' : 'status'}
        className="pointer-events-auto flex w-full items-start gap-3 rounded-lg border border-line bg-surface px-4 py-3 text-sm text-ink shadow-lg"
      >
        {error ? (
          <X className="mt-0.5 h-4 w-4 shrink-0 text-loss" />
        ) : (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-profit" />
        )}
        <span className="min-w-0 flex-1 leading-snug">{message}</span>
        <button
          type="button"
          onClick={dismissStatus}
          aria-label={t('layout.quickInspect.dismiss')}
          className="shrink-0 rounded-md p-0.5 text-muted transition-colors duration-150 hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

/**
 * Compact Notable Wallets preset strip atop the Overview, one
 * click runs the same quick-inspect handler as the header search.
 * The trust pill sits at the end of the strip on smaller screens
 * (in the header it only fits on very wide viewports).
 */
export function NotableWalletStrip({ state }: { state: QuickInspectState }) {
  const { t } = useLanguage();
  const { resolving, resolvingKey } = state;
  return (
    <section
      aria-label={t('layout.quickInspect.notableAria')}
      className="flex flex-wrap items-center gap-x-2 gap-y-2"
    >
      <span className="text-xs font-medium text-muted">
        {t('layout.quickInspect.notableWallets')}
      </span>
      {NOTABLE_WALLETS.map((preset) => {
        const active = state.isActive(preset);
        const busy = resolvingKey === preset.id;
        return (
          <button
            key={preset.id}
            type="button"
            aria-pressed={active}
            disabled={resolving}
            onClick={() => state.inspectPreset(preset)}
            className={
              active
                ? 'flex min-h-8 items-center gap-1.5 rounded-full border border-accent/60 bg-accent/15 px-3 text-xs font-semibold text-ink transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60'
                : 'flex min-h-8 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-xs font-medium text-muted transition-colors duration-150 hover:border-accent/40 hover:text-ink disabled:cursor-not-allowed disabled:opacity-60'
            }
          >
            {busy && <Loader2 className="h-3 w-3 animate-spin" />}
            {preset.label}
          </button>
        );
      })}
      <ReadOnlyTrustPill className="ml-auto max-sm:ml-0" />
    </section>
  );
}
