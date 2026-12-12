import { useState } from 'react';
import { tokenColor } from '../../lib/tokenColors';
import { tokenIconUrl } from '../../lib/tokenIcon';
import type { ChainId } from '../../types';

interface TokenAvatarProps {
  symbol: string;
  chain: ChainId;
  /** ERC-20 contract; omit/null for native assets. */
  contract?: string | null;
  /** Chain brand color, for the fallback initial circle. */
  chainColor: string;
  /** Diameter in px (default 32). */
  size?: number;
}

/**
 * Token avatar: real TrustWallet logo when available, existing
 * colored initial circle otherwise. The circle renders underneath
 * from the first paint and the logo fades in on load, so there is
 * never a broken-image flash; onError removes the img entirely.
 */
export default function TokenAvatar({
  symbol,
  chain,
  contract,
  chainColor,
  size = 32,
}: TokenAvatarProps) {
  // TrustWallet's Base native logo is a plain blue square, so
  // native ETH on Base gets a crisp inline SVG instead: Base
  // blue circle, white ring cut, Ethereum diamond on top.
  const isBaseNative = chain === 'base' && !contract;
  const url = isBaseNative ? null : tokenIconUrl(chain, contract);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const showImg = url !== null && !failed;
  return (
    <span
      className="relative flex shrink-0 items-center justify-center overflow-hidden rounded-full text-xs font-bold text-white"
      style={{
        width: size,
        height: size,
        backgroundColor: tokenColor(symbol, chainColor),
      }}
      aria-hidden="true"
    >
      {isBaseNative ? (
        <svg
          viewBox="0 0 32 32"
          className="absolute inset-0 h-full w-full"
          role="img"
          aria-label="ETH on Base"
        >
          <circle cx="16" cy="16" r="16" fill="#0052FF" />
          <path
            d="M16 5.5 23 16.2 16 20.4 9 16.2Z"
            fill="#FFFFFF"
            opacity="0.95"
          />
          <path d="M16 22.2 23 18.1 16 26.5 9 18.1Z" fill="#FFFFFF" opacity="0.75" />
          <circle
            cx="24.5"
            cy="24.5"
            r="5"
            fill="#0052FF"
            stroke="#FFFFFF"
            strokeWidth="1.6"
          />
          <path
            d="M21.8 24.5h5.4"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        symbol.slice(0, 2)
      )}
      {showImg && (
        <img
          src={url}
          alt=""
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`absolute inset-0 h-full w-full rounded-full object-cover transition-opacity duration-150 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </span>
  );
}
