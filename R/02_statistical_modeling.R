#!/usr/bin/env Rscript
# R/02_statistical_modeling.R
# Expanded statistical modeling suite for BBGM player ratings -> team wins.
# Reads directly from clean_data/BBGM.duckdb via DuckDB CLI and writes
# structured outputs to outputs/model_results.json and outputs/*.csv.

suppressPackageStartupMessages({
  library(dplyr)
  library(tidyr)
  library(data.table)
  library(jsonlite)
  library(mgcv)
})

set.seed(42)

script_arg <- grep("^--file=", commandArgs(trailingOnly = FALSE), value = TRUE)
repo_root <- if (length(script_arg) > 0L) {
  normalizePath(file.path(dirname(sub("^--file=", "", script_arg[1])), ".."),
                winslash = "/", mustWork = TRUE)
} else {
  normalizePath(getwd(), winslash = "/", mustWork = TRUE)
}

source(file.path(repo_root, "R", "00_functions.R"))

db_path    <- file.path(repo_root, "clean_data", "BBGM.duckdb")
output_dir <- file.path(repo_root, "outputs")
dir.create(output_dir, recursive = TRUE, showWarnings = FALSE)

duckdb_bin <- Sys.which("duckdb")
if (!nzchar(duckdb_bin) || !file.exists(db_path)) {
  stop("DuckDB database not found at ", db_path, ". Run Rscript R/01_build_database.R first.")
}

# Helper: execute a DuckDB SQL query and return a data.table via CSV stdout.
query_duckdb <- function(sql) {
  tmp_csv <- tempfile(fileext = ".csv")
  on.exit(unlink(tmp_csv), add = TRUE)
  copy_sql <- sprintf("COPY (%s) TO '%s' (HEADER, DELIMITER ',');", sql, tmp_csv)
  status <- system2(duckdb_bin, args = c("-readonly", db_path, "-c", shQuote(copy_sql)))
  if (status != 0L || !file.exists(tmp_csv)) {
    stop("DuckDB query failed.")
  }
  fread(tmp_csv)
}

# Helper: weighted Ridge regression (closed-form, intercept unpenalized).
fit_weighted_ridge <- function(X, y, w = NULL, lambda = 1.0) {
  X <- as.matrix(X)
  y <- as.numeric(y)
  n <- nrow(X)
  p <- ncol(X)
  if (is.null(w)) w <- rep(1, n)
  w <- as.numeric(w)
  w <- w / mean(w)

  # Weighted centering so intercept is unpenalized.
  sw <- sum(w)
  x_mean <- colSums(X * w) / sw
  y_mean <- sum(y * w) / sw
  Xc <- sweep(X, 2, x_mean, "-")
  yc <- y - y_mean

  # Weighted Gram matrix.
  XtWX <- crossprod(Xc * sqrt(w))
  XtWy <- crossprod(Xc, w * yc)
  beta <- as.numeric(solve(XtWX + diag(lambda, p), XtWy))
  names(beta) <- colnames(X)
  intercept <- y_mean - sum(x_mean * beta)

  list(intercept = intercept, beta = beta, lambda = lambda)
}

predict_ridge <- function(fit, X) {
  as.numeric(fit$intercept + as.matrix(X) %*% fit$beta)
}

# Helper: choose Ridge lambda via K-fold CV (minimizing weighted MSE).
cv_weighted_ridge <- function(X, y, w = NULL, lambdas = 10^seq(-1, 3.5, length.out = 25), k = 5L) {
  n <- nrow(X)
  if (is.null(w)) w <- rep(1, n)
  folds <- sample(rep(seq_len(k), length.out = n))
  cv_mse <- numeric(length(lambdas))

  for (li in seq_along(lambdas)) {
    lam <- lambdas[li]
    preds <- numeric(n)
    for (f in seq_len(k)) {
      tr <- folds != f
      va <- folds == f
      fit <- fit_weighted_ridge(X[tr, , drop = FALSE], y[tr], w[tr], lambda = lam)
      preds[va] <- predict_ridge(fit, X[va, , drop = FALSE])
    }
    cv_mse[li] <- sum(w * (y - preds)^2) / sum(w)
  }

  best_idx <- which.min(cv_mse)
  best_lam <- lambdas[best_idx]
  full_fit <- fit_weighted_ridge(X, y, w, lambda = best_lam)
  full_fit$cv_rmse <- sqrt(cv_mse[best_idx])
  full_fit$cv_r2   <- 1 - cv_mse[best_idx] / (sum(w * (y - weighted.mean(y, w))^2) / sum(w))
  full_fit
}

