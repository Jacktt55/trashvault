import { useEffect, useMemo, useState } from 'react';
import {
  hierarchy,
  treemap,
  type HierarchyRectangularNode,
} from 'd3-hierarchy';
import { chainInfo } from '../data';
import type { PortfolioRow } from '../features/crypto/PortfolioTable';
import { useLanguage } from '../i18n/useLanguage';
import { formatDecimalPct, formatPct } from '../lib/format';
import { usePrivacy } from '../lib/privacy';
import { useSettings } from '../lib/settings';

/**
 * Allocation treemap: part-of-whole view of the priced portfolio.
 * Cell area encodes fiat value, cells are grouped by chain and
 * colored with the chain color, so concentration risk reads at a
 * glance. D3 computes the layout only; React renders the cells as
 * real buttons, which keeps labels, focus, and tooltips native.
 * Lazy-loaded from App so d3-hierarchy stays out of the main bundle.
 */

interface CellDatum {
  symbol: string;
  chainName: string;
  color: string;
  value: number;
  pct: number;
  balance?: number;
  change24h?: number;
  row?: PortfolioRow;
  isOther?: boolean;
}

interface TreeNode {
  name: string;
  value?: number;
  cell?: CellDatum;
  children?: TreeNode[];
}

interface AllocationTreemapProps {
  rows: readonly PortfolioRow[];
  /** True while the first balance read is still pending. */
  loading: boolean;
  onSelect: (row: PortfolioRow) => void;
}

/** Beyond this many cells the tail folds into one Other cell. */
const MAX_CELLS = 18;

