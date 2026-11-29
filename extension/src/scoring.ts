// extension/src/scoring.ts
// Pure, deterministic player valuation, contract efficiency, draft scoring, and trade evaluation.

import type {
  Archetype,
  BBGMPlayer,
  BBGMRating,
  BBGMTeam,
  ModelWeights,
  PosGroup,
  RatingKey,
  ScoredPlayer,
  TradeEvaluation
} from "./types";

export const RATING_KEYS: RatingKey[] = [
  "hgt", "stre", "spd", "jmp", "endu",
  "ins", "dnk", "ft", "fg", "tp",
  "diq", "oiq", "drb", "pss", "reb"
];

export function mapPosGroup(pos: string): PosGroup {
  switch (pos) {
    case "PG": return "PG";
    case "G":
    case "SG": return "SG";
    case "GF":
    case "SF":
    case "F": return "SF";
    case "PF":
    case "FC": return "PF";
    case "C": return "C";
    default: return "Other";
  }
}

export function mapArchetype(pos: string): Archetype {
  switch (pos) {
    case "PG":
    case "G":
    case "SG": return "Guard";
    case "GF":
    case "SF":
    case "F": return "Wing";
    case "PF":
    case "FC":
    case "C": return "Big";
    default: return "Other";
  }
}

function clampRating(val: number): number {
  return Math.max(0, Math.min(100, Math.round(val)));
}

/**
 * Select the most recent non-injury rating row for a player (for `season` if present, else latest).
 */
export function getLatestRating(player: BBGMPlayer, season: number): BBGMRating | null {
  if (!player.ratings || player.ratings.length === 0) return null;
  const clean = player.ratings.filter(r => r.injuryIndex == null);
  const pool = clean.length > 0 ? clean : player.ratings;
  const exact = pool.find(r => r.season === season);
  if (exact) return exact;
  return pool[pool.length - 1] ?? null;
}

function dotRidge(
  rating: BBGMRating,
  weights: ModelWeights,
  groupKey: string,
  target: "bpm" | "obpm" | "dbpm",
  respectFuzz: boolean
): number {
  const spec = weights.group_weights[groupKey]?.[target] ?? weights.group_weights["ALL"]?.[target];
  if (!spec) return 0;
  const fuzz = respectFuzz ? (rating.fuzz ?? 0) : 0;
  let sum = spec.intercept;
  for (const key of RATING_KEYS) {
    const raw = rating[key] ?? weights.global_means[key];
    const effective = respectFuzz ? clampRating(raw + fuzz) : raw;
    const z = (effective - weights.global_means[key]) / weights.global_sds[key];
    sum += z * (spec.beta[key] ?? 0);
  }
  return sum;
}

/**
 * Score a single BBGM player using positional Ridge weights (blended 65% position / 35% league-wide
 * to prevent small-sample position variance on extreme outliers).
 */