# Helper: ROC AUC without external dependencies (Mann-Whitney U).
compute_auc <- function(y_true, y_prob) {
  y_true <- as.integer(y_true)
  pos <- y_prob[y_true == 1L]
  neg <- y_prob[y_true == 0L]
  if (length(pos) == 0L || length(neg) == 0L) return(NA_real_)
  r <- rank(c(pos, neg))
  n1 <- length(pos)
  n0 <- length(neg)
  (sum(r[seq_len(n1)]) - n1 * (n1 + 1) / 2) / (n1 * n0)
}

# Helper: VIF for each column of a numeric matrix.
compute_vif <- function(X) {
  X <- as.matrix(X)
  p <- ncol(X)
  vifs <- numeric(p)
  names(vifs) <- colnames(X)
  for (j in seq_len(p)) {
    fit <- lm(X[, j] ~ X[, -j])
    r2 <- summary(fit)$r.squared
    vifs[j] <- if (is.na(r2) || r2 >= 0.9999) Inf else 1 / (1 - r2)
  }
  vifs
}

cat("[MODEL] Loading analytical views from clean_data/BBGM.duckdb...\n")
game_ratings_dt <- query_duckdb("SELECT * FROM v_game_team_weighted_ratings WHERE playoffs = false")
player_base_dt  <- query_duckdb("SELECT * FROM v_player_modeling_base")
team_summary_dt <- query_duckdb("SELECT * FROM v_team_season_summary ORDER BY wins DESC, avg_margin DESC")
player_skills_dt <- query_duckdb("SELECT * FROM player_skills")
games_all_dt    <- query_duckdb("SELECT * FROM games")

# ==============================================================================
# MODEL 1: GAME-LEVEL WIN & MARGIN MODEL (Minutes-Weighted Team Rating Diffs)
# ==============================================================================
cat("[MODEL] Fitting Model 1: Game-level Win & Point Margin models (10-fold CV)...\n")

# Pair each game's two teams into a single game row with deterministic random orientation
# so there is no home/winner ordering bias and no duplicate paired-row leakage.
setorder(game_ratings_dt, gid, tid)
gids <- unique(game_ratings_dt$gid)
# Deterministically pick focal team 1 or 2 per game.
focal_pick <- sample(c(1L, 2L), length(gids), replace = TRUE)
pick_map <- data.table(gid = gids, pick = focal_pick)

gr_indexed <- game_ratings_dt[, row_idx := seq_len(.N), by = gid]
gr_indexed <- merge(gr_indexed, pick_map, by = "gid")
focal_dt <- gr_indexed[row_idx == pick]
opp_dt   <- gr_indexed[row_idx != pick]

game_pair_dt <- merge(
  focal_dt, opp_dt,
  by = c("gid", "season", "playoffs"),
  suffixes = c("_f", "_o")
)

w_cols <- paste0("w_", BBGM_RATING_COLS)
diff_mat <- sapply(w_cols, function(col) {
  game_pair_dt[[paste0(col, "_f")]] - game_pair_dt[[paste0(col, "_o")]]
})
colnames(diff_mat) <- BBGM_RATING_COLS

# Standardize differentials so coefficients = margin points per +1 SD team advantage.
diff_sds <- apply(diff_mat, 2, sd, na.rm = TRUE)
diff_z   <- scale(diff_mat, center = TRUE, scale = diff_sds)
diff_ovr <- game_pair_dt$w_ovr_f - game_pair_dt$w_ovr_o
y_margin <- game_pair_dt$margin_f
y_win    <- as.integer(game_pair_dt$won_f)

# 10-fold CV across games.
n_games <- nrow(game_pair_dt)
k_folds <- 10L
game_folds <- sample(rep(seq_len(k_folds), length.out = n_games))

oof_ovr_margin   <- numeric(n_games)
oof_ols_margin   <- numeric(n_games)
oof_ridge_margin <- numeric(n_games)
oof_ovr_prob     <- numeric(n_games)
oof_logit_prob   <- numeric(n_games)
oof_ridge_prob   <- numeric(n_games)

