// extension/src/scoring.ts
// Pure, deterministic player valuation, contract efficiency, draft scoring, and trade evaluation.

import type {
  Archetype,
  BBGMPlayer,
  BBGMRating,
  BBGMTeam,
  ModelWeights,
  PosGroup,
  PositionGap,
  RankedDraftProspect,
  RatingKey,
  ScoredPlayer,
  TeamNeedsReport,
  TradeEvaluation,
  TradeSuggestion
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
  incoming: ScoredPlayer[],
  teamPayrollM = 136,
  salaryCapM = 136,
  partnerPayrollM = 136,
  salaryMatchPct = 125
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

  // Exact BBGM salary-matching rule (strictly softCapTradeSalaryMatch%, default 125%, NO +$2.5M buffer):
  // Each team is legal iff post-trade payroll <= cap OR incoming <= (salaryMatchPct / 100) * outgoing.
  const matchMult = salaryMatchPct / 100;

  const userPostPayroll = teamPayrollM - outSalaryM + inSalaryM;
  const userMaxIn = outSalaryM * matchMult;
  const userSalaryLegal =
    (outgoing.length === 0 && incoming.length === 0) ||
    userPostPayroll <= salaryCapM + 0.01 ||
    inSalaryM <= userMaxIn + 0.01;

  const partnerPostPayroll = partnerPayrollM - inSalaryM + outSalaryM;
  const partnerMaxIn = inSalaryM * matchMult;
  const partnerSalaryLegal =
    (outgoing.length === 0 && incoming.length === 0) ||
    partnerPostPayroll <= salaryCapM + 0.01 ||
    outSalaryM <= partnerMaxIn + 0.01;

  // How much additional outgoing salary the over-cap side needs so incoming <= matchMult * outgoing.
  const minPartnerOut = inSalaryM >= 0 ? outSalaryM / matchMult : 0;
  const partnerFillerNeededM = partnerSalaryLegal ? 0 : round1(Math.max(0, minPartnerOut - inSalaryM));
  const minUserOut = inSalaryM / matchMult;
  const userFillerNeededM = userSalaryLegal ? 0 : round1(Math.max(0, minUserOut - outSalaryM));

  const salaryLegal = userSalaryLegal && partnerSalaryLegal;
  let salaryRuleNote = "Both teams cap-legal";
  if (outgoing.length === 0 && incoming.length === 0) {
    salaryRuleNote = "Select players or click Sync to evaluate";
  } else if (!userSalaryLegal && !partnerSalaryLegal) {
    salaryRuleNote = `Illegal for both teams (exceeds ${salaryMatchPct}% rule)`;
  } else if (!userSalaryLegal) {
    const pct = outSalaryM > 0 ? Math.round((inSalaryM / outSalaryM) * 100) : 999;
    salaryRuleNote = `Your team over cap (${pct}% > ${salaryMatchPct}%): add ~$${userFillerNeededM}M outgoing salary`;
  } else if (!partnerSalaryLegal) {
    const pct = inSalaryM > 0 ? Math.round((outSalaryM / inSalaryM) * 100) : 999;
    salaryRuleNote = `Partner over cap (${pct}% > ${salaryMatchPct}%): partner must add ~$${partnerFillerNeededM}M filler`;
  } else {
    salaryRuleNote = `Legal for both teams (${salaryMatchPct}% rule · cap $${salaryCapM.toFixed(1)}M)`;
  }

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
    salaryLegal,
    userSalaryLegal,
    partnerSalaryLegal,
    partnerFillerNeededM,
    salaryRuleNote,
    verdict
  };
}

const CANONICAL_POS: Array<Exclude<PosGroup, "Other">> = ["PG", "SG", "SF", "PF", "C"];
const KEY_SYNERGY_TAGS: Array<{ skill: string; label: string; bpmLift: number }> = [
  { skill: "B",  label: "Ball Handler (B)", bpmLift: 3.08 },
  { skill: "Ps", label: "Passer (Ps)",      bpmLift: 2.91 },
  { skill: "Dp", label: "Perim Def (Dp)",   bpmLift: 1.03 },
  { skill: "R",  label: "Rebounder (R)",    bpmLift: 1.10 }
];

