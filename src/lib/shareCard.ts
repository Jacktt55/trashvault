/**
 * Privacy-safe share card, native HTML5 canvas, zero screenshot libs.
 * Renders a crisp 1200×630 PNG in the NexaVault theme. By default it
 * shows percentages only (no exact value); the caller can opt in to
 * showing the total value with `showUsd`.
 */

import { translateStored } from '../i18n/translations';

export const SHARE_CARD_WIDTH = 1200;
export const SHARE_CARD_HEIGHT = 630;

const BG = '#0B0E14';
const SURFACE = '#151A23';
const SURFACE_2 = '#1B222E';
const INK = '#F1F5F9';
const MUTED = '#94A3B8';
const FAINT = '#64748B';
const ACCENT = '#3B82F6';
const ACCENT_2 = '#06B6D4';
const PROFIT = '#10B981';
const LOSS = '#EF4444';
const AMBER = '#F59E0B';

export interface ShareCardAllocation {
  label: string;
  /** Share of the portfolio in percent (0–100). */
  pct: number;
  /** Hex color for the dot + bar. */
  color: string;
}

export interface ShareCardData {
  allocation: ShareCardAllocation[];
  /** Total portfolio value in USD; null when unknown. */
  totalUsd: number | null;
  /**
   * The total pre-formatted in the active base currency (USD / EUR /
   * IDR) by the caller via Settings `formatMoney`. Used when
   * `showUsd` is on; when absent, the USD formatter below is the
   * fallback so the card never renders a bare number.
   */
  totalFormatted?: string | null;
  /** True = print the exact total; false = percentages only. */
  showUsd: boolean;
  /** Security Health Score 0–100; null when unknown. */
  securityScore: number | null;
  /** Number of chains with holdings. */
  chainCount: number;
  /** Shortened wallet label, e.g. "0x1234…5678", or null. */
  walletLabel: string | null;
  generatedAt: Date;
}

function rr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function scoreColor(score: number): string {
  if (score >= 80) return PROFIT;
  if (score >= 50) return AMBER;
  return LOSS;
}

function scoreWord(score: number): string {
  if (score >= 80) return translateStored('lib.share.healthy');
  if (score >= 50) return translateStored('lib.share.caution');
  return translateStored('lib.share.atRisk');
}

const usdFmt = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

