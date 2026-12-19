import React, { useMemo, useState } from 'react';
import { PanelProps } from '@grafana/data';
import { css, cx } from '@emotion/css';
import { useTheme2 } from '@grafana/ui';
import { AccentTheme, DataPoint, InsightStatus, SeriesSize, SimpleOptions } from '../types';
import { extractSeriesPoints } from '../utils/dataUtils';
import { analyzeSeries } from '../utils/aiInsights';

interface Props extends PanelProps<SimpleOptions> {}

const ACCENT_MAP: Record<AccentTheme, { main: string; soft: string; border: string }> = {
  blue: { main: '#3b82f6', soft: 'rgba(59, 130, 246, 0.14)', border: 'rgba(59, 130, 246, 0.45)' },
  emerald: { main: '#10b981', soft: 'rgba(16, 185, 129, 0.14)', border: 'rgba(16, 185, 129, 0.45)' },
  amber: { main: '#f59e0b', soft: 'rgba(245, 158, 11, 0.14)', border: 'rgba(245, 158, 11, 0.45)' },
  rose: { main: '#f43f5e', soft: 'rgba(244, 63, 94, 0.14)', border: 'rgba(244, 63, 94, 0.45)' },
  purple: { main: '#8b5cf6', soft: 'rgba(139, 92, 246, 0.14)', border: 'rgba(139, 92, 246, 0.45)' },
};

const SERIES_FONT_SIZE: Record<SeriesSize, number> = {
  sm: 11,
  md: 13,
  lg: 16,
};

const STATUS_STYLE: Record<InsightStatus, { label: string; bg: string; fg: string; border: string }> = {
  normal: {
    label: 'NORMAL',
    bg: 'rgba(16, 185, 129, 0.16)',
    fg: '#34d399',
    border: 'rgba(16, 185, 129, 0.45)',
  },
  watch: {
    label: 'WATCH',
    bg: 'rgba(245, 158, 11, 0.16)',
    fg: '#fbbf24',
    border: 'rgba(245, 158, 11, 0.45)',
  },
  anomaly: {
    label: 'ANOMALY',
    bg: 'rgba(244, 63, 94, 0.18)',
    fg: '#fb7185',
    border: 'rgba(244, 63, 94, 0.5)',
  },
};