function median(nums: number[]): number {
  if (nums.length === 0) return 0;
  const s = nums.slice().sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 === 1 ? (s[mid] ?? 0) : ((s[mid - 1] ?? 0) + (s[mid] ?? 0)) / 2;
}

/**
 * Analyze a team's positional gaps vs. league starter medians, missing high-leverage synergy tags, and cap space.
 */
export function analyzeTeamNeeds(
  userTid: number,
  allScored: ScoredPlayer[],
  salaryCapM: number,
  deadCapM = 0
): TeamNeedsReport {
  const activeRoster = allScored.filter(p => p.tid >= 0);
  const teamRoster = activeRoster.filter(p => p.tid === userTid).sort((a, b) => b.xBpm - a.xBpm);
  const payrollM = round1(teamRoster.reduce((acc, p) => acc + p.salaryM, 0) + deadCapM);
  const capSpaceM = round1(salaryCapM - payrollM);

  // League starter median per position: best player at each position on each of the 30 teams.
  const tids = Array.from(new Set(activeRoster.map(p => p.tid)));
  const positionGaps: PositionGap[] = CANONICAL_POS.map(pos => {
    const leagueBests: number[] = [];
    for (const tid of tids) {
      const best = activeRoster
        .filter(p => p.tid === tid && p.posGroup === pos)
        .sort((a, b) => b.xBpm - a.xBpm)[0];
      if (best) leagueBests.push(best.xBpm);
    }
    const lgMed = round2(median(leagueBests));
    const teamBest = teamRoster.filter(p => p.posGroup === pos)[0]?.xBpm ?? -3.5;
    const delta = round2(teamBest - lgMed);
    return {
      posGroup: pos,
      teamBestXBpm: round2(teamBest),
      leagueStarterMedian: lgMed,
      delta,
      isNeed: delta <= -1.0
    };
  });

  // Always highlight at least the single weakest position if none is <= -1.0.
  const sortedGaps = positionGaps.slice().sort((a, b) => a.delta - b.delta);
  const weakPositions = sortedGaps
    .filter((g, idx) => g.isNeed || idx === 0)
    .slice(0, 2)
    .map(g => g.posGroup);

  // Check synergy coverage in top-8 rotation.
  const top8 = teamRoster.slice(0, 8);
  const teamSkills = new Set<string>();
  for (const p of top8) {
    for (const sk of p.skills) teamSkills.add(sk);
  }
  const missingSynergy = KEY_SYNERGY_TAGS.filter(t => !teamSkills.has(t.skill));

  return {
    payrollM,
    capSpaceM,
    positionGaps,
    weakPositions,
    missingSynergy
  };
}

/**
 * Return a crisp GM action tag for each player on the user's roster.
 */
export function getRosterActionTag(p: ScoredPlayer): { label: string; tone: "good" | "pos" | "neg" | "neu" } {
  if (p.xBpm >= 3.0 && p.surplusValueM >= -5) return { label: "CORE", tone: "good" };
  if (p.surplusValueM >= 5.0) return { label: "BARGAIN", tone: "pos" };
  if (p.surplusValueM <= -10.0 && p.edgeVsOvr <= 0) return { label: "SHOP", tone: "neg" };
  if (p.edgeVsOvr >= 1.5 && p.xBpm >= -0.5) return { label: "GEM", tone: "pos" };
  if (p.surplusValueM <= -8.0) return { label: "OVERPAID", tone: "neg" };
  return { label: "ROTATION", tone: "neu" };
}

/**
 * Scan all other teams for salary-legal, AI-realistic (±5 OVR) 1-for-1 or N-for-1 trade targets
 * that upgrade modeled xWins, Surplus Value, and/or fill team needs.
 */
