# BBGM Analysis

Statistical analysis of simulated [Basketball GM](https://basketball-gm.com) seasons in **R** and **DuckDB** to identify which player rating attributes and skill tags actually drive winning basketball by position.

## Architecture

```text
data/BBGM.RDS (or any BBGM .json export)
  └─▶ R/01_build_database.R + sql/01_schema_and_views.sql
        └─▶ clean_data/BBGM.duckdb (7 normalized tables + 4 analytical views)
              └─▶ R/02_statistical_modeling.R
                    └─▶ outputs/model_results.json + CSV tables
                          └─▶ R/03_build_dashboard.R
                                └─▶ dashboard/index.html (Visual Dashboard + Half-Page Report)
```

## Quick Start

```bash
# Run the full ETL -> Modeling -> Dashboard pipeline
just all

# Or run each stage directly
Rscript R/01_build_database.R
Rscript R/02_statistical_modeling.R
Rscript R/03_build_dashboard.R

# Open the self-contained dashboard & half-page report
just serve
```

You can also open `dashboard/index.html` directly in any browser (no server required), or pass a new Basketball GM `.json` league export to `just etl path/to/league.json`.

## Statistical Models

1. **Game-Level Win & Point-Margin Model (10-Fold CV)** — Aggregates minutes-weighted team rating differentials per regular-season game (`N = 1,231`) and compares OVR-only baseline, 15-attribute OLS/Logistic, and CV-tuned Ridge regression with bootstrap 95% confidence intervals and VIF collinearity diagnostics.
2. **Positional Attribute Importance (`PG`, `SG`, `SF`, `PF`, `C` + `Guard`, `Wing`, `Big`)** — Minutes-weighted Ridge regression on standardized ratings predicting `BPM`, `OBPM`, `DBPM`, and `WS/48` across qualified rotation players (`≥ 250` min), with 95% bootstrap CIs.
3. **Nonlinearity (`mgcv` GAM) & Skill-Tag Synergy** — Smooth partial-effect curves testing linear vs. diminishing/threshold returns across key ratings, plus OVR- and position-adjusted `BPM` premiums for BBGM synergy tags (`B`, `Ps`, `V`, `R`, `Dp`, `Po`, `A`, `Di`, `3`).
4. **Team Expected Wins & Value-Over-OVR Scouting** — Out-of-fold model expected wins (`xWins`) vs. actual wins and Pythagorean wins for all 30 teams, plus Hidden Gems and Overrated `OVR` player profiles.

## Browser Extension (BBGM GM Copilot)

`extension/` contains a TypeScript **Manifest V3** browser extension for [play.basketball-gm.com](https://play.basketball-gm.com) that reads your active league's local `IndexedDB` (read-only) and scores players using the positional Ridge weights exported by `R/02_statistical_modeling.R`.

- **Roster:** Projected top-10 `xWins`, payroll vs. cap, contract Surplus Value (`$M`), and `Edge vs. OVR`.
- **Free Agents:** Ranks free agents by Surplus Value (`$M`), `xWins / $10M`, `xBPM`, or `Edge vs. OVR` with position & max-ask filters.
- **Draft Board:** Scores draft prospects (`tid = -2`) on modeled `xBPM`, age/potential upside, and linear-scaling core (`hgt`, `oiq`, `diq`, `reb`).
- **Trade Lab:** Interactive multi-player trade evaluator computing **Net Δ xWins**, **Net Δ xBPM**, **Net Δ Salary**, and **Net Surplus ($M)**.

```bash
# Typecheck, bundle into extension/dist/, and run unit tests
just extension
```

To install locally in **Chrome / Brave / Edge**: open `chrome://extensions`, enable **Developer mode**, click **Load unpacked**, and select `extension/dist/`. In **Firefox**: open `about:debugging#/runtime/this-firefox` → **Load Temporary Add-on** → select `extension/dist/manifest.json`.

## Dashboard & Half-Page Report


`dashboard/index.html` includes two modes (persisted in URL hash):
- **Visual Dashboard**: Interactive position & metric filters (`BPM` / `OBPM` / `DBPM` / `WS/48`), game-level margin drivers + 10-fold CV table, GAM nonlinearity explorer, skill-tag synergy table, team `xWins` scatter plot, and Hidden Gems / Overrated `OVR` scout tables.
- **Half-Page Report**: High-density, print-ready executive scouting brief (`@media print` formatted for clean one-frame screenshots or PDF export).
