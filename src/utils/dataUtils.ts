import { DataFrame, FieldType } from '@grafana/data';
import { DataPoint } from '../types';

function formatTimestamp(ts: number): string {
  const date = new Date(ts);
  if (Number.isNaN(date.getTime())) {
    return String(ts);
  }
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

/**
 * Extracts normalized numeric data points from the first Grafana DataFrame
 * containing a numeric field. Safe against empty or heterogeneous frames.
 */
export function extractSeriesPoints(series: DataFrame[]): {
  points: DataPoint[];
  seriesName: string;
} {
  for (const frame of series) {
    const numberField = frame.fields.find((f) => f.type === FieldType.number);
    if (!numberField || numberField.values.length === 0) {
      continue;
    }

    const timeField = frame.fields.find((f) => f.type === FieldType.time);
    const stringField = frame.fields.find((f) => f.type === FieldType.string);
    const seriesName = frame.name || numberField.name || 'Series';

    const points: DataPoint[] = [];
    for (let i = 0; i < numberField.values.length; i++) {
      const rawVal = Number(numberField.values[i]);
      if (!Number.isFinite(rawVal)) {
        continue;
      }

      const rawTime = timeField ? Number(timeField.values[i]) : undefined;
      const rawLabel = stringField ? String(stringField.values[i]) : undefined;

      let label = rawLabel || `#${i + 1}`;
      if (!rawLabel && rawTime !== undefined && Number.isFinite(rawTime)) {
        label = formatTimestamp(rawTime);
      }

      points.push({
        index: points.length,
        label,
        value: rawVal,
        timestamp: rawTime !== undefined && Number.isFinite(rawTime) ? rawTime : undefined,
        seriesName,
      });
    }

    if (points.length > 0) {
      return { points, seriesName };
    }
  }

  return { points: [], seriesName: 'No Series' };
}