# Select global Ridge lambda on game diffs first via inner CV, then evaluate cleanly per fold.
for (f in seq_len(k_folds)) {
  tr <- game_folds != f
  va <- game_folds == f

  # 1) OVR-only baseline
  df_tr_ovr <- data.frame(y_margin = y_margin[tr], y_win = y_win[tr], diff_ovr = diff_ovr[tr])
  df_va_ovr <- data.frame(diff_ovr = diff_ovr[va])
  m_ovr_lm  <- lm(y_margin ~ diff_ovr, data = df_tr_ovr)
  m_ovr_glm <- glm(y_win ~ diff_ovr, data = df_tr_ovr, family = binomial())
  oof_ovr_margin[va] <- predict(m_ovr_lm, newdata = df_va_ovr)
  oof_ovr_prob[va]   <- predict(m_ovr_glm, newdata = df_va_ovr, type = "response")

  # 2) Full 15-attribute OLS & Logistic
  df_tr_15 <- cbind(data.frame(y_margin = y_margin[tr], y_win = y_win[tr]), as.data.frame(diff_z[tr, , drop = FALSE]))
  df_va_15 <- as.data.frame(diff_z[va, , drop = FALSE])
  m_15_lm  <- lm(y_margin ~ ., data = df_tr_15[, c("y_margin", BBGM_RATING_COLS)])
  m_15_glm <- glm(y_win ~ ., data = df_tr_15[, c("y_win", BBGM_RATING_COLS)], family = binomial())
  oof_ols_margin[va] <- predict(m_15_lm, newdata = df_va_15)
  oof_logit_prob[va] <- predict(m_15_glm, newdata = df_va_15, type = "response")

  # 3) Ridge-regularized 15-attribute margin + Platt-calibrated win probability
  r_fit <- cv_weighted_ridge(diff_z[tr, , drop = FALSE], y_margin[tr], k = 5L)
  tr_pred <- predict_ridge(r_fit, diff_z[tr, , drop = FALSE])
  va_pred <- predict_ridge(r_fit, diff_z[va, , drop = FALSE])
  oof_ridge_margin[va] <- va_pred
  platt <- glm(y_win[tr] ~ tr_pred, family = binomial())
  oof_ridge_prob[va] <- predict(platt, newdata = data.frame(tr_pred = va_pred), type = "response")
}

calc_game_metrics <- function(y_m, pred_m, y_w, pred_p) {
  eps <- 1e-6
  p_clip <- pmin(pmax(pred_p, eps), 1 - eps)
  list(
    margin_rmse = round(sqrt(mean((y_m - pred_m)^2)), 3),
    margin_r2   = round(1 - sum((y_m - pred_m)^2) / sum((y_m - mean(y_m))^2), 4),
    win_auc     = round(compute_auc(y_w, pred_p), 4),
    win_acc     = round(mean((pred_p >= 0.5) == (y_w == 1L)), 4),
    brier       = round(mean((y_w - pred_p)^2), 4),
    log_loss    = round(-mean(y_w * log(p_clip) + (1 - y_w) * log(1 - p_clip)), 4)
  )
}

game_cv_comparison <- list(
  ovr_baseline = c(list(model = "OVR Differential Only"),
                   calc_game_metrics(y_margin, oof_ovr_margin, y_win, oof_ovr_prob)),
  ols_15       = c(list(model = "15-Attribute OLS / Logistic"),
                   calc_game_metrics(y_margin, oof_ols_margin, y_win, oof_logit_prob)),
  ridge_15     = c(list(model = "15-Attribute Ridge (CV-Tuned)"),
                   calc_game_metrics(y_margin, oof_ridge_margin, y_win, oof_ridge_prob))
)

# Full-sample Ridge fit + bootstrap 95% CIs + VIFs.
full_game_ridge <- cv_weighted_ridge(diff_z, y_margin, k = 10L)
full_game_ols   <- lm(y_margin ~ ., data = cbind(data.frame(y_margin = y_margin), as.data.frame(diff_z)))
game_vifs       <- compute_vif(diff_z)

n_boot_game <- 400L
boot_game_betas <- matrix(NA_real_, nrow = n_boot_game, ncol = length(BBGM_RATING_COLS))
colnames(boot_game_betas) <- BBGM_RATING_COLS
for (b in seq_len(n_boot_game)) {
  idx <- sample.int(n_games, n_games, replace = TRUE)
  bf <- fit_weighted_ridge(diff_z[idx, , drop = FALSE], y_margin[idx], lambda = full_game_ridge$lambda)
  boot_game_betas[b, ] <- bf$beta
}