export function scorePlayer(
  player: BBGMPlayer,
  season: number,
  weights: ModelWeights,
  teamMap: Map<number, BBGMTeam>,
  respectFuzz = true
): ScoredPlayer | null {
  const rating = getLatestRating(player, season);
  if (!rating) return null;

  const pos = rating.pos || player.pos || "F";
  const posGroup = mapPosGroup(pos);
  const archetype = mapArchetype(pos);
  const groupKey = posGroup !== "Other" && weights.group_weights[posGroup] ? posGroup : "ALL";

  const fuzz = respectFuzz ? (rating.fuzz ?? 0) : 0;
  const effOvr = respectFuzz ? clampRating(rating.ovr + fuzz) : rating.ovr;
  const effPot = respectFuzz ? clampRating(rating.pot + fuzz) : rating.pot;

  // Blend positional Ridge (65%) with league-wide Ridge (35%) for stability across positions.
  const posWeight = groupKey === "ALL" ? 0 : 0.65;
  const allWeight = 1 - posWeight;

  const xBpm =
    posWeight * dotRidge(rating, weights, groupKey, "bpm", respectFuzz) +
    allWeight * dotRidge(rating, weights, "ALL", "bpm", respectFuzz);
  const xObpm =
    posWeight * dotRidge(rating, weights, groupKey, "obpm", respectFuzz) +
    allWeight * dotRidge(rating, weights, "ALL", "obpm", respectFuzz);
  const xDbpm =
    posWeight * dotRidge(rating, weights, groupKey, "dbpm", respectFuzz) +
    allWeight * dotRidge(rating, weights, "ALL", "dbpm", respectFuzz);

  const ovrExpectedBpm = weights.ovr_baseline.intercept + weights.ovr_baseline.slope * effOvr;
  const edgeVsOvr = xBpm - ovrExpectedBpm;

  const skills = Array.isArray(rating.skills) ? rating.skills : [];
  let skillSynergyNote = 0;
  for (const sk of skills) {
    const prem = weights.skill_premiums[sk];
    if (prem && prem.p_value < 0.05) {
      skillSynergyNote += prem.bpm_lift;
    }
  }

  // Convert xBPM above replacement (-2.0) to projected 82-game Wins Added at role-scaled minutes.
  // Rotation minutes scale smoothly with OVR/xBPM (~1200 min for bench, ~2600 min for stars).
  const estMinutes = Math.max(800, Math.min(2800, 1450 + (xBpm + 1.5) * 180));
  const minutesShare = estMinutes / (82 * 48); // fraction of team minutes (max ~0.71)
  const vorp = (xBpm - weights.economics.replacement_bpm) * minutesShare * (82 / 82);
  // Basketball-Reference VORP -> Wins conversion (~2.7x VORP = Wins Above Replacement).
  const xWins = Math.max(0, vorp * 2.7);

  const rawAmt = player.contract?.amount ?? 0;
  const salaryM = rawAmt > 0 ? rawAmt / 1000 : weights.economics.min_salary_m;
  const fairSalaryM = Math.max(
    weights.economics.min_salary_m,
    xWins * weights.economics.dollars_per_win_m
  );
  const surplusValueM = fairSalaryM - salaryM;
  const xWinsPer10M = salaryM > 0 ? (xWins / salaryM) * 10 : 0;

  const age = player.born?.year ? season - player.born.year : null;

  // Linear-scaling core (Height, OIQ, DIQ, Rebounding — verified linear with no ceiling in GAM).
  const linearCoreAvg = (
    (respectFuzz ? clampRating(rating.hgt + fuzz) : rating.hgt) +
    (respectFuzz ? clampRating(rating.oiq + fuzz) : rating.oiq) +
    (respectFuzz ? clampRating(rating.diq + fuzz) : rating.diq) +
    (respectFuzz ? clampRating(rating.reb + fuzz) : rating.reb)
  ) / 4;

  // Draft Score: combines current modeled xBPM + age/potential upside + linear-scaling core bonus.
  const potGap = Math.max(0, effPot - effOvr);
  const ageBonus = age != null ? Math.max(0, 22 - age) * 0.55 : 0;
  const draftScore = xBpm + potGap * 0.14 + ageBonus + (linearCoreAvg - 50) * 0.04;

  const team = teamMap.get(player.tid);
  const teamAbbrev =
    team?.abbrev ??
    (player.tid === -1 ? "FA" : player.tid === -2 ? "DRFT" : "RET");

  return {
    pid: player.pid,
    tid: player.tid,
    teamAbbrev,
    name: `${player.firstName} ${player.lastName}`.trim(),
    pos,
    posGroup,
    archetype,
    age,
    ovr: effOvr,
    pot: effPot,
    skills,
    salaryM: round2(salaryM),
    contractExp: player.contract?.exp ?? null,
    xBpm: round2(xBpm),
    xObpm: round2(xObpm),
    xDbpm: round2(xDbpm),
    ovrExpectedBpm: round2(ovrExpectedBpm),
    edgeVsOvr: round2(edgeVsOvr),
    skillSynergyNote: round2(skillSynergyNote),
    xWins: round2(xWins),
    fairSalaryM: round2(fairSalaryM),
    surplusValueM: round2(surplusValueM),
    xWinsPer10M: round2(xWinsPer10M),
    draftScore: round2(draftScore),
    draftYear: player.draft?.year ?? null,
    linearCoreAvg: round1(linearCoreAvg)
  };
}

export function evaluateTrade(
  outgoing: ScoredPlayer[],
  incoming: ScoredPlayer[]
): TradeEvaluation {
  const sum = (arr: ScoredPlayer[], fn: (p: ScoredPlayer) => number) =>
    arr.reduce((acc, p) => acc + fn(p), 0);

  const outXBpm = round2(sum(outgoing, p => p.xBpm));
  const inXBpm = round2(sum(incoming, p => p.xBpm));
  const outXWins = round2(sum(outgoing, p => p.xWins));
  const inXWins = round2(sum(incoming, p => p.xWins));
  const outSalaryM = round2(sum(outgoing, p => p.salaryM));
  const inSalaryM = round2(sum(incoming, p => p.salaryM));
  const outSurplusM = round2(sum(outgoing, p => p.surplusValueM));
  const inSurplusM = round2(sum(incoming, p => p.surplusValueM));

  const netXBpm = round2(inXBpm - outXBpm);
  const netXWins = round2(inXWins - outXWins);
  const netSalaryM = round2(inSalaryM - outSalaryM);
  const netSurplusM = round2(inSurplusM - outSurplusM);

  // Composite score weighing both wins added and contract surplus.
  const composite = netXWins * 2.5 + netSurplusM * 0.45;
  let verdict: TradeEvaluation["verdict"] = "Fair Value";
  if (composite >= 6) verdict = "Strong Win";
  else if (composite >= 2) verdict = "Slight Win";
  else if (composite <= -6) verdict = "Heavy Overpay";
  else if (composite <= -2) verdict = "Slight Overpay";

  return {
    outgoing,
    incoming,
    outXBpm,
    inXBpm,
    netXBpm,
    outXWins,
    inXWins,
    netXWins,
    outSalaryM,
    inSalaryM,
    netSalaryM,
    outSurplusM,
    inSurplusM,
    netSurplusM,
    verdict
  };
}

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

function round2(v: number): number {
  return Math.round(v * 100) / 100;
}
