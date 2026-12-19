import { AiInsightResult, AnomalyPoint, DataPoint, InsightStatus, TrendDirection } from '../types';

/**
 * Pure client-side statistical / AI insight engine.
 * Runs locally in the browser with zero external API keys or data leakage:
 *  - Z-score anomaly detection (spikes and drops beyond user-defined sigma threshold)
 *  - Ordinary Least Squares (OLS) linear regression trend & 1-step-ahead forecast
 *  - Coefficient of variation (CV) volatility assessment
 *  - Automated natural-language executive summary generation
 */
export function analyzeSeries(points: DataPoint[], zThreshold = 2.0): AiInsightResult | null {
  if (!points.length) {
    return null;
  }

  const values = points.map((p) => p.value);
  const count = values.length;
  const sum = values.reduce((acc, v) => acc + v, 0);
  const avg = sum / count;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const first = values[0];
  const latest = values[count - 1];

  const variance = values.reduce((acc, v) => acc + (v - avg) * (v - avg), 0) / count;
  const stdDev = Math.sqrt(variance);
  const changePct = first !== 0 ? ((latest - first) / Math.abs(first)) * 100 : 0;
  const volatilityCv = avg !== 0 ? (stdDev / Math.abs(avg)) * 100 : 0;

  let peakPoint = points[0];
  for (const pt of points) {
    if (pt.value > peakPoint.value) {
      peakPoint = pt;
    }
  }

  // Z-score anomaly detection
  const safeThreshold = Math.max(0.5, zThreshold);
  const anomalies: AnomalyPoint[] = [];
  if (stdDev > 0 && count >= 3) {
    points.forEach((pt, idx) => {
      const z = (pt.value - avg) / stdDev;
      if (Math.abs(z) >= safeThreshold) {
        anomalies.push({
          index: idx,
          label: pt.label,
          value: pt.value,
          zScore: z,
          direction: z > 0 ? 'spike' : 'drop',
        });
      }
    });
  }

  // OLS Linear regression for trend & next-step forecast
  let slope = 0;
  let intercept = avg;
  let rSquared = 0;
  if (count >= 2) {
    const xMean = (count - 1) / 2;
    let num = 0;
    let den = 0;
    for (let i = 0; i < count; i++) {
      const dx = i - xMean;
      num += dx * (values[i] - avg);
      den += dx * dx;
    }
    slope = den !== 0 ? num / den : 0;
    intercept = avg - slope * xMean;

    let ssTot = 0;
    let ssRes = 0;
    for (let i = 0; i < count; i++) {
      const predicted = intercept + slope * i;
      ssTot += (values[i] - avg) * (values[i] - avg);
      ssRes += (values[i] - predicted) * (values[i] - predicted);
    }
    rSquared = ssTot > 0 ? Math.max(0, Math.min(1, 1 - ssRes / ssTot)) : 0;
  }

  const forecastNext = intercept + slope * count;

  // Trend classification
  let trend: TrendDirection = 'stable';
  if (volatilityCv > 45 && rSquared < 0.35) {
    trend = 'volatile';
  } else if (changePct > 8 && slope > 0) {
    trend = 'rising';
  } else if (changePct < -8 && slope < 0) {
    trend = 'falling';
  }

  // Severity status
  let status: InsightStatus = 'normal';
  if (anomalies.length > 0) {
    status = 'anomaly';
  } else if (volatilityCv > 35 || Math.abs(changePct) > 25) {
    status = 'watch';
  }

  const summary = buildSummary({
    count,
    changePct,
    trend,
    anomalies,
    peakPoint,
    forecastNext,
    rSquared,
  });

  return {
    count,
    min,
    max,
    avg,
    stdDev,
    latest,
    changePct,
    volatilityCv,
    slope,
    intercept,
    rSquared,
    forecastNext,
    trend,
    status,
    anomalies,
    peakPoint,
    summary,
  };
}

interface SummaryInput {
  count: number;
  changePct: number;
  trend: TrendDirection;
  anomalies: AnomalyPoint[];
  peakPoint: DataPoint;
  forecastNext: number;
  rSquared: number;
}

function buildSummary({
  count,
  changePct,
  trend,
  anomalies,
  peakPoint,
  forecastNext,
  rSquared,
}: SummaryInput): string {
  const pctStr = `${changePct >= 0 ? '+' : ''}${changePct.toFixed(1)}%`;
  const trendText: Record<TrendDirection, string> = {
    rising: `upward trend (${pctStr})`,
    falling: `downward trend (${pctStr})`,
    stable: `relatively stable (${pctStr})`,
    volatile: `highly volatile (${pctStr})`,
  };

  const anomalyPart =
    anomalies.length > 0
      ? `Detected ${anomalies.length} ${anomalies.length === 1 ? 'anomaly' : 'anomalies'} (strongest at ${
          anomalies.reduce((a, b) => (Math.abs(b.zScore) > Math.abs(a.zScore) ? b : a)).label
        }).`
      : `No statistical anomalies found.`;

  const forecastPart =
    count >= 3
      ? `Next-step forecast: ${forecastNext.toFixed(1)} (R²=${(rSquared * 100).toFixed(0)}%).`
      : '';

  return `Series shows ${trendText[trend]} with peak ${peakPoint.value.toFixed(1)} at ${peakPoint.label}. ${anomalyPart} ${forecastPart}`.trim();
}