# Approximate win probability shift at 50/50 baseline from Platt slope.
full_margin_pred <- predict_ridge(full_game_ridge, diff_z)
full_platt <- glm(y_win ~ full_margin_pred, family = binomial())
platt_slope <- unname(coef(full_platt)[2])

game_attr_effects <- data.table(
  attribute    = BBGM_RATING_COLS,
  label        = unname(BBGM_RATING_LABELS[BBGM_RATING_COLS]),
  category     = unname(BBGM_RATING_CATEGORY[BBGM_RATING_COLS]),
  sd_diff      = round(as.numeric(diff_sds), 3),
  ridge_pts_sd = round(as.numeric(full_game_ridge$beta), 3),
  ci_low       = round(apply(boot_game_betas, 2, quantile, probs = 0.025), 3),
  ci_high      = round(apply(boot_game_betas, 2, quantile, probs = 0.975), 3),
  ols_pts_sd   = round(as.numeric(coef(full_game_ols)[-1]), 3),
  win_prob_pp  = round(as.numeric(full_game_ridge$beta) * platt_slope * 0.25 * 100, 2),
  vif          = round(as.numeric(game_vifs), 2)
)
setorder(game_attr_effects, -ridge_pts_sd)

# ==============================================================================
# MODEL 2: POSITIONAL ATTRIBUTE IMPORTANCE (BPM, OBPM, DBPM, WS/48)
# ==============================================================================
cat("[MODEL] Fitting Model 2: Positional attribute importance (Ridge + Bootstrap 95% CIs)...\n")

qual_dt <- player_base_dt[min >= 250 & !is.na(bpm) & !is.na(ws48)]
cat(sprintf("[MODEL] Qualified rotation sample: %d players (>= 250 regular-season min)\n", nrow(qual_dt)))

# Standardize ratings globally across qualified rotation players so effects are comparable across positions.
global_means <- sapply(BBGM_RATING_COLS, function(c) mean(qual_dt[[c]], na.rm = TRUE))
global_sds   <- sapply(BBGM_RATING_COLS, function(c) sd(qual_dt[[c]], na.rm = TRUE))

fit_group_models <- function(dt, group_name, group_type, n_boot = 300L) {
  X_raw <- as.matrix(dt[, ..BBGM_RATING_COLS])
  X_z   <- sweep(sweep(X_raw, 2, global_means, "-"), 2, global_sds, "/")
  w     <- pmin(dt$min, 2500) # Cap extreme minutes weight gently while weighting rotation players

  fit_bpm  <- cv_weighted_ridge(X_z, dt$bpm,  w = w, k = 5L)
  fit_obpm <- cv_weighted_ridge(X_z, dt$obpm, w = w, k = 5L)
  fit_dbpm <- cv_weighted_ridge(X_z, dt$dbpm, w = w, k = 5L)
  fit_ws48 <- cv_weighted_ridge(X_z, dt$ws48 * 100, w = w, k = 5L) # WS/48 in x100 units (per 4800 min)

  # Bootstrap 95% CI for BPM, OBPM, DBPM.
  n_g <- nrow(dt)
  b_bpm  <- matrix(NA_real_, nrow = n_boot, ncol = ncol(X_z))
  b_obpm <- matrix(NA_real_, nrow = n_boot, ncol = ncol(X_z))
  b_dbpm <- matrix(NA_real_, nrow = n_boot, ncol = ncol(X_z))
  for (b in seq_len(n_boot)) {
    idx <- sample.int(n_g, n_g, replace = TRUE)
    b_bpm[b, ]  <- fit_weighted_ridge(X_z[idx, , drop = FALSE], dt$bpm[idx],  w[idx], lambda = fit_bpm$lambda)$beta
    b_obpm[b, ] <- fit_weighted_ridge(X_z[idx, , drop = FALSE], dt$obpm[idx], w[idx], lambda = fit_obpm$lambda)$beta
    b_dbpm[b, ] <- fit_weighted_ridge(X_z[idx, , drop = FALSE], dt$dbpm[idx], w[idx], lambda = fit_dbpm$lambda)$beta
  }

  coef_dt <- data.table(
    group_type  = group_type,
    group       = group_name,
    n_players   = n_g,
    attribute   = BBGM_RATING_COLS,
    label       = unname(BBGM_RATING_LABELS[BBGM_RATING_COLS]),
    category    = unname(BBGM_RATING_CATEGORY[BBGM_RATING_COLS]),
    bpm_beta    = round(as.numeric(fit_bpm$beta), 3),
    bpm_ci_low  = round(apply(b_bpm, 2, quantile, probs = 0.025), 3),
    bpm_ci_high = round(apply(b_bpm, 2, quantile, probs = 0.975), 3),
    obpm_beta   = round(as.numeric(fit_obpm$beta), 3),
    obpm_ci_low = round(apply(b_obpm, 2, quantile, probs = 0.025), 3),
    obpm_ci_high= round(apply(b_obpm, 2, quantile, probs = 0.975), 3),
    dbpm_beta   = round(as.numeric(fit_dbpm$beta), 3),
    dbpm_ci_low = round(apply(b_dbpm, 2, quantile, probs = 0.025), 3),
    dbpm_ci_high= round(apply(b_dbpm, 2, quantile, probs = 0.975), 3),
    ws48_x100   = round(as.numeric(fit_ws48$beta), 3),
    cv_r2_bpm   = round(fit_bpm$cv_r2, 4),
    cv_r2_obpm  = round(fit_obpm$cv_r2, 4),
    cv_r2_dbpm  = round(fit_dbpm$cv_r2, 4),
    cv_r2_ws48  = round(fit_ws48$cv_r2, 4)
  )
  coef_dt[, rank_bpm := frank(-bpm_beta, ties.method = "min")]
  list(coefs = coef_dt, fit_bpm = fit_bpm, fit_obpm = fit_obpm, fit_dbpm = fit_dbpm)
}

