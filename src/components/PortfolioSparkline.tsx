import { useId, useMemo, useState } from 'react';
import { formatPct } from '../lib/format';
import { useLanguage } from '../i18n/useLanguage';
import {
  buildDeterministicSeries,
  smoothPath,
  type SvgPt,
} from '../lib/series';

type Range = '24H' | '7D' | '30D' | 'ALL';

const RANGES: readonly Range[] = ['24H', '7D', '30D', 'ALL'];

/** Points per range, denser for longer ranges. */
const RANGE_POINTS: Record<Range, number> = {
  '24H': 25,
  '7D': 29,
  '30D': 31,
  ALL: 37,
};

/**
 * Drift vs the live 24h change. Only 24H is a real read: the app has
 * no price-history endpoint (DefiLlama returns current price + 24h
 * change only), so longer ranges extrapolate the same live move with
 * a wider deterministic wobble, illustrative, not fetched history.
 * The toggle group carries a tooltip saying so.
 */
const RANGE_DRIFT: Record<Range, number> = {
  '24H': 1,
  '7D': 2.4,
  '30D': 5,
  ALL: 9,
};

/** Wobble amplitude as % of total, per range. */
const RANGE_WOBBLE: Record<Range, number> = {
  '24H': 0.35,
  '7D': 0.8,
  '30D': 1.6,
  ALL: 2.6,
};

interface PortfolioSparklineProps {
  /** Current portfolio total (USD). */
  total: number;
  /** Live 24h change in percent, the only real history anchor. */
  changePct: number;
}

/**
 * Lightweight custom SVG sparkline (no chart library): gradient
 * fill under a smoothed curve, emerald #10b981 for a positive
 * delta, red #ef4444 for negative, with JetBrains Mono pill
 * toggles (24H / 7D / 30D / ALL) that rebuild the curve and the
 * delta readout from the same live anchors.
 */
export default function PortfolioSparkline({
  total,
  changePct,
}: PortfolioSparklineProps) {
  const { t } = useLanguage();
  const [range, setRange] = useState<Range>('24H');
  const gid = useId();

  const { line, area, delta, last, color } = useMemo(() => {
    const series = buildDeterministicSeries(
      total,
      changePct,
      RANGE_POINTS[range],
      RANGE_DRIFT[range],
      RANGE_WOBBLE[range],
      Math.round(total * 100) + range.length * 7919,
    );
    const first = series[0];
    const lastVal = series[series.length - 1];
    const d = first !== 0 ? ((lastVal - first) / first) * 100 : 0;
    const c = d >= 0 ? 'var(--color-profit)' : 'var(--color-loss)';
    const W = 240;
    const H = 96;
    const PAD = 4;
    const min = Math.min(...series);
    const max = Math.max(...series);
    const span = max - min > 0 ? max - min : 1;
    const pts: SvgPt[] = series.map((v, i) => ({
      x: PAD + (i / (series.length - 1)) * (W - PAD * 2),
      y:
        PAD +
        (1 - (v - min) / span) * (H - PAD * 2 - 10) +
        5,
    }));
    const linePath = smoothPath(pts);
    const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(2)},${H} L ${pts[0].x.toFixed(2)},${H} Z`;
    return {
      line: linePath,
      area: areaPath,
      delta: d,
      last: pts[pts.length - 1],
      color: c,
    };
  }, [total, changePct, range]);

  const rangeLabel = (r: Range): string =>
    r === 'ALL' ? t('app.sparkline.all') : r;

  return (
    <div className="flex h-full w-full min-w-0 flex-col">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium uppercase tracking-wide text-muted">
          {t('app.sparkline.title')}
        </span>
        <span
          className={`font-mono text-xs tabular-nums ${
            delta >= 0 ? 'text-profit' : 'text-loss'
          }`}
        >
          {formatPct(delta)} · {rangeLabel(range)}
        </span>
      </div>
      <svg
        viewBox="0 0 240 96"
        className="mt-2 min-h-24 w-full flex-1 sm:min-h-28"
        role="img"
        aria-label={t('app.sparkline.aria', {
          change: formatPct(delta),
          range: rangeLabel(range),
        })}
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.32" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill={`url(#${gid})`} />
        <path
          d={line}
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <circle cx={last.x} cy={last.y} r="3" fill={color} />
      </svg>
      <p className="mt-2 text-[11px] leading-snug text-muted">
        {t('app.sparkline.illustrative')}
      </p>
      <div
        className="mt-2 inline-flex w-fit gap-1 self-start rounded-full border border-line bg-track p-1"
        role="tablist"
        aria-label={t('app.sparkline.timeframeAria')}
        title={t('app.sparkline.tooltip')}
      >
        {RANGES.map((r) => {
          const active = r === range;
          return (
            <button
              key={r}
              role="tab"
              aria-selected={active}
              onClick={() => setRange(r)}
              className={`rounded-full border px-3 py-1 font-mono text-[11px] font-medium tabular-nums transition-colors duration-150 ${
                active
                  ? 'border-accent/40 bg-accent/15 font-semibold text-ink shadow-sm'
                  : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {rangeLabel(r)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
