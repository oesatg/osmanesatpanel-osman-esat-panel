import { PanelPlugin } from '@grafana/data';
import { SimpleOptions } from './types';
import { SimplePanel } from './components/SimplePanel';

export const plugin = new PanelPlugin<SimpleOptions>(SimplePanel).setPanelOptions((builder) => {
  return builder
    .addTextInput({
      path: 'text',
      name: 'Subtitle text',
      description: 'Custom subtitle displayed inside the panel header',
      defaultValue: 'Real-time metric overview & AI insights',
    })
    .addRadio({
      path: 'chartMode',
      name: 'Visualization mode',
      description: 'Choose how Grafana query data is visualized',
      defaultValue: 'line',
      settings: {
        options: [
          { value: 'line', label: 'Line' },
          { value: 'bar', label: 'Bar' },
          { value: 'summary', label: 'KPI Summary' },
        ],
      },
    })
    .addSelect({
      path: 'accentTheme',
      name: 'Accent color theme',
      defaultValue: 'blue',
      settings: {
        options: [
          { value: 'blue', label: 'Ocean Blue' },
          { value: 'emerald', label: 'Emerald Green' },
          { value: 'amber', label: 'Amber Gold' },
          { value: 'rose', label: 'Rose Red' },
          { value: 'purple', label: 'Indigo Purple' },
        ],
      },
    })
    .addBooleanSwitch({
      path: 'showAiInsights',
      name: 'Enable client-side AI insights',
      description: 'Run Z-score anomaly detection, OLS trend forecasting, and natural-language summaries locally',
      defaultValue: true,
    })
    .addSliderInput({
      path: 'anomalyThreshold',
      name: 'Anomaly sensitivity (Z-score σ)',
      description: 'Lower values flag more points as anomalies',
      defaultValue: 1.8,
      settings: {
        min: 1.0,
        max: 3.5,
        step: 0.1,
      },
      showIf: (config) => config.showAiInsights,
    })
    .addBooleanSwitch({
      path: 'showForecast',
      name: 'Show next-step forecast marker',
      description: 'Plot the linear-regression forecast point on the chart',
      defaultValue: true,
      showIf: (config) => config.showAiInsights && config.chartMode === 'line',
    })
    .addBooleanSwitch({
      path: 'showSeriesCount',
      name: 'Show series counter',
      defaultValue: true,
    })
    .addRadio({
      path: 'seriesCountSize',
      defaultValue: 'sm',
      name: 'Series counter size',
      settings: {
        options: [
          { value: 'sm', label: 'Small' },
          { value: 'md', label: 'Medium' },
          { value: 'lg', label: 'Large' },
        ],
      },
      showIf: (config) => config.showSeriesCount,
    });
});
