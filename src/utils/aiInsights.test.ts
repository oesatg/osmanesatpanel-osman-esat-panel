import { analyzeSeries } from './aiInsights';
import { DataPoint } from '../types';

function makePoints(values: number[]): DataPoint[] {
  return values.map((value, index) => ({
    index,
    label: `T${index + 1}`,
    value,
    seriesName: 'TestSeries',
  }));
}

describe('analyzeSeries (client-side AI engine)', () => {
  it('returns null for empty data', () => {
    expect(analyzeSeries([])).toBeNull();
  });

  it('detects upward linear trend with high R^2 and forecast', () => {
    const result = analyzeSeries(makePoints([10, 20, 30, 40, 50]), 2.0);
    expect(result).not.toBeNull();
    expect(result?.trend).toBe('rising');
    expect(result?.rSquared).toBeCloseTo(1, 3);
    expect(result?.forecastNext).toBeCloseTo(60, 1);
    expect(result?.anomalies.length).toBe(0);
    expect(result?.status).toBe('watch');
  });

  it('flags a sharp Z-score spike as an anomaly', () => {
    const result = analyzeSeries(makePoints([20, 21, 19, 20, 22, 20, 21, 19, 20, 95]), 1.8);
    expect(result).not.toBeNull();
    expect(result?.status).toBe('anomaly');
    expect(result?.anomalies.length).toBe(1);
    expect(result?.anomalies[0].direction).toBe('spike');
    expect(result?.anomalies[0].value).toBe(95);
    expect(result?.summary).toContain('anomaly');
  });

  it('handles a constant series without division-by-zero errors', () => {
    const result = analyzeSeries(makePoints([42, 42, 42, 42]), 1.5);
    expect(result).not.toBeNull();
    expect(result?.stdDev).toBe(0);
    expect(result?.anomalies.length).toBe(0);
    expect(result?.trend).toBe('stable');
  });
});