export default function AllocationTreemap({
  rows,
  loading,
  onSelect,
}: AllocationTreemapProps) {
  const { t, lang } = useLanguage();
  const { mask } = usePrivacy();
  const { formatMoney } = useSettings();
  const [wrapEl, setWrapEl] = useState<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(0);
  const [hover, setHover] = useState<CellDatum | null>(null);

  useEffect(() => {
    if (!wrapEl) return;
    const ro = new ResizeObserver((entries) => {
      setWidth(entries[0].contentRect.width);
    });
    ro.observe(wrapEl);
    return () => ro.disconnect();
  }, [wrapEl]);

  const cells = useMemo<CellDatum[]>(() => {
    const valued = rows
      .filter(
        (r) =>
          r.priceUsd !== undefined && r.balance > 0 && r.balance * r.priceUsd > 0,
      )
      .map((r) => ({ row: r, value: r.balance * (r.priceUsd ?? 0) }))
      .sort((a, b) => b.value - a.value);
    const total = valued.reduce((s, x) => s + x.value, 0);
    if (total <= 0) return [];
    const head = valued.slice(0, MAX_CELLS - 1);
    const tail = valued.slice(MAX_CELLS - 1);
    const out: CellDatum[] = head.map(({ row, value }) => {
      const chain = chainInfo(row.chain);
      return {
        symbol: row.symbol,
        chainName: chain.name,
        color: chain.color,
        value,
        pct: (value / total) * 100,
        balance: row.balance,
        change24h: row.change24h,
        row,
      };
    });
    if (tail.length === 1) {
      const { row, value } = tail[0];
      const chain = chainInfo(row.chain);
      out.push({
        symbol: row.symbol,
        chainName: chain.name,
        color: chain.color,
        value,
        pct: (value / total) * 100,
        balance: row.balance,
        change24h: row.change24h,
        row,
      });
    } else if (tail.length > 1) {
      const value = tail.reduce((s, x) => s + x.value, 0);
      out.push({
        symbol: t('app.treemap.other'),
        chainName: '',
        color: '#71717a',
        value,
        pct: (value / total) * 100,
        isOther: true,
      });
    }
    return out;
  }, [rows, t]);

  const chainsPresent = useMemo(() => {
    const seen = new Map<string, string>();
    for (const c of cells) {
      if (!c.isOther && c.chainName) seen.set(c.chainName, c.color);
    }
    return [...seen.entries()];
  }, [cells]);

  const height = width > 0 && width < 640 ? 280 : 340;

  const leaves = useMemo<HierarchyRectangularNode<TreeNode>[]>(() => {
    if (width <= 0 || cells.length === 0) return [];
    const byChain = new Map<string, CellDatum[]>();
    for (const c of cells) {
      const key = c.isOther ? '__other' : c.chainName;
      const group = byChain.get(key);
      if (group) group.push(c);
      else byChain.set(key, [c]);
    }
    const rootData: TreeNode = {
      name: 'root',
      children: [...byChain.entries()].map(([name, group]) => ({
        name,
        children: group.map((cell) => ({
          name: cell.symbol,
          value: cell.value,
          cell,
        })),
      })),
    };
    const root = hierarchy(rootData)
      .sum((d) => d.value ?? 0)
      .sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
    return treemap<TreeNode>()
      .size([width, height])
      .paddingInner(3)
      .round(true)(root)
      .leaves();
  }, [cells, width, height]);

  const largest = cells[0];

  return (
    <section
      className="bento-card anim-view rounded-xl border border-line bg-surface p-6"
      style={{ animationDelay: '60ms' }}
      aria-label={t('app.treemap.title')}
    >
      <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-sm font-semibold text-ink">
          {t('app.treemap.title')}
        </h2>
        {chainsPresent.length > 1 && (
          <div className="flex flex-wrap gap-x-3 gap-y-1">
            {chainsPresent.map(([name, color]) => (
              <span
                key={name}
                className="flex items-center gap-1.5 text-xs text-muted"
              >
                <i
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: color }}
                />
                {name}
              </span>
            ))}
          </div>
        )}
      </div>
      <p className="mb-4 text-xs text-muted">{t('app.treemap.subtitle')}</p>

      {loading && cells.length === 0 ? (
        <div className="skeleton-shimmer h-[280px] rounded-lg sm:h-[340px]" />
      ) : cells.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted">
          {t('app.treemap.empty')}
        </p>
      ) : (
        <>
          <div
            ref={setWrapEl}
            className="relative w-full"
            style={{ height }}
            role="group"
            aria-label={
              largest
                ? t('app.treemap.summary', {
                    symbol: largest.symbol,
                    pct: formatDecimalPct(largest.pct),
                  })
                : undefined
            }
            onMouseLeave={() => setHover(null)}
          >
            {leaves.map((leaf) => {
              const cell = leaf.data.cell;
              if (!cell) return null;
              const w = leaf.x1 - leaf.x0;
              const h = leaf.y1 - leaf.y0;
              const showSymbol = w >= 52 && h >= 32;
              const showPct = w >= 52 && h >= 54;
              const showValue = w >= 96 && h >= 78;
              const label = cell.isOther
                ? t('app.treemap.otherLabel', {
                    pct: formatDecimalPct(cell.pct),
                  })
                : t('app.treemap.cellLabel', {
                    symbol: cell.symbol,
                    chain: cell.chainName,
                    pct: formatDecimalPct(cell.pct),
                  });
              return (
                <button
                  key={`${cell.chainName}-${cell.symbol}-${cell.value}`}
                  type="button"
                  aria-label={label}
                  disabled={cell.isOther}
                  onClick={() => cell.row && onSelect(cell.row)}
                  onMouseEnter={() => setHover(cell)}
                  onFocus={() => setHover(cell)}
                  onBlur={() => setHover(null)}
                  className="absolute overflow-hidden rounded-md border p-2 text-left align-top transition-[filter] duration-150 enabled:cursor-pointer enabled:hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:cursor-default"
                  style={{
                    left: leaf.x0,
                    top: leaf.y0,
                    width: w,
                    height: h,
                    backgroundColor: `${cell.color}33`,
                    borderColor: `${cell.color}59`,
                  }}
                >
                  {showSymbol && (
                    <span className="block truncate text-sm font-semibold text-ink">
                      {cell.symbol}
                    </span>
                  )}
                  {showPct && (
                    <span className="block font-mono text-xs tabular-nums text-ink-2">
                      {formatDecimalPct(cell.pct)}
                    </span>
                  )}
                  {showValue && (
                    <span className="block font-mono text-xs tabular-nums text-muted">
                      {mask(formatMoney(cell.value))}
                    </span>
                  )}
                </button>
              );
            })}
            {hover && (
              <div
                className="pointer-events-none absolute z-10 min-w-44 rounded-lg border border-line bg-surface-solid px-3 py-2 shadow-lg"
                style={{
                  left: Math.max(
                    0,
                    Math.min(
                      (leaves.find((l) => l.data.cell === hover)?.x0 ?? 0),
                      Math.max(0, width - 190),
                    ),
                  ),
                  // Flip below the cell when it sits near the top
                  // edge, so the tooltip never covers the subtitle.
                  top:
                    (leaves.find((l) => l.data.cell === hover)?.y0 ?? 0) <
                    96
                      ? (leaves.find((l) => l.data.cell === hover)?.y1 ??
                          0) + 8
                      : (leaves.find((l) => l.data.cell === hover)?.y0 ??
                          0) - 8,
                  transform:
                    (leaves.find((l) => l.data.cell === hover)?.y0 ??
                      0) < 96
                      ? undefined
                      : 'translateY(-100%)',
                }}
              >
                <p className="text-sm font-semibold text-ink">
                  {hover.symbol}
                  {hover.chainName && (
                    <span className="ml-2 text-xs font-medium text-muted">
                      {hover.chainName}
                    </span>
                  )}
                </p>
                <p className="mt-0.5 font-mono text-xs tabular-nums text-ink-2">
                  {mask(formatMoney(hover.value))} ·{' '}
                  {formatDecimalPct(hover.pct)}
                </p>
                {hover.balance !== undefined && (
                  <p className="font-mono text-xs tabular-nums text-muted">
                    {mask(
                      hover.balance.toLocaleString(
                        lang === 'id' ? 'id-ID' : 'en-US',
                        { maximumFractionDigits: 4 },
                      ),
                    )}{' '}
                    {hover.symbol}
                    {hover.change24h !== undefined && (
                      <span
                        className={
                          hover.change24h >= 0
                            ? 'text-profit'
                            : 'text-loss'
                        }
                      >
                        {' '}
                        · {formatPct(hover.change24h)} 24h
                      </span>
                    )}
                  </p>
                )}
              </div>
            )}
          </div>
          <ul className="sr-only">
            {cells.map((c) => (
              <li key={`sr-${c.chainName}-${c.symbol}`}>
                {c.isOther
                  ? t('app.treemap.otherLabel', {
                      pct: formatDecimalPct(c.pct),
                    })
                  : t('app.treemap.cellLabel', {
                      symbol: c.symbol,
                      chain: c.chainName,
                      pct: formatDecimalPct(c.pct),
                    })}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