export const SimplePanel: React.FC<Props> = ({ options, data, width, height }) => {
  const theme = useTheme2();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [pinnedIdx, setPinnedIdx] = useState<number | null>(null);

  const accent = ACCENT_MAP[options.accentTheme ?? 'blue'];
  const chartMode = options.chartMode ?? 'line';
  const showAiInsights = options.showAiInsights ?? true;
  const anomalyThreshold = options.anomalyThreshold ?? 1.8;
  const showForecast = options.showForecast ?? true;
  const seriesCountSize = options.seriesCountSize ?? 'sm';

  const { points, seriesName } = useMemo(() => extractSeriesPoints(data.series), [data.series]);
  const insight = useMemo(
    () => analyzeSeries(points, anomalyThreshold),
    [points, anomalyThreshold]
  );

  const anomalyIndices = useMemo(() => {
    const map = new Map<number, number>();
    if (insight) {
      insight.anomalies.forEach((a) => map.set(a.index, a.zScore));
    }
    return map;
  }, [insight]);

  const activeIdx = pinnedIdx !== null && pinnedIdx < points.length ? pinnedIdx : hoveredIdx;
  const activePoint: DataPoint | null =
    activeIdx !== null && activeIdx >= 0 && activeIdx < points.length ? points[activeIdx] : null;

  const isCompact = height < 210 || width < 320;
  const textColor = theme.colors.text.primary;
  const subTextColor = theme.colors.text.secondary;
  const surfaceBg = theme.colors.background.secondary;
  const borderColor = theme.colors.border.weak;

  const wrapperClass = css`
    width: ${width}px;
    height: ${height}px;
    display: flex;
    flex-direction: column;
    gap: ${isCompact ? '6px' : '10px'};
    padding: ${isCompact ? '8px 10px' : '12px 14px'};
    box-sizing: border-box;
    font-family: ${theme.typography.fontFamily};
    color: ${textColor};
    overflow: hidden;
  `;

  const headerRowClass = css`
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
    flex-shrink: 0;
  `;

  const authorBadgeClass = css`
    font-size: 11px;
    font-weight: 600;
    color: ${accent.main};
    background: ${accent.soft};
    border: 1px solid ${accent.border};
    border-radius: 999px;
    padding: 2px 9px;
    white-space: nowrap;
  `;

  const footerClass = css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 11px;
    color: ${subTextColor};
    flex-shrink: 0;
  `;

  // Empty data state: still displays author badge clearly
  if (!points.length || !insight) {
    return (
      <div className={wrapperClass} data-testid="simple-panel-empty">
        <div className={headerRowClass}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: textColor }}>
              {options.text || 'Real-time metric overview & AI insights'}
            </div>
            <div style={{ fontSize: 11, color: subTextColor }}>Waiting for Grafana query data</div>
          </div>
          <span className={authorBadgeClass} data-testid="author-badge">
            Developed by Osman Esat Gürler
          </span>
        </div>

        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: surfaceBg,
            border: `1px dashed ${borderColor}`,
            borderRadius: 8,
            padding: 12,
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>No data</div>
          <div style={{ fontSize: 12, color: subTextColor }}>
            Connect a data source query to enable chart rendering and client-side AI anomaly insights.
          </div>
        </div>

        <div className={footerClass}>
          <span>Client-side Analytics Ready</span>
          {options.showSeriesCount && (
            <span
              data-testid="simple-panel-series-counter"
              style={{ fontSize: SERIES_FONT_SIZE[seriesCountSize] }}
            >
              Number of series: {data.series.length}
            </span>
          )}
        </div>
      </div>
    );
  }

  // Responsive SVG chart dimensions
  const chartHeight = Math.max(76, height - (showAiInsights ? (isCompact ? 115 : 152) : isCompact ? 76 : 102));
  const chartWidth = Math.max(180, width - (isCompact ? 24 : 32));
  const padX = 20;
  const padY = 16;
  const plotW = Math.max(40, chartWidth - padX * 2);
  const plotH = Math.max(30, chartHeight - padY * 2);

  const includeForecast = showAiInsights && showForecast && chartMode === 'line' && points.length >= 3;
  const allVals = includeForecast ? [...points.map((p) => p.value), insight.forecastNext] : points.map((p) => p.value);
  const minVal = Math.min(...allVals);
  const maxVal = Math.max(...allVals);
  const range = maxVal - minVal || 1;
  const totalSlots = includeForecast ? points.length : Math.max(1, points.length - 1);

  const getX = (idx: number) =>
    points.length === 1 && !includeForecast ? padX + plotW / 2 : padX + (idx / totalSlots) * plotW;
  const getY = (val: number) => padY + plotH - ((val - minVal) / range) * plotH;

  const linePath = points
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(pt.value).toFixed(1)}`)
    .join(' ');
  const areaPath =
    points.length > 1
      ? `${linePath} L ${getX(points.length - 1).toFixed(1)} ${(padY + plotH).toFixed(1)} L ${getX(0).toFixed(
          1
        )} ${(padY + plotH).toFixed(1)} Z`
      : '';

  const forecastX = getX(points.length);
  const forecastY = getY(insight.forecastNext);
  const statusMeta = STATUS_STYLE[insight.status];
  const changeSign = insight.changePct >= 0 ? '+' : '';

  return (
    <div className={wrapperClass} data-testid="simple-panel-root">
      {/* Header */}
      <div className={headerRowClass}>
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontSize: isCompact ? 12 : 14,
              fontWeight: 600,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {options.text || 'Real-time metric overview & AI insights'}
          </div>
          <div style={{ fontSize: 11, color: subTextColor }}>
            Source: {seriesName} ({points.length} pts)
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
          {showAiInsights && (
            <span
              data-testid="ai-status-badge"
              style={{
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: '0.04em',
                padding: '2px 7px',
                borderRadius: 999,
                background: statusMeta.bg,
                color: statusMeta.fg,
                border: `1px solid ${statusMeta.border}`,
              }}
            >
              AI: {statusMeta.label}
            </span>
          )}
          <span className={authorBadgeClass} data-testid="author-badge">
            Developed by Osman Esat Gürler
          </span>
        </div>
      </div>

      {/* Main Content: Chart or KPI Summary */}
      {chartMode === 'summary' ? (
        <div
          data-testid="simple-panel-summary"
          style={{
            flex: 1,
            display: 'grid',
            gridTemplateColumns: isCompact ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)',
            gap: 8,
            alignContent: 'center',
          }}
        >
          {[
            { label: 'Latest', value: insight.latest.toFixed(1), sub: `${changeSign}${insight.changePct.toFixed(1)}%` },
            { label: 'Average', value: insight.avg.toFixed(1), sub: `σ ${insight.stdDev.toFixed(1)}` },
            { label: 'Peak', value: insight.peakPoint.value.toFixed(1), sub: insight.peakPoint.label },
            {
              label: 'Forecast',
              value: insight.forecastNext.toFixed(1),
              sub: `R² ${(insight.rSquared * 100).toFixed(0)}%`,
            },
          ].map((kpi) => (
            <div
              key={kpi.label}
              style={{
                background: surfaceBg,
                border: `1px solid ${borderColor}`,
                borderRadius: 8,
                padding: '10px 12px',
              }}
            >
              <div style={{ fontSize: 11, color: subTextColor }}>{kpi.label}</div>
              <div style={{ fontSize: isCompact ? 18 : 22, fontWeight: 700, color: accent.main }}>{kpi.value}</div>
              <div style={{ fontSize: 11, color: subTextColor }}>{kpi.sub}</div>
            </div>
          ))}
        </div>
      ) : (
        <div
          style={{
            flex: 1,
            position: 'relative',
            background: surfaceBg,
            border: `1px solid ${borderColor}`,
            borderRadius: 8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          <svg
            data-testid="simple-panel-chart"
            width={chartWidth}
            height={chartHeight}
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            onMouseLeave={() => setHoveredIdx(null)}
          >
            {/* Subtle horizontal grid lines */}
            {[0, 0.5, 1].map((ratio) => {
              const y = padY + ratio * plotH;
              return (
                <line
                  key={ratio}
                  x1={padX}
                  x2={padX + plotW}
                  y1={y}
                  y2={y}
                  stroke={borderColor}
                  strokeDasharray={ratio === 1 ? undefined : '3 3'}
                  strokeWidth={1}
                />
              );
            })}

            {chartMode === 'line' ? (
              <>
                {areaPath && <path d={areaPath} fill={accent.soft} />}
                <path
                  d={linePath}
                  fill="none"
                  stroke={accent.main}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Next-step OLS Forecast segment */}
                {includeForecast && (
                  <>
                    <line
                      x1={getX(points.length - 1)}
                      y1={getY(points[points.length - 1].value)}
                      x2={forecastX}
                      y2={forecastY}
                      stroke={accent.main}
                      strokeDasharray="4 4"
                      strokeWidth={2}
                      opacity={0.75}
                    />
                    <circle
                      cx={forecastX}
                      cy={forecastY}
                      r={4.5}
                      fill={surfaceBg}
                      stroke={accent.main}
                      strokeWidth={2}
                    />
                  </>
                )}

                {/* Interactive data points */}
                {points.map((pt, idx) => {
                  const isAnomaly = showAiInsights && anomalyIndices.has(idx);
                  const isSelected = activeIdx === idx;
                  const cxPos = getX(idx);
                  const cyPos = getY(pt.value);
                  return (
                    <g key={`${pt.label}-${idx}`}>
                      <circle
                        cx={cxPos}
                        cy={cyPos}
                        r={isSelected ? 6.5 : isAnomaly ? 5.5 : 3.5}
                        fill={isAnomaly ? '#f43f5e' : accent.main}
                        stroke={isSelected ? '#ffffff' : surfaceBg}
                        strokeWidth={isSelected ? 2 : 1.5}
                        style={{ cursor: 'pointer', transition: 'r 120ms ease' }}
                        onMouseEnter={() => setHoveredIdx(idx)}
                        onClick={() => setPinnedIdx((prev) => (prev === idx ? null : idx))}
                      />
                      {/* Larger invisible hit area for easy hover */}
                      <circle
                        cx={cxPos}
                        cy={cyPos}
                        r={12}
                        fill="transparent"
                        style={{ cursor: 'pointer' }}
                        onMouseEnter={() => setHoveredIdx(idx)}
                        onClick={() => setPinnedIdx((prev) => (prev === idx ? null : idx))}
                      />
                    </g>
                  );
                })}
              </>
            ) : (
              /* Bar Chart Mode */
              points.map((pt, idx) => {
                const isAnomaly = showAiInsights && anomalyIndices.has(idx);
                const isSelected = activeIdx === idx;
                const barGap = 4;
                const barW = Math.max(6, plotW / points.length - barGap);
                const barX = padX + (idx / points.length) * plotW + barGap / 2;
                const barY = getY(pt.value);
                const barH = Math.max(2, padY + plotH - barY);
                return (
                  <rect
                    key={`${pt.label}-${idx}`}
                    x={barX}
                    y={barY}
                    width={barW}
                    height={barH}
                    rx={3}
                    fill={isAnomaly ? '#f43f5e' : accent.main}
                    opacity={isSelected ? 1 : 0.85}
                    stroke={isSelected ? '#ffffff' : 'none'}
                    strokeWidth={isSelected ? 1.5 : 0}
                    style={{ cursor: 'pointer', transition: 'opacity 120ms ease' }}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onClick={() => setPinnedIdx((prev) => (prev === idx ? null : idx))}
                  />
                );
              })
            )}
          </svg>

          {/* Interactive Hover / Pinned Tooltip */}
          {activePoint && (
            <div
              data-testid="chart-tooltip"
              className={cx(css`
                position: absolute;
                top: 8px;
                right: 10px;
                background: rgba(17, 24, 39, 0.92);
                color: #f9fafb;
                border: 1px solid ${anomalyIndices.has(activePoint.index) ? '#f43f5e' : accent.border};
                border-radius: 6px;
                padding: 4px 8px;
                font-size: 11px;
                pointer-events: none;
              `)}
            >
              <strong>{activePoint.label}</strong>: {activePoint.value.toFixed(2)}
              {showAiInsights && anomalyIndices.has(activePoint.index) && (
                <span style={{ color: '#fb7185', marginLeft: 6 }}>
                  z={anomalyIndices.get(activePoint.index)?.toFixed(2)}σ
                </span>
              )}
              {pinnedIdx === activePoint.index && <span style={{ color: '#9ca3af', marginLeft: 6 }}>(pinned)</span>}
            </div>
          )}
        </div>
      )}

      {/* Client-side AI Insight Card */}
      {showAiInsights && (
        <div
          data-testid="ai-insight-card"
          style={{
            background: surfaceBg,
            border: `1px solid ${statusMeta.border}`,
            borderLeft: `3px solid ${statusMeta.fg}`,
            borderRadius: 6,
            padding: isCompact ? '5px 8px' : '7px 10px',
            fontSize: isCompact ? 11 : 12,
            lineHeight: 1.4,
            flexShrink: 0,
          }}
        >
          <span style={{ fontWeight: 700, color: statusMeta.fg, marginRight: 6 }}>AI Insight:</span>
          <span style={{ color: textColor }}>{insight.summary}</span>
        </div>
      )}

      {/* Footer */}
      <div className={footerClass}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <span>Min: {insight.min.toFixed(1)}</span>
          <span>Avg: {insight.avg.toFixed(1)}</span>
          <span>Max: {insight.max.toFixed(1)}</span>
          <span>
            Trend: <strong>{insight.trend}</strong> ({changeSign}
            {insight.changePct.toFixed(1)}%)
          </span>
        </div>
        {options.showSeriesCount && (
          <div
            data-testid="simple-panel-series-counter"
            style={{ fontSize: SERIES_FONT_SIZE[seriesCountSize], fontWeight: 600 }}
          >
            Number of series: {data.series.length}
          </div>
        )}
      </div>
    </div>
  );
};