/** Draw the 1200×630 share card onto a canvas (canvas must be sized). */
export function drawShareCard(
  canvas: HTMLCanvasElement,
  data: ShareCardData,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = SHARE_CARD_WIDTH;
  const H = SHARE_CARD_HEIGHT;

  // Background + subtle grid.
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,255,255,0.03)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 60) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Top accent bar (blue → cyan gradient).
  const grad = ctx.createLinearGradient(0, 0, W, 0);
  grad.addColorStop(0, ACCENT);
  grad.addColorStop(1, ACCENT_2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, 6);

  // Header: Split Aperture brand mark + wordmark left, timestamp right.
  const markScale = 1.7;
  const markX = 64;
  const markY = 50;
  const facet = (points: readonly (readonly [number, number])[], color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    points.forEach(([px, py], i) => {
      const x = markX + px * markScale;
      const y = markY + py * markScale;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
  };
  facet([[12, 3], [16.3, 11.7], [7, 21], [3, 21]], INK);
  facet([[17.5, 14], [21, 21], [10.5, 21]], INK);
  facet([[16.3, 11.7], [17.5, 14], [10.5, 21], [7, 21]], '#22d3ee');
  ctx.font = '800 40px Inter, sans-serif';
  ctx.textBaseline = 'alphabetic';
  const wordmarkX = markX + 24 * markScale + 18;
  ctx.fillStyle = INK;
  ctx.fillText('TRASHGOD', wordmarkX, 92);
  ctx.fillStyle = '#22d3ee';
  ctx.fillText(' VAULT', wordmarkX + ctx.measureText('TRASHGOD').width, 92);
  ctx.fillStyle = MUTED;
  ctx.font = '600 20px Inter, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(
    data.generatedAt.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    W - 64,
    88,
  );
  ctx.fillStyle = FAINT;
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText(translateStored('lib.share.flexCard'), W - 64, 118);
  ctx.textAlign = 'left';

  // Divider.
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(64, 140);
  ctx.lineTo(W - 64, 140);
  ctx.stroke();

  // Left column: asset allocation.
  const leftX = 64;
  const leftW = 620;
  ctx.fillStyle = MUTED;
  ctx.font = '700 19px Inter, sans-serif';
  ctx.fillText(translateStored('lib.share.allocation'), leftX, 182);
  if (data.allocation.length === 0) {
    ctx.fillStyle = FAINT;
    ctx.font = '500 20px Inter, sans-serif';
    ctx.fillText(translateStored('lib.share.noHoldings1'), leftX, 240);
    ctx.fillText(translateStored('lib.share.noHoldings2'), leftX, 272);
  } else {
    let y = 196;
    for (const a of data.allocation.slice(0, 5)) {
      y += 34;
      // Color dot.
      ctx.fillStyle = a.color;
      ctx.beginPath();
      ctx.arc(leftX + 8, y - 6, 7, 0, Math.PI * 2);
      ctx.fill();
      // Label.
      ctx.fillStyle = INK;
      ctx.font = '700 22px Inter, sans-serif';
      ctx.fillText(a.label, leftX + 28, y);
      // Percent.
      ctx.fillStyle = INK;
      ctx.font = '700 22px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`${a.pct.toFixed(1)}%`, leftX + leftW, y);
      ctx.textAlign = 'left';
      // Bar.
      const barY = y + 12;
      ctx.fillStyle = SURFACE_2;
      rr(ctx, leftX, barY, leftW, 10, 5);
      ctx.fill();
      ctx.fillStyle = a.color;
      rr(ctx, leftX, barY, Math.max(12, (leftW * a.pct) / 100), 10, 5);
      ctx.fill();
      y += 22;
    }
  }
  if (data.walletLabel) {
    ctx.fillStyle = FAINT;
    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.fillText(`Wallet  ${data.walletLabel}`, leftX, 516);
  }

  // Right column: stats card.
  const cardX = 748;
  const cardY = 168;
  const cardW = W - 64 - cardX;
  const cardH = 330;
  ctx.fillStyle = SURFACE;
  rr(ctx, cardX, cardY, cardW, cardH, 20);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.stroke();

  const pad = 28;
  let ry = cardY + 44;
  // Security score.
  ctx.fillStyle = MUTED;
  ctx.font = '700 17px Inter, sans-serif';
  ctx.fillText(translateStored('lib.share.securityHealth'), cardX + pad, ry);
  ry += 52;
  if (data.securityScore !== null) {
    const c = scoreColor(data.securityScore);
    ctx.fillStyle = c;
    ctx.font = '800 54px "JetBrains Mono", monospace';
    ctx.fillText(`${data.securityScore}`, cardX + pad, ry);
    const scoreW = ctx.measureText(`${data.securityScore}`).width;
    ctx.fillStyle = MUTED;
    ctx.font = '700 24px "JetBrains Mono", monospace';
    ctx.fillText('/100', cardX + pad + scoreW + 6, ry);
    ctx.fillStyle = c;
    ctx.font = '700 18px Inter, sans-serif';
    ctx.fillText(scoreWord(data.securityScore), cardX + pad, ry + 34);
  } else {
    ctx.fillStyle = FAINT;
    ctx.font = '600 24px Inter, sans-serif';
    ctx.fillText(translateStored('lib.share.noWallet'), cardX + pad, ry);
  }
  ry += 78;
  // Divider inside card.
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.beginPath();
  ctx.moveTo(cardX + pad, ry);
  ctx.lineTo(cardX + cardW - pad, ry);
  ctx.stroke();
  ry += 40;
  // Active chains.
  ctx.fillStyle = MUTED;
  ctx.font = '700 17px Inter, sans-serif';
  ctx.fillText(translateStored('lib.share.activeChains'), cardX + pad, ry);
  ctx.fillStyle = INK;
  ctx.font = '800 30px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`${data.chainCount}`, cardX + cardW - pad, ry);
  ctx.textAlign = 'left';
  ry += 52;
  // Total value.
  ctx.fillStyle = MUTED;
  ctx.font = '700 17px Inter, sans-serif';
  ctx.fillText(translateStored('lib.share.totalValue'), cardX + pad, ry);
  ctx.fillStyle = INK;
  ctx.font = '800 30px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(
    data.showUsd && data.totalUsd !== null
      ? (data.totalFormatted ?? usdFmt.format(data.totalUsd))
      : '••••••',
    cardX + cardW - pad,
    ry,
  );
  ctx.textAlign = 'left';

  // Footer.
  ctx.fillStyle = FAINT;
  ctx.font = '500 17px Inter, sans-serif';
  ctx.fillText(
    data.showUsd
      ? 'Generated by TrashGod Vault · 100% client-side · Not financial advice'
      : 'Generated by TrashGod Vault · privacy-safe, exact values hidden · Not financial advice',
    64,
    H - 44,
  );
}

export function shareCardFileName(): string {
  const d = new Date();
  const stamp = d.toISOString().slice(0, 10);
  return `trashgod-vault-flex-card-${stamp}.png`;
}

/** Download the rendered canvas as a PNG file. */
export async function downloadShareCard(
  canvas: HTMLCanvasElement,
): Promise<void> {
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/png'),
  );
  if (!blob) throw new Error('Canvas export failed');
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = shareCardFileName();
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export type CopyResult = 'ok' | 'unsupported' | 'failed';

/** Copy the rendered canvas as a PNG image to the clipboard. */
export async function copyShareCardToClipboard(
  canvas: HTMLCanvasElement,
): Promise<CopyResult> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.clipboard ||
    typeof ClipboardItem === 'undefined' ||
    typeof navigator.clipboard.write !== 'function'
  ) {
    return 'unsupported';
  }
  try {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/png'),
    );
    if (!blob) return 'failed';
    await navigator.clipboard.write([
      new ClipboardItem({ 'image/png': blob }),
    ]);
    return 'ok';
  } catch {
    return 'failed';
  }
}
