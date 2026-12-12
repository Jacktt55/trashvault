import { useMemo, useState } from 'react';
import { AlertTriangle, Image as ImageIcon } from 'lucide-react';
import { chainInfo } from '../../data';
import { useLanguage } from '../../i18n/useLanguage';
import { shortenAddress } from '../../lib/format';
import { isSuspectedSpamNft } from '../../lib/nftSpam';
import type { LiveNft } from '../../types';
import SkeletonNftCard from '../../components/ui/SkeletonNftCard';

interface NftGridProps {
  items: readonly LiveNft[];
  /** Opens the NFT detail drawer. */
  onSelect: (nft: LiveNft) => void;
  /**
   * "All Tracked Wallets" mode: show the owning-wallet badge. Off in
   * single-wallet mode, the owner is the active wallet by
   * definition, so a badge would be redundant.
   */
  showWalletBadges?: boolean;
}

/** Cards rendered per page; "Show more" reveals the next page. */
const PAGE_SIZE = 30;

/**
 * Layout-matched skeleton for the NFT grid, six square cards with a
 * visible loading label, same dimensions as the real grid, so
 * nothing shifts when NFTs load.
 */
export function NftGridSkeleton() {
  const { t } = useLanguage();
  return (
    <div>
      <p className="mb-3 flex items-center gap-2 text-sm font-medium text-muted">
        <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
        {t('features.nft.loading')}
      </p>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <SkeletonNftCard key={i} />
        ))}
      </div>
    </div>
  );
}

/**
 * Minimal 3-column square grid of REAL on-chain NFTs, artwork,
 * title, collection, and chain on the card face; contract, token
 * ID, and traits live in the detail drawer. Missing or broken
 * artwork renders a neutral placeholder tile, never fake art.
 *
 * Suspected scam airdrops (see lib/nftSpam) are hidden by default
 * behind a toggle; when shown, their artwork is blurred so a QR
 * code in the image is never scannable, with an amber warning
 * badge on the card.
 */
export default function NftGrid({
  items,
  onSelect,
  showWalletBadges = false,
}: NftGridProps) {
  const { t } = useLanguage();
  const [showSpam, setShowSpam] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const { clean, spam } = useMemo(() => {
    const cleanItems: LiveNft[] = [];
    const spamItems: LiveNft[] = [];
    for (const nft of items) {
      (isSuspectedSpamNft(nft) ? spamItems : cleanItems).push(nft);
    }
    return { clean: cleanItems, spam: spamItems };
  }, [items]);

  const visible = (showSpam ? [...clean, ...spam] : clean).slice(
    0,
    visibleCount,
  );
  const totalVisible = showSpam ? items.length : clean.length;

  return (
    <div>
      {spam.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <button
            onClick={() => setShowSpam((s) => !s)}
            aria-pressed={showSpam}
            className="flex items-center gap-1.5 rounded-full border border-amber/40 bg-amber/10 px-3 py-1.5 text-xs font-semibold text-amber transition-colors duration-150 hover:bg-amber/20"
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            {showSpam
              ? t('features.nft.hideSpam', { count: spam.length })
              : t('features.nft.showSpam', { count: spam.length })}
          </button>
          <span className="text-xs text-muted">
            {t('features.nft.spamNote')}
          </span>
        </div>
      )}
      {visible.length === 0 ? (
        <div className="rounded-lg border border-line bg-surface p-6 text-center">
          <p className="text-sm font-semibold text-ink">
            {t('features.nft.allSpam')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {visible.map((nft) => (
            <NftCard
              key={nft.id}
              nft={nft}
              spam={isSuspectedSpamNft(nft)}
              onSelect={onSelect}
              showWalletBadge={showWalletBadges}
            />
          ))}
        </div>
      )}
      {totalVisible > visible.length && (
        <div className="mt-5 flex flex-col items-center gap-2">
          <button
            onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
            className="rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink transition-colors duration-150 hover:border-line-strong"
          >
            {t('features.nft.showMore')}
          </button>
          <span className="text-xs text-muted">
            {t('features.nft.showingCount', {
              shown: visible.length,
              total: totalVisible,
            })}
          </span>
        </div>
      )}
    </div>
  );
}

function NftCard({
  nft,
  spam,
  onSelect,
  showWalletBadge,
}: {
  nft: LiveNft;
  spam: boolean;
  onSelect: (nft: LiveNft) => void;
  showWalletBadge: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const { t } = useLanguage();
  const chain = chainInfo(nft.chain);
  return (
    <button
      onClick={() => onSelect(nft)}
      className={`group flex flex-col overflow-hidden rounded-xl border bg-surface text-left transition-colors duration-150 ${
        spam
          ? 'border-amber/40 hover:border-amber/70'
          : 'border-line hover:border-line-strong'
      }`}
    >
      <div className="relative aspect-square w-full shrink-0 overflow-hidden bg-surface-2">
        {nft.imageUrl && !imgFailed ? (
          <img
            src={nft.imageUrl}
            alt={nft.title}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className={`absolute inset-0 h-full w-full object-cover transition-transform duration-150 ${
              spam
                ? 'scale-110 blur-xl'
                : 'group-hover:scale-105'
            }`}
          />
        ) : (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-3 text-center">
            <ImageIcon className="h-10 w-10 text-muted" />
            <span className="text-[11px] text-muted">
              {t('features.nft.noArtwork')}
            </span>
          </span>
        )}
        {spam && (
          <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-amber px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-black">
            <AlertTriangle className="h-3 w-3" />
            {t('features.nft.suspectedSpam')}
          </span>
        )}
      </div>
      <div className="w-full px-3 py-2.5">
        <h3 className="truncate text-sm font-semibold text-ink">
          {nft.title}
        </h3>
        <p className="mt-0.5 flex items-center gap-1.5 truncate text-[11px] font-medium text-muted">
          <i
            className="h-1.5 w-1.5 shrink-0 rounded-full"
            style={{ backgroundColor: chain.color }}
          />
          <span className="truncate">
            {nft.collection} · {chain.name}
          </span>
        </p>
        {showWalletBadge && nft.walletAddress && nft.walletLabel && (
          <p
            title={`${nft.walletLabel} · ${nft.walletAddress}`}
            className="mt-1 truncate text-[11px] font-medium text-muted"
          >
            {nft.walletLabel} · {shortenAddress(nft.walletAddress)}
          </p>
        )}
      </div>
    </button>
  );
}
