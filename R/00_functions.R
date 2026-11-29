# R/00_functions.R
# Pure, vectorized data ingestion and cleaning utilities for Basketball GM exports.

suppressPackageStartupMessages({
  library(dplyr)
  library(tidyr)
  library(data.table)
  library(jsonlite)
})

# Canonical BBGM player rating attributes (15 core skills).
BBGM_RATING_COLS <- c(
  "hgt", "stre", "spd", "jmp", "endu",
  "ins", "dnk", "ft", "fg", "tp",
  "diq", "oiq", "drb", "pss", "reb"
)

BBGM_RATING_LABELS <- c(
  hgt  = "Height",
  stre = "Strength",
  spd  = "Speed",
  jmp  = "Jumping",
  endu = "Endurance",
  ins  = "Inside",
  dnk  = "Dunks/Layups",
  ft   = "Free Throws",
  fg   = "2PT Shooting",
  tp   = "3PT Shooting",
  diq  = "Defensive IQ",
  oiq  = "Offensive IQ",
  drb  = "Dribbling",
  pss  = "Passing",
  reb  = "Rebounding"
)

BBGM_RATING_CATEGORY <- c(
  hgt  = "Physical",
  stre = "Physical",
  spd  = "Physical",
  jmp  = "Physical",
  endu = "Physical",
  ins  = "Shooting",
  dnk  = "Shooting",
  ft   = "Shooting",
  fg   = "Shooting",
  tp   = "Shooting",
  diq  = "Skill & IQ",
  oiq  = "Skill & IQ",
  drb  = "Skill & IQ",
  pss  = "Skill & IQ",
  reb  = "Skill & IQ"
)

BBGM_SKILL_LABELS <- c(
  "3"  = "3PT Specialist (3)",
  "A"  = "Athlete (A)",
  "B"  = "Ball Handler (B)",
  "Di" = "Interior Defender (Di)",
  "Dp" = "Perimeter Defender (Dp)",
  "Po" = "Post Scorer (Po)",
  "Ps" = "Passer (Ps)",
  "R"  = "Rebounder (R)",
  "V"  = "Volume Scorer (V)"
)

#' Map BBGM 9-position labels to 5 canonical basketball positions.
map_pos_group <- function(pos) {
  dplyr::case_when(
    pos %in% c("PG")            ~ "PG",
    pos %in% c("G", "SG")       ~ "SG",
    pos %in% c("GF", "SF", "F") ~ "SF",
    pos %in% c("PF", "FC")      ~ "PF",
    pos %in% c("C")             ~ "C",
    TRUE                        ~ "Other"
  )
}

#' Map BBGM 9-position labels to 3 macro archetypes (Guard, Wing, Big).
map_archetype <- function(pos) {
  dplyr::case_when(
    pos %in% c("PG", "G", "SG") ~ "Guard",
    pos %in% c("GF", "SF", "F") ~ "Wing",
    pos %in% c("PF", "FC", "C") ~ "Big",
    TRUE                        ~ "Other"
  )
}

#' Resolve the repository root from either CLI execution or interactive sessions.
resolve_repo_root <- function(start_dir = getwd()) {
  candidates <- c(start_dir, dirname(start_dir))
  for (cand in candidates) {
    if (file.exists(file.path(cand, "data", "BBGM.RDS")) ||
        file.exists(file.path(cand, "README.md"))) {
      return(normalizePath(cand, winslash = "/", mustWork = TRUE))
    }
  }
  normalizePath(start_dir, winslash = "/", mustWork = TRUE)
}

#' Read raw BBGM league export from .RDS or .json.
read_league_export <- function(path) {
  stopifnot(file.exists(path))
  ext <- tolower(tools::file_ext(path))
  if (ext == "rds") {
    readRDS(path)
  } else if (ext == "json") {
    jsonlite::fromJSON(path, flatten = FALSE)
  } else {
    stop("Unsupported league export format: ", ext, " (expected .RDS or .json)")
  }
}

#' Extract team metadata table.
extract_teams <- function(league) {
  teams_df <- league$teams
  if (is.null(teams_df) || nrow(teams_df) == 0) {
    return(data.table(
      tid = integer(), cid = integer(), did = integer(),
      region = character(), name = character(), abbrev = character(),
      pop = numeric(), strategy = character()
    ))
  }
  data.table(
    tid      = as.integer(teams_df$tid),
    cid      = as.integer(teams_df$cid),
    did      = as.integer(teams_df$did),
    region   = as.character(teams_df$region),
    name     = as.character(teams_df$name),
    abbrev   = as.character(teams_df$abbrev),
    pop      = as.numeric(teams_df$pop),
    strategy = as.character(teams_df$strategy)
  )
}

