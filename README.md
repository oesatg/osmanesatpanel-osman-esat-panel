# Osman Esat Panel (osman-esat-panel)

Custom Grafana panel plugin built and verified locally with Docker Compose on Ubuntu-22.04 (WSL2).

## Author & UI Customization
- Author: Osman Esat Gürler
- UI label: src/components/SimplePanel.tsx renders Developed by Osman Esat Gürler in the panel.
- AI / LLM notice: No AI/LLM features or external AI APIs are used in this plugin.

## Environment & Project Path
- WSL Distro: Ubuntu-22.04 (WSL2) with Docker Desktop WSL integration enabled
- Project directory: ~/projects/osmanesatpanel-osman-esat-panel

## Build & Run
npm install
npm run typecheck
npm run build
docker compose up -d

## Verification
1. Open http://localhost:3000.
2. Check Administration -> Plugins and data -> Plugins for Osman Esat Panel (1.0.0).
3. Open Provisioned osman esat panel dashboard and confirm Developed by Osman Esat Gürler is visible.

Note: Local development builds are unsigned, so Grafana may show an Unsigned plugin signature warning.