export function findBestTradeTargets(
  outgoing: ScoredPlayer[],
  userTid: number,
  allScored: ScoredPlayer[],
  teams: BBGMTeam[],
  teamPayrollM: number,
  salaryCapM: number,
  needs: TeamNeedsReport,
  maxResults = 6
): TradeSuggestion[] {
  if (outgoing.length === 0) return [];
  const teamMap = new Map(teams.map(t => [t.tid, t]));
  const maxOutOvr = Math.max(...outgoing.map(p => p.ovr));
  const missingSkillSet = new Set(needs.missingSynergy.map(s => s.skill));
  const weakPosSet = new Set<string>(needs.weakPositions);

  const candidates = allScored.filter(p => p.tid >= 0 && p.tid !== userTid);
  // Precompute every partner team's total payroll so Trade Finder enforces two-sided cap legality!
  const payrollByTid = new Map<number, number>();
  for (const p of allScored) {
    if (p.tid >= 0) {
      payrollByTid.set(p.tid, (payrollByTid.get(p.tid) ?? 0) + p.salaryM);
    }
  }
  const suggestions: TradeSuggestion[] = [];

  for (const target of candidates) {
    // Realistic AI window: target OVR shouldn't exceed our best outgoing asset by > 3 OVR
    // (or > 5 OVR if we're sending multiple rotation players).
    const maxOvrJump = outgoing.length > 1 ? 5 : 3;
    const ovrDiff = target.ovr - maxOutOvr;
    if (ovrDiff > maxOvrJump || ovrDiff < -8) continue;

    const partnerPayrollM = payrollByTid.get(target.tid) ?? salaryCapM;
    const evalRes = evaluateTrade(outgoing, [target], teamPayrollM, salaryCapM, partnerPayrollM);
    if (!evalRes.salaryLegal) continue;
    if (evalRes.netXWins <= 0.4 && evalRes.netSurplusM <= 3.0) continue;

    const fillsNeed = weakPosSet.has(target.posGroup);
    const addsSynergy = target.skills.filter(sk => missingSkillSet.has(sk));

    // Composite GM attractiveness score: wins gain + surplus gain + need/synergy bonus.
    const score =
      evalRes.netXWins * 3.0 +
      evalRes.netSurplusM * 0.35 +
      (fillsNeed ? 2.5 : 0) +
      addsSynergy.length * 2.0 -
      Math.max(0, ovrDiff) * 0.8;

    suggestions.push({
      partnerTid: target.tid,
      partnerAbbrev: teamMap.get(target.tid)?.abbrev ?? target.teamAbbrev,
      target,
      evalRes,
      ovrDiff,
      fillsNeed,
      addsSynergy,
      score: round2(score)
    });
  }

  return suggestions.sort((a, b) => b.score - a.score).slice(0, maxResults);
}

/**
 * Rank draft prospects by Model Draft Score vs. AI Consensus Rank (POT + OVR proxy) to flag steals.
 */
export function rankDraftBoard(
  prospects: ScoredPlayer[],
  needs: TeamNeedsReport
): RankedDraftProspect[] {
  if (prospects.length === 0) return [];
  const weakPosSet = new Set<string>(needs.weakPositions);

  // AI consensus proxy: BBGM AI drafts heavily on POT + OVR.
  const byConsensus = prospects
    .slice()
    .sort((a, b) => (b.pot * 0.65 + b.ovr * 0.35) - (a.pot * 0.65 + a.ovr * 0.35));
  const consensusMap = new Map<number, number>();
  byConsensus.forEach((p, idx) => consensusMap.set(p.pid, idx + 1));

  const byModel = prospects.slice().sort((a, b) => b.draftScore - a.draftScore);
  return byModel.map((p, idx) => {
    const modelRank = idx + 1;
    const consensusRank = consensusMap.get(p.pid) ?? modelRank;
    const stealDelta = consensusRank - modelRank;
    let tier: RankedDraftProspect["tier"] = "Depth";
    if (modelRank <= 5) tier = "Tier 1";
    else if (modelRank <= 14) tier = "Tier 2";
    else if (stealDelta >= 8) tier = "Sleeper";

    return {
      player: p,
      modelRank,
      consensusRank,
      stealDelta,
      tier,
      fillsNeed: weakPosSet.has(p.posGroup)
    };
  });
}

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

function round2(v: number): number {
  return Math.round(v * 100) / 100;
}