pos_groups <- c("PG", "SG", "SF", "PF", "C")
archetypes <- c("Guard", "Wing", "Big")

all_group_results <- list()
all_group_results[["ALL"]] <- fit_group_models(qual_dt, "ALL", "League")

for (pg in pos_groups) {
  all_group_results[[pg]] <- fit_group_models(qual_dt[pos_group == pg], pg, "Position")
}
for (arch in archetypes) {
  all_group_results[[arch]] <- fit_group_models(qual_dt[archetype == arch], arch, "Archetype")
}

positional_weights_dt <- rbindlist(lapply(all_group_results, `[[`, "coefs"))
fwrite(positional_weights_dt, file.path(output_dir, "positional_attribute_weights.csv"))

# ==============================================================================
# MODEL 3: NONLINEARITY (mgcv GAM) & BBGM SKILL-TAG SYNERGY PREMIUMS
# ==============================================================================
cat("[MODEL] Fitting Model 3: Nonlinearity curves (GAM) and BBGM Skill-Tag synergy premiums...\n")

# Fit GAM on key attributes predicting BPM (minutes-weighted) to detect diminishing returns / thresholds.
gam_attrs <- c("hgt", "oiq", "diq", "tp", "dnk", "spd", "reb", "pss")
gam_formula <- as.formula(paste(
  "bpm ~",
  paste(sprintf("s(%s, k = 4)", gam_attrs), collapse = " + "),
  "+ stre + jmp + endu + ins + ft + fg + drb"
))
gam_fit <- mgcv::gam(gam_formula, data = qual_dt, weights = pmin(qual_dt$min, 2500) / mean(pmin(qual_dt$min, 2500)), method = "REML")
gam_sum <- summary(gam_fit)

# Generate smooth partial-effect curves holding all other attributes at league median.
med_row <- as.data.frame(lapply(qual_dt[, ..BBGM_RATING_COLS], median, na.rm = TRUE))
gam_curves <- lapply(seq_along(gam_attrs), function(idx) {
  attr <- gam_attrs[idx]
  q_range <- quantile(qual_dt[[attr]], probs = c(0.05, 0.95), na.rm = TRUE)
  grid_vals <- seq(round(q_range[1]), round(q_range[2]), length.out = 25)
  nd <- med_row[rep(1, length(grid_vals)), , drop = FALSE]
  nd[[attr]] <- grid_vals
  pr <- predict(gam_fit, newdata = nd, type = "terms", se.fit = TRUE)
  term_col <- paste0("s(", attr, ")")
  fit_vals <- as.numeric(pr$fit[, term_col])
  se_vals  <- as.numeric(pr$se.fit[, term_col])

  list(
    attribute = attr,
    label     = unname(BBGM_RATING_LABELS[attr]),
    edf       = round(as.numeric(gam_sum$s.table[term_col, "edf"]), 2),
    p_value   = signif(as.numeric(gam_sum$s.table[term_col, "p-value"]), 3),
    nonlinear = as.numeric(gam_sum$s.table[term_col, "edf"]) >= 1.5,
    points    = lapply(seq_along(grid_vals), function(k) {
      list(
        rating = round(grid_vals[k], 1),
        effect = round(fit_vals[k], 3),
        low    = round(fit_vals[k] - 1.96 * se_vals[k], 3),
        high   = round(fit_vals[k] + 1.96 * se_vals[k], 3)
      )
    })
  )
})

