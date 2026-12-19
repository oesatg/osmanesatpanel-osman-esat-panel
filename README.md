# Osman Esat Panel (`osmanesatpanel-osmanesat-panel`)

Interactive Grafana panel plugin with responsive multi-mode visualizations and a **100% client-side statistical AI anomaly detection & forecasting engine**, built for **MIS 233.01 Advanced Web Development (Boğaziçi University)**.

- **Author:** Osman Esat Gürler
- **UI Attribution:** Displays `Developed by Osman Esat Gürler` on every panel state (including empty/no-data queries).
- **GitHub Repository:** https://github.com/oesatg/osmanesatpanel-osman-esat-panel
- **Demo Video (YouTube):** https://youtu.be/cwj_yAHwqiY

## Key Features

1. **Real Grafana Query Rendering:** Parses numeric, time, and string fields from any Grafana `DataFrame` (`src/utils/dataUtils.ts`) and renders live statistics (Min, Avg, Max, Latest, Change %).
2. **3 Visualization Modes:** Switch seamlessly between **Line / Area** (with forecast marker), **Bar**, and **KPI Summary** modes directly from the panel options.
3. **Interactive Hover & Click Inspection:** Hover over any data point or bar to view exact values (and Z-score if anomalous); click a point to pin/unpin the tooltip.
4. **Client-Side AI Insight Engine (`src/utils/aiInsights.ts`):**
   - **Z-Score Anomaly Detection:** Flags sudden spikes/drops beyond a configurable sigma threshold (`1.0σ`–`3.5σ`).
   - **OLS Linear Regression Forecast:** Computes trend slope, $R^2$ goodness-of-fit, and a 1-step-ahead forecast plotted on the line chart.
   - **Volatility Classification:** Computes coefficient of variation (CV) and assigns a live status badge (`NORMAL`, `WATCH`, or `ANOMALY`).
   - **Automated Natural-Language Summary:** Generates a concise executive insight sentence inside the panel with zero external API calls or API keys.
5. **Customization & Responsive Layout:** 5 accent color themes (`blue`, `emerald`, `amber`, `rose`, `purple`), custom subtitle text, AI/forecast toggles, series counter with size options, and automatic compact layout adjustment when resized.

## Claimed Bonuses (MIS 233.01 Rubric)

| Category | Claimed | Evidence / Location |
| :--- | :---: | :--- |
| **Required (90%)** | Yes | Builds, loads in Grafana, and renders `Developed by Osman Esat Gürler` in both data and no-data states. |
| **Documentation & Video (10%)** | Yes | This README + 1–2 min demo video + screenshots + provisioned `dashboard.json`. |
| **Datasource usage (+1)** | Yes | Reads real series data from Grafana's provisioned `grafana-testdata-datasource` (`provisioning/dashboards/dashboard.json`). |
| **Panel ops (1–15)** | Yes | 3 chart modes (Line/Bar/KPI), 5 color themes, 8 panel options, hover/click pin tooltips, responsive sizing, persistent author badge. |
| **AI (1–10 + VBB candidate)** | Yes | Original client-side statistical AI engine (`src/utils/aiInsights.ts`): Z-score anomaly detection, OLS regression forecast with $R^2$, volatility scoring, and NL executive summary — zero external LLM dependency. |
| **GitHub (+1)** | Yes | Public repository: https://github.com/oesatg/osmanesatpanel-osman-esat-panel |
| **Documentation (+1)** | Yes | Structured setup, architecture, AI methodology, and bonus matrix in `README.md`. |
| **Good code (1–3)** | Yes | Modular TypeScript separation (`types.ts`, `utils/dataUtils.ts`, `utils/aiInsights.ts`, `components/SimplePanel.tsx`, `module.ts`). |
| **YouTube (+1)** | Yes | Published demo video: https://youtu.be/cwj_yAHwqiY |
| **Test (+1)** | Yes | Jest unit tests (`src/utils/aiInsights.test.ts`) + Playwright E2E tests (`tests/panel.spec.ts`). |

## Architecture

```text
src/
├── components/
│   └── SimplePanel.tsx       # Responsive UI, SVG charts, hover/click tooltip, AI insight card
├── utils/
│   ├── aiInsights.ts         # Z-score anomaly detection, OLS regression forecast, NL summary
│   ├── aiInsights.test.ts    # Jest unit tests for the client-side AI engine
│   └── dataUtils.ts          # Safe Grafana DataFrame -> DataPoint[] extractor
├── module.ts                 # PanelPlugin options configuration
├── plugin.json               # Plugin metadata (author, description, links)
└── types.ts                  # Shared TypeScript interfaces
tests/
└── panel.spec.ts             # Playwright end-to-end tests
provisioning/
└── dashboards/dashboard.json # 3-panel demo dashboard (Line+AI anomaly, No-Data, KPI Summary)
```

## Build, Test & Run

### Environment
- WSL Distro: Ubuntu-22.04 (WSL2) with Docker Desktop WSL integration enabled
- Node.js (via `nvm`): `>= 24.5`

### Commands
```bash
npm install
npm run typecheck
npm run test:ci
npm run build
docker compose up -d
```

## Verification
1. Open `http://localhost:3000`.
2. Navigate to **Administration → Plugins and data → Plugins** and confirm **Osman Esat Panel (1.0.0)** by **Osman Esat Gürler** is loaded.
3. Open **Dashboards → Provisioned osman esat panel dashboard**:
   - **Panel 1:** Shows the Line/Area chart with the `14:00` spike (`118`) highlighted in red, the dashed next-step forecast point, `AI: ANOMALY` badge, and executive summary.
   - **Panel 2:** Shows the empty-query fallback (`No data`) with `Developed by Osman Esat Gürler` still visible.
   - **Panel 3:** Shows the 4-card **KPI Summary** mode.
4. Edit any panel to switch chart modes (`Line` / `Bar` / `KPI Summary`), change accent colors, or adjust the **Anomaly sensitivity (Z-score σ)** slider.

*Note: Local development builds are unsigned, so Grafana displays the expected Unsigned plugin signature warning.*
