export type SeriesSize = 'sm' | 'md' | 'lg';
export type ChartMode = 'line' | 'bar' | 'summary';
export type AccentTheme = 'blue' | 'emerald' | 'amber' | 'rose' | 'purple';

export interface SimpleOptions {
  text: string;
  showSeriesCount: boolean;
  seriesCountSize: SeriesSize;
  chartMode: ChartMode;
  accentTheme: AccentTheme;
  showAiInsights: boolean;
  anomalyThreshold: number;
  showForecast: boolean;
}

export interface DataPoint {
  index: number;
  label: string;
  value: number;
  timestamp?: number;
  seriesName: string;
}

export interface AnomalyPoint {
  index: number;
  label: string;
  value: number;
  zScore: number;
  direction: 'spike' | 'drop';
}

export type TrendDirection = 'rising' | 'falling' | 'stable' | 'volatile';
export type InsightStatus = 'normal' | 'watch' | 'anomaly';

export interface AiInsightResult {
  count: number;
  min: number;
  max: number;
  avg: number;
  stdDev: number;
  latest: number;
  changePct: number;
  volatilityCv: number;
  slope: number;
  intercept: number;
  rSquared: number;
  forecastNext: number;
  trend: TrendDirection;
  status: InsightStatus;
  anomalies: AnomalyPoint[];
  peakPoint: DataPoint;
  summary: string;
}