# Skill-tag marginal premiums controlling for OVR and pos_group.
skill_codes <- sort(unique(player_skills_dt$skill))
skill_effects <- lapply(skill_codes, function(sk) {
  pids_with <- unique(player_skills_dt[skill == sk]$pid)
  dt_sk <- copy(qual_dt)
  dt_sk[, has_skill := as.integer(pid %in% pids_with)]
  n_with <- sum(dt_sk$has_skill)
  if (n_with < 5L) return(NULL)
  w <- pmin(dt_sk$min, 2500)
  m_bpm  <- lm(bpm  ~ has_skill + ovr + pos_group, data = dt_sk, weights = w)
  m_obpm <- lm(obpm ~ has_skill + ovr + pos_group, data = dt_sk, weights = w)
  m_dbpm <- lm(dbpm ~ has_skill + ovr + pos_group, data = dt_sk, weights = w)
  s_bpm  <- summary(m_bpm)$coefficients["has_skill", ]
  list(
    skill     = sk,
    label     = if (sk %in% names(BBGM_SKILL_LABELS)) unname(BBGM_SKILL_LABELS[sk]) else sk,
    n_players = as.integer(n_with),
    bpm_lift  = round(unname(s_bpm["Estimate"]), 3),
    bpm_se    = round(unname(s_bpm["Std. Error"]), 3),
    p_value   = signif(unname(s_bpm["Pr(>|t|)"]), 3),
    obpm_lift = round(unname(coef(m_obpm)["has_skill"]), 3),
    dbpm_lift = round(unname(coef(m_dbpm)["has_skill"]), 3)
  )
})
skill_effects <- Filter(Negate(is.null), skill_effects)
skill_effects <- skill_effects[order(sapply(skill_effects, `[[`, "bpm_lift"), decreasing = TRUE)]

# ==============================================================================
# MODEL 4: TEAM EXPECTED VS. ACTUAL WINS & HIDDEN GEMS (VALUE OVER OVR)
# ==============================================================================
cat("[MODEL] Computing Model 4: Team Expected Wins and Player Value-Over-OVR efficiency...\n")

# Map out-of-fold game win probabilities back to both teams in each game.
team_game_xwins <- rbind(
  data.table(tid = game_pair_dt$tid_f, xwin = oof_ridge_prob, actual = y_win),
  data.table(tid = game_pair_dt$tid_o, xwin = 1 - oof_ridge_prob, actual = 1 - y_win)
)
team_xwins_agg <- team_game_xwins[, .(
  model_xwins = round(sum(xwin), 1),
  games_check = .N
), by = tid]

team_eval_dt <- merge(team_summary_dt, team_xwins_agg, by = "tid", all.x = TRUE)
# Pythagorean expected wins (Morey NBA exponent 13.91).
team_eval_dt[, pyth_xwins := round(games_played * (ppg^13.91) / (ppg^13.91 + opp_ppg^13.91), 1)]
team_eval_dt[, wins_over_model := round(wins - model_xwins, 1)]
team_eval_dt[, wins_over_pyth  := round(wins - pyth_xwins, 1)]
setorder(team_eval_dt, -wins, -avg_margin)
fwrite(team_eval_dt, file.path(output_dir, "team_expected_wins.csv"))

# Player Value-Over-OVR efficiency (using league-wide Ridge BPM model vs OVR-only expectation).
X_qual_z <- sweep(sweep(as.matrix(qual_dt[, ..BBGM_RATING_COLS]), 2, global_means, "-"), 2, global_sds, "/")
ovr_only_lm <- lm(bpm ~ ovr, data = qual_dt, weights = pmin(qual_dt$min, 2500))