#' Extract game-level results.
extract_games <- function(league) {
  games_df <- league$games
  stopifnot(!is.null(games_df), nrow(games_df) > 0)

  data.table(
    gid       = as.integer(games_df$gid),
    season    = as.integer(games_df$season),
    day       = as.integer(games_df$day),
    playoffs  = as.logical(games_df$playoffs),
    overtimes = as.integer(games_df$overtimes),
    won_tid   = as.integer(games_df$won$tid),
    won_pts   = as.integer(games_df$won$pts),
    lost_tid  = as.integer(games_df$lost$tid),
    lost_pts  = as.integer(games_df$lost$pts),
    margin    = as.integer(games_df$won$pts) - as.integer(games_df$lost$pts)
  )
}

#' Extract team-game boxscore rows (2 rows per game).
extract_team_game_stats <- function(league) {
  games_df <- league$games
  n <- nrow(games_df)
  out <- vector("list", n)

  for (i in seq_len(n)) {
    tm <- games_df$teams[[i]]
    if (is.null(tm) || nrow(tm) != 2L) next
    gid_i      <- as.integer(games_df$gid[i])
    season_i   <- as.integer(games_df$season[i])
    playoffs_i <- as.logical(games_df$playoffs[i])
    won_tid_i  <- as.integer(games_df$won$tid[i])

    out[[i]] <- data.table(
      gid      = gid_i,
      season   = season_i,
      playoffs = playoffs_i,
      tid      = as.integer(tm$tid),
      opp_tid  = as.integer(rev(tm$tid)),
      won      = as.integer(tm$tid == won_tid_i),
      pts      = as.integer(tm$pts),
      opp_pts  = as.integer(rev(tm$pts)),
      margin   = as.integer(tm$pts) - as.integer(rev(tm$pts)),
      team_ovr = as.numeric(tm$ovr),
      fg       = as.integer(tm$fg),
      fga      = as.integer(tm$fga),
      tp       = as.integer(tm$tp),
      tpa      = as.integer(tm$tpa),
      ft       = as.integer(tm$ft),
      fta      = as.integer(tm$fta),
      orb      = as.integer(tm$orb),
      drb      = as.integer(tm$drb),
      ast      = as.integer(tm$ast),
      tov      = as.integer(tm$tov),
      stl      = as.integer(tm$stl),
      blk      = as.integer(tm$blk),
      pf       = as.integer(tm$pf)
    )
  }

  rbindlist(out, use.names = TRUE, fill = TRUE)
}

#' Extract player-game boxscore rows with minutes, plus-minus, and shooting splits.
extract_player_game_stats <- function(league) {
  games_df <- league$games
  n <- nrow(games_df)
  out <- vector("list", n)

  safe_col <- function(df, col, default = NA_real_) {
    if (col %in% names(df)) df[[col]] else rep(default, nrow(df))
  }

  for (i in seq_len(n)) {
    tm <- games_df$teams[[i]]
    if (is.null(tm) || nrow(tm) != 2L) next
    gid_i      <- as.integer(games_df$gid[i])
    season_i   <- as.integer(games_df$season[i])
    playoffs_i <- as.logical(games_df$playoffs[i])

    team_rows <- lapply(1:2, function(k) {
      pl <- tm$players[[k]]
      if (is.null(pl) || nrow(pl) == 0L) return(NULL)
      data.table(
        gid      = gid_i,
        season   = season_i,
        playoffs = playoffs_i,
        tid      = as.integer(tm$tid[k]),
        pid      = as.integer(pl$pid),
        name     = as.character(pl$name),
        pos      = as.character(pl$pos),
        gs       = as.integer(safe_col(pl, "gs", 0L)),
        min      = as.numeric(safe_col(pl, "min", 0)),
        pts      = as.integer(safe_col(pl, "pts", 0L)),
        pm       = as.numeric(safe_col(pl, "pm", 0)),
        fg       = as.integer(safe_col(pl, "fg", 0L)),
        fga      = as.integer(safe_col(pl, "fga", 0L)),
        tp       = as.integer(safe_col(pl, "tp", 0L)),
        tpa      = as.integer(safe_col(pl, "tpa", 0L)),
        ft       = as.integer(safe_col(pl, "ft", 0L)),
        fta      = as.integer(safe_col(pl, "fta", 0L)),
        orb      = as.integer(safe_col(pl, "orb", 0L)),
        drb      = as.integer(safe_col(pl, "drb", 0L)),
        ast      = as.integer(safe_col(pl, "ast", 0L)),
        tov      = as.integer(safe_col(pl, "tov", 0L)),
        stl      = as.integer(safe_col(pl, "stl", 0L)),
        blk      = as.integer(safe_col(pl, "blk", 0L)),
        pf       = as.integer(safe_col(pl, "pf", 0L))
      )
    })
    out[[i]] <- rbindlist(team_rows, use.names = TRUE, fill = TRUE)
  }

  rbindlist(out, use.names = TRUE, fill = TRUE)
}

