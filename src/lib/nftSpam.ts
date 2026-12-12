import type { LiveNft } from '../types';

/**
 * Heuristic classifier for scam airdrop NFTs. These are unsolicited
 * tokens whose artwork is usually a QR code or a call to action
 * pointing at a drainer site. Matching is deliberately conservative
 * on single weak words and aggressive on phrases no legitimate
 * collection uses in its name: claim/airdrop/scan-QR/eligibility
 * language, bare domains, and prize bait.
 *
 * Checked fields: title, collection, and trait values. The image
 * itself is never fetched or OCR'd, so a clean-named token with a
 * QR-only image can still slip through; the grid copy says
 * "suspected" for exactly that reason.
 */
const SPAM_PATTERNS: readonly RegExp[] = [
  /\bclaim\b/i,
  /\bairdrop\b/i,
  /\bscan\b.{0,24}\bqr\b/i,
  /\bqr\s*code\b/i,
  /\bfree\s+mint\b/i,
  /\bmint\s+now\b/i,
  /\beligib(le|ility)\b/i,
  /\bvisit\b.{0,40}(\.|http|www)/i,
  /\bwww\./i,
  /\bhttps?:\/\//i,
  // Bare domain in the name, e.g. "airdrop-eligibility.xyz".
  /\b[a-z0-9][a-z0-9-]*\.(com|io|xyz|net|org|site|online|claim|rewards?|app|finance|vip|top|click)\b/i,
  /\byou\s+(have\s+)?won\b/i,
  /\bcongratulations\b/i,
  /\bwinner\b/i,
  /\bredeem\b/i,
  /\bvoucher\b/i,
  /\bgiveaway\b/i,
  /\bwhitelist\s+(spot|pass|access)\b/i,
  /\bactivate\b.{0,24}\b(reward|bonus|airdrop|claim)\b/i,
  /\b(reward|bonus)\b.{0,24}\b(claim|activate|redeem|waiting|available)\b/i,
];

export function isSuspectedSpamNft(
  nft: Pick<LiveNft, 'title' | 'collection' | 'traits'>,
): boolean {
  const haystack = [
    nft.title,
    nft.collection,
    ...nft.traits.map((t) => `${t.trait} ${t.value}`),
  ].join(' ');
  return SPAM_PATTERNS.some((re) => re.test(haystack));
}