player_eff_dt <- qual_dt[, .(
  pid, full_name, team_abbrev, pos, pos_group, archetype, ovr, pot, gp, min,
  bpm = round(bpm, 2), obpm = round(obpm, 2), dbpm = round(dbpm, 2),
  ws = round(ws, 2), ws48 = round(ws48, 4), vorp = round(vorp, 2),
  skills_str
)]
player_eff_dt[, pred_bpm := round(predict_ridge(all_group_results[["ALL"]]$fit_bpm, X_qual_z), 2)]
player_eff_dt[, ovr_expected_bpm := round(predict(ovr_only_lm, newdata = qual_dt), 2)]
player_eff_dt[, model_edge_vs_ovr := round(pred_bpm - ovr_expected_bpm, 2)]
player_eff_dt[, actual_edge_vs_ovr := round(bpm - ovr_expected_bpm, 2)]
setorder(player_eff_dt, -model_edge_vs_ovr)
fwrite(player_eff_dt, file.path(output_dir, "player_value_efficiency.csv"))

# ==============================================================================
# ASSEMBLE STRUCTURED JSON FOR DASHBOARD & HALF-PAGE REPORT
# ==============================================================================
pos_summary_dt <- query_duckdb("SELECT * FROM v_position_rating_summary ORDER BY archetype, pos_group")

# Top 3 drivers per position for executive summary.
pos_headline <- lapply(pos_groups, function(pg) {
  sub_dt <- positional_weights_dt[group_type == "Position" & group == pg]
  setorder(sub_dt, -bpm_beta)
  top3 <- sub_dt[1:3]
  list(
    pos_group = pg,
    n_players = as.integer(sub_dt$n_players[1]),
    cv_r2_bpm = sub_dt$cv_r2_bpm[1],
    top_drivers = lapply(seq_len(nrow(top3)), function(i) {
      list(
        attribute = top3$attribute[i],
        label     = top3$label[i],
        bpm_beta  = top3$bpm_beta[i],
        obpm_beta = top3$obpm_beta[i],
        dbpm_beta = top3$dbpm_beta[i]
      )
    })
  )
})

model_results <- list(
  meta = list(
    generated_at    = format(Sys.time(), "%Y-%m-%dT%H:%M:%SZ", tz = "UTC"),
    seasons         = sort(unique(as.integer(games_all_dt$season))),
    n_teams         = nrow(team_eval_dt),
    n_reg_games     = sum(!games_all_dt$playoffs),
    n_playoff_games = sum(games_all_dt$playoffs),
    n_qual_players  = nrow(qual_dt),
    min_threshold   = 250L,
    gam_r2_adj      = round(gam_sum$r.sq, 4)
  ),
  attributes = lapply(BBGM_RATING_COLS, function(a) {
    list(
      code     = a,
      label    = unname(BBGM_RATING_LABELS[a]),
      category = unname(BBGM_RATING_CATEGORY[a]),
      mean     = round(unname(global_means[a]), 1),
      sd       = round(unname(global_sds[a]), 1)
    )
  }),
  game_model = list(
    cv_comparison = unname(game_cv_comparison),
    ridge_lambda  = round(full_game_ridge$lambda, 2),
    effects       = lapply(seq_len(nrow(game_attr_effects)), function(i) as.list(game_attr_effects[i]))
  ),
  positional_weights = lapply(seq_len(nrow(positional_weights_dt)), function(i) as.list(positional_weights_dt[i])),
  positional_headline = pos_headline,
  position_summary = lapply(seq_len(nrow(pos_summary_dt)), function(i) as.list(pos_summary_dt[i])),
  nonlinearity = gam_curves,
  skill_premiums = skill_effects,
  teams = lapply(seq_len(nrow(team_eval_dt)), function(i) as.list(team_eval_dt[i])),
  hidden_gems = lapply(seq_len(min(15L, nrow(player_eff_dt))), function(i) as.list(player_eff_dt[i])),
  overrated_profiles = {
    rev_dt <- player_eff_dt[order(model_edge_vs_ovr)]
    lapply(seq_len(min(10L, nrow(rev_dt))), function(i) as.list(rev_dt[i]))
  }
)

json_out_path <- file.path(output_dir, "model_results.json")
write_json(model_results, json_out_path, auto_unbox = TRUE, pretty = TRUE)