#' Extract clean player ratings (one deduplicated row per pid x season) and skills.
#' Filters to seasons present in `target_seasons` if supplied.
extract_player_ratings_and_skills <- function(league, target_seasons = NULL) {
  players_df <- league$players
  n <- nrow(players_df)
  ratings_list <- vector("list", n)
  skills_list  <- vector("list", n)

  for (i in seq_len(n)) {
    r <- players_df$ratings[[i]]
    if (is.null(r) || nrow(r) == 0L) next

    # Remove mid-season injury snapshot rows if present.
    if ("injuryIndex" %in% names(r)) {
      r <- r[is.na(r$injuryIndex), , drop = FALSE]
    }
    if (!is.null(target_seasons)) {
      r <- r[r$season %in% target_seasons, , drop = FALSE]
    }
    if (nrow(r) == 0L) next

    # Deduplicate by season (keep earliest pre-season/start-of-season rating).
    r <- r[!duplicated(r$season), , drop = FALSE]

    pid_i   <- as.integer(players_df$pid[i])
    tid_i   <- as.integer(players_df$tid[i])
    fname_i <- as.character(players_df$firstName[i])
    lname_i <- as.character(players_df$lastName[i])

    # Extract skill tags cleanly before dropping list column.
    skill_strs <- character(nrow(r))
    for (j in seq_len(nrow(r))) {
      sk <- if ("skills" %in% names(r)) unlist(r$skills[[j]]) else character()
      sk <- sk[!is.na(sk) & nzchar(sk)]
      skill_strs[j] <- if (length(sk) > 0L) paste(sort(unique(sk)), collapse = ",") else ""
      if (length(sk) > 0L) {
        skills_list[[length(skills_list) + 1L]] <- data.table(
          pid    = pid_i,
          season = as.integer(r$season[j]),
          skill  = sort(unique(as.character(sk)))
        )
      }
    }

    pos_vec <- as.character(r$pos)
    dt <- data.table(
      pid        = pid_i,
      season     = as.integer(r$season),
      tid        = tid_i,
      first_name = fname_i,
      last_name  = lname_i,
      full_name  = paste(fname_i, lname_i),
      pos        = pos_vec,
      pos_group  = map_pos_group(pos_vec),
      archetype  = map_archetype(pos_vec),
      ovr        = as.integer(r$ovr),
      pot        = as.integer(r$pot),
      fuzz       = if ("fuzz" %in% names(r)) as.numeric(r$fuzz) else NA_real_,
      skills_str = skill_strs
    )
    for (col in BBGM_RATING_COLS) {
      dt[[col]] <- if (col %in% names(r)) as.integer(r[[col]]) else NA_integer_
    }
    ratings_list[[i]] <- dt
  }

  ratings_dt <- rbindlist(ratings_list, use.names = TRUE, fill = TRUE)
  skills_dt  <- rbindlist(skills_list, use.names = TRUE, fill = TRUE)
  if (nrow(skills_dt) == 0L) {
    skills_dt <- data.table(pid = integer(), season = integer(), skill = character())
  }

  list(ratings = ratings_dt, skills = skills_dt)
}

