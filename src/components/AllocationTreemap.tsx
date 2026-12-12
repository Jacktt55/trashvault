import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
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

/** Cells under this share fold into Other: on a phone they render
 * as unlabeled slivers that read as layout debris. */
const MIN_CELL_PCT = 1.5;

/**
 * Treemap-only chain fills. Ethereum and Base brand blues sit too
 * close once alpha-blended over the dark card, so Ethereum shifts
 * lighter periwinkle and Arbitrum lighter sky here; the legend
 * uses the same map so colors always match cells.
 */
const TREEMAP_COLORS: Record<string, string> = {
  Ethereum: '#93a8f5',
  Base: '#0052ff',
  Arbitrum: '#38bdf8',
};

function cellColor(chainName: string, fallback: string): string {
  return TREEMAP_COLORS[chainName] ?? fallback;
}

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
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const [tooltipSize, setTooltipSize] = useState({ w: 260, h: 104 });

  // Measure the rendered tooltip so clamping uses its real size:
  // width is max-content (bounded), so it varies with the content.
  useLayoutEffect(() => {
    const el = tooltipRef.current;
    if (!el) return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    setTooltipSize((prev) =>
      prev.w === w && prev.h === h ? prev : { w, h },
    );
  }, [hover, width]);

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
    // Head: cells big enough to read, capped; everything else
    // (tiny shares and the long tail) folds into one Other cell.
    // If every share is tiny, keep the largest ones instead.
    let head = valued
      .filter((x) => (x.value / total) * 100 >= MIN_CELL_PCT)
      .slice(0, MAX_CELLS - 1);
    if (head.length === 0) head = valued.slice(0, MAX_CELLS - 1);
    const headSet = new Set(head);
    const tail = valued.filter((x) => !headSet.has(x));
    const toCell = ({ row, value }: (typeof valued)[number]): CellDatum => {
      const chain = chainInfo(row.chain);
      return {
        symbol: row.symbol,
        chainName: chain.name,
        color: cellColor(chain.name, chain.color),
        value,
        pct: (value / total) * 100,
        balance: row.balance,
        change24h: row.change24h,
        row,
      };
    };
    const out: CellDatum[] = head.map(toCell);
    if (tail.length === 1) {
      out.push(toCell(tail[0]));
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

  // Tooltip placement: prefer above the cell, then below it, and
  // finally clamp inside the treemap box. A tall cell that spans
  // most of the height has room in neither direction, and letting
  // the tooltip spill past the bottom edge gets it painted over
  // by the KPI cards that follow in the layout.
  const TOOLTIP_W = tooltipSize.w;
  const TOOLTIP_H = tooltipSize.h;
  const hoverLeaf = hover
    ? leaves.find((l) => l.data.cell === hover)
    : undefined;
  const tooltipTop = hoverLeaf
    ? hoverLeaf.y0 - 8 - TOOLTIP_H >= 0
      ? hoverLeaf.y0 - 8 - TOOLTIP_H
      : hoverLeaf.y1 + 8 + TOOLTIP_H <= height
        ? hoverLeaf.y1 + 8
        : Math.max(
            0,
            Math.min(hoverLeaf.y0 - 8 - TOOLTIP_H, height - TOOLTIP_H),
          )
    : 0;
  const tooltipLeft = hoverLeaf
    ? Math.max(0, Math.min(hoverLeaf.x0, Math.max(0, width - TOOLTIP_W)))
    : 0;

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
            className="relative w-full overflow-hidden rounded-md"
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
              // Clamp inside the container: padding plus rounding
              // must never let a cell spill past the grid edge.
              const left = Math.max(0, Math.min(leaf.x0, width));
              const top = Math.max(0, Math.min(leaf.y0, height));
              const w = Math.max(0, Math.min(leaf.x1, width) - left);
              const h = Math.max(0, Math.min(leaf.y1, height) - top);
              if (w < 2 || h < 2) return null;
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
                  className="absolute flex flex-col items-start justify-start gap-0.5 overflow-hidden rounded-md border p-2.5 text-left transition-[filter] duration-150 enabled:cursor-pointer enabled:hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:cursor-default"
                  style={{
                    left,
                    top,
                    width: w,
                    height: h,
                    backgroundColor: `${cell.color}33`,
                    borderColor: `${cell.color}59`,
                  }}
                >
                  {showSymbol && (
                    <span className="block max-w-full truncate text-base font-bold leading-tight tracking-tight text-ink">
                      {cell.symbol}
                    </span>
                  )}
                  {showPct && (
                    <span className="block text-sm font-semibold leading-tight tracking-tight tabular-nums text-ink-2">
                      {formatDecimalPct(cell.pct)}
                    </span>
                  )}
                  {showValue && (
                    <span className="block text-xs leading-tight tracking-tight tabular-nums text-muted">
                      {mask(formatMoney(cell.value))}
                    </span>
                  )}
                </button>
              );
            })}
            {hover && hoverLeaf && (
              <div
                ref={tooltipRef}
                className="pointer-events-none absolute z-30 w-max max-w-[min(20rem,100%)] rounded-lg border border-line bg-surface-solid px-3 py-2 shadow-lg"
                style={{ left: tooltipLeft, top: tooltipTop }}
              >
                <p className="break-words text-sm font-semibold text-ink">
                  {hover.symbol}
                  {hover.chainName && (
                    <span className="ml-2 text-xs font-medium text-muted">
                      {hover.chainName}
                    </span>
                  )}
                </p>
                <p className="mt-0.5 break-words font-mono text-xs tracking-tight tabular-nums text-ink-2">
                  {mask(formatMoney(hover.value))} ·{' '}
                  {formatDecimalPct(hover.pct)}
                </p>
                {hover.balance !== undefined && (
                  <p className="break-words font-mono text-xs tracking-tight tabular-nums text-muted">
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