# ==============================================================================
# EXPORT COMPACT MODEL WEIGHTS FOR BROWSER EXTENSION (extension/src/data/)
# ==============================================================================
ext_data_dir <- file.path(repo_root, "extension", "src", "data")
dir.create(ext_data_dir, recursive = TRUE, showWarnings = FALSE)

# Build per-group intercept + standardized Ridge beta lookup for BPM, OBPM, DBPM.
group_weights <- list()
for (gname in names(all_group_results)) {
  gr <- all_group_results[[gname]]
  group_weights[[gname]] <- list(
    bpm  = list(intercept = round(gr$fit_bpm$intercept, 4),  beta = as.list(round(gr$fit_bpm$beta, 4))),
    obpm = list(intercept = round(gr$fit_obpm$intercept, 4), beta = as.list(round(gr$fit_obpm$beta, 4))),
    dbpm = list(intercept = round(gr$fit_dbpm$intercept, 4), beta = as.list(round(gr$fit_dbpm$beta, 4))),
    cv_r2_bpm = round(gr$fit_bpm$cv_r2, 4)
  )
}

skill_lookup <- list()
for (sk in skill_effects) {
  skill_lookup[[sk$skill]] <- list(
    label     = sk$label,
    bpm_lift  = sk$bpm_lift,
    obpm_lift = sk$obpm_lift,
    dbpm_lift = sk$dbpm_lift,
    p_value   = sk$p_value
  )
}

# League $/Win reference from 2024 salary cap (~$136M cap, ~41 replacement-to-avg wins across 30 teams -> ~$3.3M/win baseline).
ext_weights <- list(
  version      = "1.0.0",
  generated_at = format(Sys.time(), "%Y-%m-%dT%H:%M:%SZ", tz = "UTC"),
  seasons      = as.list(sort(unique(as.integer(games_all_dt$season)))),
  rating_cols  = BBGM_RATING_COLS,
  global_means = as.list(round(global_means, 3)),
  global_sds   = as.list(round(global_sds, 3)),
  ovr_baseline = list(
    intercept = round(unname(coef(ovr_only_lm)[1]), 4),
    slope     = round(unname(coef(ovr_only_lm)[2]), 4)
  ),
  group_weights = group_weights,
  skill_premiums = skill_lookup,
  economics = list(
    replacement_bpm      = -2.0,
    starter_minutes_82g  = 2400,
    dollars_per_win_m    = 3.3,
    min_salary_m         = 1.15,
    default_salary_cap_m = 136.0
  )
)

write_json(ext_weights, file.path(output_dir, "model_weights.json"), auto_unbox = TRUE, pretty = TRUE)
write_json(ext_weights, file.path(ext_data_dir, "model_weights.json"), auto_unbox = TRUE, pretty = TRUE)

cat("\n[MODEL] Modeling complete! Headline results:\n")
cat(sprintf("  Game 10-fold CV (OVR baseline):  AUC = %.4f | Margin RMSE = %.2f | R2 = %.4f\n",
            game_cv_comparison$ovr_baseline$win_auc,
            game_cv_comparison$ovr_baseline$margin_rmse,
            game_cv_comparison$ovr_baseline$margin_r2))
cat(sprintf("  Game 10-fold CV (15-Attr Ridge): AUC = %.4f | Margin RMSE = %.2f | R2 = %.4f\n",
            game_cv_comparison$ridge_15$win_auc,
            game_cv_comparison$ridge_15$margin_rmse,
            game_cv_comparison$ridge_15$margin_r2))
cat("\n  Top 5 Game-Level Margin Drivers (Ridge pts per +1 SD team diff):\n")
print(game_attr_effects[1:5, .(attribute, label, ridge_pts_sd, ci_low, ci_high, win_prob_pp, vif)])
cat("\n  Top 3 BPM Drivers by Position:\n")
for (ph in pos_headline) {
  d_str <- paste(sapply(ph$top_drivers, function(d) sprintf("%s (%+.2f)", d$label, d$bpm_beta)), collapse = ", ")
  cat(sprintf("    %-3s (n=%3d, CV R2=%.3f): %s\n", ph$pos_group, ph$n_players, ph$cv_r2_bpm, d_str))
}
cat(sprintf("\n[MODEL] Wrote %s\n", json_out_path))
