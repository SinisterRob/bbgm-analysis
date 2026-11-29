# justfile — reproducible pipeline for bbgm-analysis

set shell := ["bash", "-euo", "pipefail", "-c"]

# List available recipes
default:
    @just --list

# Run full pipeline: ETL -> Statistical Modeling -> Dashboard -> Extension
all: etl model dashboard extension

# 1. Ingest BBGM export and rebuild clean_data/BBGM.duckdb + analytical views
etl input="data/BBGM.RDS":
    Rscript R/01_build_database.R {{input}}

# 2. Run Ridge/GAM/synergy/xWins statistical modeling suite
model:
    Rscript R/02_statistical_modeling.R

# 3. Build self-contained visual dashboard & half-page executive report
dashboard:
    Rscript R/03_build_dashboard.R

# 4. Typecheck, build, and test the Manifest V3 browser extension
extension:
    cd extension && pnpm run typecheck && pnpm run build && pnpm test

# Serve the dashboard locally on port 8787
serve port="8787":
    @echo "Serving dashboard at http://127.0.0.1:{{port}}/index.html"
    python3 -m http.server {{port}} --directory dashboard

# Verify DuckDB row counts and outputs exist
check:
    duckdb -readonly clean_data/BBGM.duckdb -c "SELECT 'teams' AS tbl, COUNT(*) AS n FROM teams UNION ALL SELECT 'games', COUNT(*) FROM games UNION ALL SELECT 'player_ratings', COUNT(*) FROM player_ratings UNION ALL SELECT 'player_season_stats', COUNT(*) FROM player_season_stats;"
    test -s outputs/model_results.json
    test -s dashboard/index.html
    @echo "All pipeline artifacts verified."