#' Extract season-level player stats aggregated cleanly across mid-season trades.
extract_player_season_stats <- function(league, target_seasons = NULL) {
  players_df <- league$players
  n <- nrow(players_df)
  out <- vector("list", n)

  safe_num <- function(df, col) {
    if (col %in% names(df)) as.numeric(df[[col]]) else rep(0, nrow(df))
  }

  for (i in seq_len(n)) {
    st <- players_df$stats[[i]]
    if (is.null(st) || nrow(st) == 0L) next
    if (!is.null(target_seasons)) {
      st <- st[st$season %in% target_seasons, , drop = FALSE]
    }
    if (nrow(st) == 0L) next

    out[[i]] <- data.table(
      pid       = as.integer(players_df$pid[i]),
      season    = as.integer(st$season),
      playoffs  = as.logical(st$playoffs),
      tid       = as.integer(st$tid),
      gp        = safe_num(st, "gp"),
      gs        = safe_num(st, "gs"),
      min       = safe_num(st, "min"),
      pts       = safe_num(st, "pts"),
      ast       = safe_num(st, "ast"),
      orb       = safe_num(st, "orb"),
      drb       = safe_num(st, "drb"),
      stl       = safe_num(st, "stl"),
      blk       = safe_num(st, "blk"),
      tov       = safe_num(st, "tov"),
      fg        = safe_num(st, "fg"),
      fga       = safe_num(st, "fga"),
      tp        = safe_num(st, "tp"),
      tpa       = safe_num(st, "tpa"),
      ft        = safe_num(st, "ft"),
      fta       = safe_num(st, "fta"),
      pm        = safe_num(st, "pm"),
      pm100     = safe_num(st, "pm100"),
      on_off100 = safe_num(st, "onOff100"),
      ortg      = safe_num(st, "ortg"),
      drtg      = safe_num(st, "drtg"),
      per       = safe_num(st, "per"),
      ows       = safe_num(st, "ows"),
      dws       = safe_num(st, "dws"),
      obpm      = safe_num(st, "obpm"),
      dbpm      = safe_num(st, "dbpm"),
      vorp      = safe_num(st, "vorp"),
      ewa       = safe_num(st, "ewa"),
      usgp      = safe_num(st, "usgp")
    )
  }

  raw_dt <- rbindlist(out, use.names = TRUE, fill = TRUE)
  if (nrow(raw_dt) == 0L) return(raw_dt)

  # Aggregate across multiple team stints within (pid, season, playoffs).
  # Keep the team where the player logged the most minutes as primary tid.
  wmean_safe <- function(x, w) {
    ok <- !is.na(x) & !is.na(w) & w > 0
    if (!any(ok)) return(NA_real_)
    sum(x[ok] * w[ok]) / sum(w[ok])
  }

  agg_dt <- raw_dt[, .(
    primary_tid = tid[which.max(min)],
    stints      = .N,
    gp          = sum(gp, na.rm = TRUE),
    gs          = sum(gs, na.rm = TRUE),
    min         = sum(min, na.rm = TRUE),
    pts         = sum(pts, na.rm = TRUE),
    ast         = sum(ast, na.rm = TRUE),
    orb         = sum(orb, na.rm = TRUE),
    drb         = sum(drb, na.rm = TRUE),
    stl         = sum(stl, na.rm = TRUE),
    blk         = sum(blk, na.rm = TRUE),
    tov         = sum(tov, na.rm = TRUE),
    fg          = sum(fg, na.rm = TRUE),
    fga         = sum(fga, na.rm = TRUE),
    tp          = sum(tp, na.rm = TRUE),
    tpa         = sum(tpa, na.rm = TRUE),
    ft          = sum(ft, na.rm = TRUE),
    fta         = sum(fta, na.rm = TRUE),
    pm          = sum(pm, na.rm = TRUE),
    pm100       = wmean_safe(pm100, min),
    on_off100   = wmean_safe(on_off100, min),
    ortg        = wmean_safe(ortg, min),
    drtg        = wmean_safe(drtg, min),
    per         = wmean_safe(per, min),
    ows         = sum(ows, na.rm = TRUE),
    dws         = sum(dws, na.rm = TRUE),
    ws          = sum(ows, na.rm = TRUE) + sum(dws, na.rm = TRUE),
    ws48        = ifelse(sum(min, na.rm = TRUE) > 0,
                         (sum(ows, na.rm = TRUE) + sum(dws, na.rm = TRUE)) / sum(min, na.rm = TRUE) * 48,
                         NA_real_),
    obpm        = wmean_safe(obpm, min),
    dbpm        = wmean_safe(dbpm, min),
    bpm         = wmean_safe(obpm, min) + wmean_safe(dbpm, min),
    vorp        = sum(vorp, na.rm = TRUE),
    ewa         = sum(ewa, na.rm = TRUE),
    usgp        = wmean_safe(usgp, min),
    ts_pct      = ifelse((sum(fga, na.rm = TRUE) + 0.44 * sum(fta, na.rm = TRUE)) > 0,
                         sum(pts, na.rm = TRUE) / (2 * (sum(fga, na.rm = TRUE) + 0.44 * sum(fta, na.rm = TRUE))),
                         NA_real_)
  ), by = .(pid, season, playoffs)]

  agg_dt
}
