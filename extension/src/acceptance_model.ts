// extension/src/acceptance_model.ts
// Draft pick valuation, online Ridge-regularized logistic P(Accept) model,
// and multi-for-multi + picks trade package optimizer.

import { evaluateTrade } from "./scoring";
import type {
  AcceptanceModelWeights,
  BBGMDraftPick,
  BBGMTeam,
  OptimizedTradeProposal,
  ScoredDraftPick,
  ScoredPlayer,
  TradeFeatures,
  TradeTrainingExample
} from "./types";

// Calibrated BBGM AI prior weights (used at n=0 and as L2 regularization anchor for online learning).
export const PRIOR_ACCEPTANCE_WEIGHTS: AcceptanceModelWeights = {
  intercept: -0.35,      // AI requires slightly favorable value to accept cold
  wAiValueDelta: 0.14,   // +10 AI value in partner's favor -> strongly increases P(Accept)
  wSalaryReliefM: 0.035, // Partner likes dumping bad salary (+$10M relief -> +0.35 logit)
  wNetOvrDelta: 0.06,    // Partner values OVR slightly beyond raw formula
  wAssetCountGap: -0.25, // Partner dislikes absorbing 3-4 extra low-end roster bodies
  nSamples: 0,
  trainAcc: null
};

function sigmoid(z: number): number {
  if (z >= 20) return 1;
  if (z <= -20) return 0;
  return 1 / (1 + Math.exp(-z));
}

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

function round2(v: number): number {
  return Math.round(v * 100) / 100;
}

/**
 * Approximate BBGM's AI player trade value curve (0..100+ scale):
 * Nonlinear in OVR + POT upside + youth premium - overpaid contract penalty.
 */
export function computePlayerAIValue(p: ScoredPlayer): number {
  const ovrTerm = Math.pow(Math.max(0, p.ovr - 42), 1.55) * 0.34;
  const potUpside = Math.max(0, p.pot - p.ovr);
  const age = p.age ?? 26;
  const youthMult = age <= 23 ? 1.25 : age <= 26 ? 1.0 : age <= 30 ? 0.82 : 0.62;
  const potTerm = potUpside * 0.85 * youthMult;
  // AI penalizes expensive contracts on sub-star players.
  const contractPenalty = Math.max(0, p.salaryM - Math.max(4, (p.ovr - 50) * 1.9)) * 0.45;
  return round2(Math.max(0.5, ovrTerm + potTerm - contractPenalty));
}

/**
 * Value every draft pick based on round, years out, and the original team's projected strength.
 */
export function scoreDraftPicks(
  picks: BBGMDraftPick[],
  currentSeason: number,
  allScored: ScoredPlayer[],
  teams: BBGMTeam[]
): ScoredDraftPick[] {
  const teamMap = new Map(teams.map(t => [t.tid, t]));

  // Rank teams by top-10 modeled xWins (worst team -> pick #1, best team -> pick #30).
  const teamStrength = teams.map(t => {
    const top10 = allScored
      .filter(p => p.tid === t.tid)
      .sort((a, b) => b.xBpm - a.xBpm)
      .slice(0, 10);
    const xw = top10.reduce((acc, p) => acc + p.xWins, 0);
    return { tid: t.tid, xw };
  }).sort((a, b) => a.xw - b.xw); // ascending: worst team first

  const slotByTid = new Map<number, number>();
  teamStrength.forEach((row, idx) => slotByTid.set(row.tid, idx + 1));

  return picks
    .filter(pk => pk.season >= currentSeason && pk.season <= currentSeason + 4)
    .map(pk => {
      const origAbbrev = teamMap.get(pk.originalTid)?.abbrev ?? `T${pk.originalTid}`;
      const yearsOut = Math.max(0, pk.season - currentSeason);
      const baseSlot = pk.pick && pk.pick > 0
        ? pk.pick
        : (slotByTid.get(pk.originalTid) ?? 15) + (pk.round === 2 ? 30 : 0);

      // Future picks regress gently toward mid-round (15 or 45) and discount slightly.
      const regressedSlot = yearsOut === 0
        ? baseSlot
        : Math.round(baseSlot * Math.pow(0.75, yearsOut) + (pk.round === 1 ? 15 : 45) * (1 - Math.pow(0.75, yearsOut)));

      const discount = Math.pow(0.92, yearsOut);
      let modelXWins = 0.4;
      let aiValue = 2.0;
      if (pk.round === 1) {
        // #1 pick ~ 7.5 xW / 42 AI val; #15 pick ~ 2.8 xW / 16 AI val; #30 pick ~ 1.4 xW / 8 AI val
        const t = Math.max(0, 31 - Math.min(30, regressedSlot)) / 30;
        modelXWins = (1.2 + Math.pow(t, 1.8) * 6.5) * discount;
        aiValue = (7.5 + Math.pow(t, 1.85) * 36.0) * discount;
      } else {
        // 2nd round pick: #31 ~ 1.0 xW / 4.5 AI val; #60 ~ 0.3 xW / 1.5 AI val
        const t = Math.max(0, 61 - Math.min(60, regressedSlot)) / 30;
        modelXWins = (0.3 + t * 0.7) * discount;
        aiValue = (1.4 + t * 3.2) * discount;
      }

      const modelSurplusM = modelXWins * 2.6; // rookie-scale surplus value
      const label = `${pk.season} R${pk.round} (${origAbbrev})`;

      return {
        dpid: pk.dpid,
        tid: pk.tid,
        originalTid: pk.originalTid,
        originalAbbrev: origAbbrev,
        round: pk.round,
        season: pk.season,
        label,
        projectedSlot: regressedSlot,
        modelXWins: round2(modelXWins),
        modelSurplusM: round2(modelSurplusM),
        aiValue: round2(aiValue)
      };
    })
    .sort((a, b) => (a.season - b.season) || (a.round - b.round) || (a.projectedSlot - b.projectedSlot));
}

export function extractTradeFeatures(
  outgoingPlayers: ScoredPlayer[],
  incomingPlayers: ScoredPlayer[],
  outgoingPicks: ScoredDraftPick[],
  incomingPicks: ScoredDraftPick[]
): TradeFeatures {
  const outAi =
    outgoingPlayers.reduce((a, p) => a + computePlayerAIValue(p), 0) +
    outgoingPicks.reduce((a, pk) => a + pk.aiValue, 0);
  const inAi =
    incomingPlayers.reduce((a, p) => a + computePlayerAIValue(p), 0) +
    incomingPicks.reduce((a, pk) => a + pk.aiValue, 0);

  const outSal = outgoingPlayers.reduce((a, p) => a + p.salaryM, 0);
  const inSal = incomingPlayers.reduce((a, p) => a + p.salaryM, 0);

  const outOvr = outgoingPlayers.reduce((a, p) => a + p.ovr, 0);
  const inOvr = incomingPlayers.reduce((a, p) => a + p.ovr, 0);

  return {
    aiValueDelta: round2(outAi - inAi),
    salaryReliefM: round2(inSal - outSal),
    netOvrDelta: round2(outOvr - inOvr),
    assetCountGap: outgoingPlayers.length - incomingPlayers.length
  };
}

export function predictAcceptance(
  features: TradeFeatures,
  weights: AcceptanceModelWeights,
  salaryLegal: boolean
): number {
  if (!salaryLegal) return 0;
  const z =
    weights.intercept +
    weights.wAiValueDelta * features.aiValueDelta +
    weights.wSalaryReliefM * features.salaryReliefM +
    weights.wNetOvrDelta * features.netOvrDelta +
    weights.wAssetCountGap * features.assetCountGap;
  return round2(sigmoid(z));
}

/**
 * Fit an online Ridge-regularized logistic regression shrunk toward PRIOR_ACCEPTANCE_WEIGHTS.
 * Starts cleanly at the prior when n=0 and adapts smoothly as you log Accepted / Rejected / Countered deals.
 */
export function fitOnlineAcceptanceModel(
  examples: TradeTrainingExample[]
): AcceptanceModelWeights {
  const legalExamples = examples.filter(e => e.salaryLegal);
  if (legalExamples.length === 0) {
    return { ...PRIOR_ACCEPTANCE_WEIGHTS };
  }

  // Feature scaling for stable gradient ascent.
  const scales = [1, 10, 15, 15, 2];
  const prior = [
    PRIOR_ACCEPTANCE_WEIGHTS.intercept,
    PRIOR_ACCEPTANCE_WEIGHTS.wAiValueDelta * scales[1]!,
    PRIOR_ACCEPTANCE_WEIGHTS.wSalaryReliefM * scales[2]!,
    PRIOR_ACCEPTANCE_WEIGHTS.wNetOvrDelta * scales[3]!,
    PRIOR_ACCEPTANCE_WEIGHTS.wAssetCountGap * scales[4]!
  ];
  const w = [...prior];

  // L2 regularization strength toward prior (stronger when n is small, relaxes as n grows).
  const lambda = 2.0;
  const lr = 0.08;
  const steps = 60;

  for (let iter = 0; iter < steps; iter++) {
    const grad = [0, 0, 0, 0, 0];
    for (const ex of legalExamples) {
      const x = [
        1,
        ex.features.aiValueDelta / scales[1]!,
        ex.features.salaryReliefM / scales[2]!,
        ex.features.netOvrDelta / scales[3]!,
        ex.features.assetCountGap / scales[4]!
      ];
      let z = 0;
      for (let j = 0; j < 5; j++) z += w[j]! * x[j]!;
      const p = sigmoid(z);
      const err = ex.accepted - p;
      for (let j = 0; j < 5; j++) grad[j]! += err * x[j]!;
    }
    for (let j = 0; j < 5; j++) {
      // Subtract L2 penalty pulling toward prior
      const reg = lambda * (w[j]! - prior[j]!);
      w[j]! += (lr / Math.max(legalExamples.length, 4)) * (grad[j]! - reg);
    }
  }

  const fitted: AcceptanceModelWeights = {
    intercept: round2(w[0]!),
    wAiValueDelta: round2(w[1]! / scales[1]!),
    wSalaryReliefM: round2(w[2]! / scales[2]!),
    wNetOvrDelta: round2(w[3]! / scales[3]!),
    wAssetCountGap: round2(w[4]! / scales[4]!),
    nSamples: legalExamples.length,
    trainAcc: null
  };

  let correct = 0;
  for (const ex of legalExamples) {
    const pred = predictAcceptance(ex.features, fitted, true) >= 0.5 ? 1 : 0;
    if (pred === ex.accepted) correct++;
  }
  fitted.trainAcc = round2(correct / legalExamples.length);
  return fitted;
}

/**
 * Multi-for-multi + draft picks trade optimizer for a chosen partner team:
 * Given your current outgoing anchor (or incoming target), automatically searches
 * salary-legal multi-player + pick combinations (including partner cap filler & pick sweeteners)
 * maximizing Expected Value = P(Accept) * (Net xWins * 3 + Net Surplus * 0.35).
 */
export function optimizePartnerTradePackages(
  userTid: number,
  partnerTid: number,
  anchorOutPids: Set<number>,
  anchorInPids: Set<number>,
  allScored: ScoredPlayer[],
  allScoredPicks: ScoredDraftPick[],
  teams: BBGMTeam[],
  salaryCapM: number,
  modelWeights: AcceptanceModelWeights,
  maxResults = 5,
  salaryMatchPct = 125,
  deadCapByTid: Record<number, number> = {}
): OptimizedTradeProposal[] {
  const teamMap = new Map(teams.map(t => [t.tid, t]));
  const partnerAbbrev = teamMap.get(partnerTid)?.abbrev ?? `T${partnerTid}`;

  const myRoster = allScored.filter(p => p.tid === userTid);
  const partnerRoster = allScored.filter(p => p.tid === partnerTid);
  const myPayrollM = myRoster.reduce((a, p) => a + p.salaryM, 0) + (deadCapByTid[userTid] ?? 0);
  const partnerPayrollM = partnerRoster.reduce((a, p) => a + p.salaryM, 0) + (deadCapByTid[partnerTid] ?? 0);

  const myPicks = allScoredPicks.filter(pk => pk.tid === userTid).slice(0, 6);
  const partnerPicks = allScoredPicks.filter(pk => pk.tid === partnerTid).slice(0, 6);

  const baseOut = myRoster.filter(p => anchorOutPids.has(p.pid));
  const baseIn = partnerRoster.filter(p => anchorInPids.has(p.pid));

  // If neither side has an anchor, use your most overpaid/shoppable player as anchor.
  const outAnchor = baseOut.length > 0
    ? baseOut
    : myRoster.slice().sort((a, b) => a.surplusValueM - b.surplusValueM).slice(0, 1);

  // Candidate partner filler players (sorted by salary descending to fix over-cap 125% mismatches,
  // plus high-surplus targets).
  const partnerPool = partnerRoster
    .filter(p => !anchorInPids.has(p.pid))
    .sort((a, b) => (b.surplusValueM + b.xWins * 2) - (a.surplusValueM + a.xWins * 2));
  const partnerFillers = partnerRoster
    .filter(p => !anchorInPids.has(p.pid) && p.salaryM >= 3.0)
    .sort((a, b) => a.surplusValueM - b.surplusValueM) // bad contracts partner is eager to dump
    .slice(0, 6);

  const myFillers = myRoster
    .filter(p => !outAnchor.some(o => o.pid === p.pid))
    .sort((a, b) => a.surplusValueM - b.surplusValueM)
    .slice(0, 4);

  const candidateSets: Array<{
    outP: ScoredPlayer[];
    inP: ScoredPlayer[];
    outPk: ScoredDraftPick[];
    inPk: ScoredDraftPick[];
  }> = [];

  const inCoreCandidates: ScoredPlayer[][] = baseIn.length > 0
    ? [
        baseIn,
        ...partnerFillers.map(f => [...baseIn, f])
      ]
    : [
        ...partnerPool.slice(0, 8).map(p => [p]),
        ...partnerPool.slice(0, 4).flatMap(p =>
          partnerFillers.filter(f => f.pid !== p.pid).slice(0, 3).map(f => [p, f])
        )
      ];

  const outCoreCandidates: ScoredPlayer[][] = [
    outAnchor,
    ...myFillers.slice(0, 3).map(f => [...outAnchor, f])
  ];

  // Build candidate packages with optional 1-pick sweetener on either side.
  const myPickOpts: ScoredDraftPick[][] = [[], ...myPicks.slice(0, 3).map(pk => [pk])];
  const partnerPickOpts: ScoredDraftPick[][] = [[], ...partnerPicks.slice(0, 2).map(pk => [pk])];

  for (const outP of outCoreCandidates) {
    for (const inP of inCoreCandidates) {
      const ev = evaluateTrade(outP, inP, myPayrollM, salaryCapM, partnerPayrollM, salaryMatchPct);
      if (!ev.salaryLegal) continue;
      for (const outPk of myPickOpts) {
        for (const inPk of partnerPickOpts) {
          if (outPk.length > 0 && inPk.length > 0) continue; // don't swap picks both ways redundantly
          candidateSets.push({ outP, inP, outPk, inPk });
        }
      }
    }
  }

  const seenKeys = new Set<string>();
  const results: OptimizedTradeProposal[] = [];

  for (const c of candidateSets) {
    const key = [
      c.outP.map(p => p.pid).sort().join(","),
      c.inP.map(p => p.pid).sort().join(","),
      c.outPk.map(pk => pk.dpid).sort().join(","),
      c.inPk.map(pk => pk.dpid).sort().join(",")
    ].join("|");
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);

    const evalRes = evaluateTrade(c.outP, c.inP, myPayrollM, salaryCapM, partnerPayrollM, salaryMatchPct);
    if (!evalRes.salaryLegal) continue;

    const features = extractTradeFeatures(c.outP, c.inP, c.outPk, c.inPk);
    const pAccept = predictAcceptance(features, modelWeights, evalRes.salaryLegal);
    if (pAccept < 0.25) continue; // filter out unrealistic low-probability offers

    const pickNetXWins =
      c.inPk.reduce((a, pk) => a + pk.modelXWins, 0) -
      c.outPk.reduce((a, pk) => a + pk.modelXWins, 0);
    const pickNetSurplus =
      c.inPk.reduce((a, pk) => a + pk.modelSurplusM, 0) -
      c.outPk.reduce((a, pk) => a + pk.modelSurplusM, 0);

    const totalNetXWins = round2(evalRes.netXWins + pickNetXWins);
    const totalNetSurplusM = round2(evalRes.netSurplusM + pickNetSurplus);
    const rawGain = totalNetXWins * 3.0 + totalNetSurplusM * 0.35;
    if (rawGain <= 0.5) continue;

    const expectedValue = round2(pAccept * rawGain);
    const outLabel = [...c.outP.map(p => p.name.split(" ").pop() ?? p.name), ...c.outPk.map(pk => pk.label)].join(" + ");
    const inLabel = [...c.inP.map(p => p.name.split(" ").pop() ?? p.name), ...c.inPk.map(pk => pk.label)].join(" + ");

    results.push({
      partnerTid,
      partnerAbbrev,
      outgoingPlayers: c.outP,
      incomingPlayers: c.inP,
      outgoingPicks: c.outPk,
      incomingPicks: c.inPk,
      evalRes,
      pAccept,
      totalNetXWins,
      totalNetSurplusM,
      expectedValue,
      summary: `${outLabel} → ${inLabel}`
    });
  }

  return results
    .sort((a, b) => b.expectedValue - a.expectedValue)
    .slice(0, maxResults);
}

export function formatPct(p: number): string {
  return `${Math.round(p * 100)}%`;
}

export function formatSigned1(v: number): string {
  const s = round1(v).toFixed(1);
  return v > 0 ? `+${s}` : s;
}

/**
 * Dedicated Cap-Rule Solver:
 * When the current trade package breaks either team's 125% + $2.5M salary-matching rule,
 * finds the best human-readable 1-click adjustments:
 *   1) Add 1, 2, or 3 salary-matching contracts from the team sending too little salary
 *   2) Drop 1 or 2 contracts from the team sending too much salary
 * Ranked by P(Accept) and Net Wins/Surplus so every suggestion is 100% cap-legal for BOTH teams.
 */
export function suggestCapFixes(
  userTid: number,
  partnerTid: number,
  outgoingPlayers: ScoredPlayer[],
  incomingPlayers: ScoredPlayer[],
  outgoingPicks: ScoredDraftPick[],
  incomingPicks: ScoredDraftPick[],
  allScored: ScoredPlayer[],
  teams: BBGMTeam[],
  salaryCapM: number,
  modelWeights: AcceptanceModelWeights,
  maxFixes = 4,
  salaryMatchPct = 125,
  deadCapByTid: Record<number, number> = {}
): OptimizedTradeProposal[] {
  const teamMap = new Map(teams.map(t => [t.tid, t]));
  const userAbbrev = teamMap.get(userTid)?.abbrev ?? "YOU";
  const partnerAbbrev = teamMap.get(partnerTid)?.abbrev ?? "OPP";

  const myRoster = allScored.filter(p => p.tid === userTid);
  const partnerRoster = allScored.filter(p => p.tid === partnerTid);
  const myPayrollM = myRoster.reduce((a, p) => a + p.salaryM, 0) + (deadCapByTid[userTid] ?? 0);
  const partnerPayrollM = partnerRoster.reduce((a, p) => a + p.salaryM, 0) + (deadCapByTid[partnerTid] ?? 0);

  const baseEval = evaluateTrade(outgoingPlayers, incomingPlayers, myPayrollM, salaryCapM, partnerPayrollM, salaryMatchPct);
  if (baseEval.salaryLegal) return [];

  const outPidSet = new Set(outgoingPlayers.map(p => p.pid));
  const inPidSet = new Set(incomingPlayers.map(p => p.pid));

  interface CandidateFix {
    outP: ScoredPlayer[];
    inP: ScoredPlayer[];
    actionLabel: string;
    numChanges: number;
  }

  const candidates: CandidateFix[] = [];

  // Helper: generate 1-, 2-, and 3-player subsets from a small pool sorted by salary desc.
  const buildSubsets = (pool: ScoredPlayer[], maxSize: number): ScoredPlayer[][] => {
    const out: ScoredPlayer[][] = [];
    const n = pool.length;
    for (let i = 0; i < n; i++) {
      out.push([pool[i]!]);
      if (maxSize >= 2) {
        for (let j = i + 1; j < n; j++) {
          out.push([pool[i]!, pool[j]!]);
          if (maxSize >= 3 && n <= 10) {
            for (let k = j + 1; k < n; k++) {
              out.push([pool[i]!, pool[j]!, pool[k]!]);
            }
          }
        }
      }
    }
    return out;
  };

  const shortName = (p: ScoredPlayer) => {
    const parts = p.name.trim().split(/\s+/);
    const last = parts[parts.length - 1] ?? p.name;
    return `${last} ($${p.salaryM.toFixed(1)}M)`;
  };

  // Case A: Partner is over cap (you are sending too much salary, partner too little).
  if (!baseEval.partnerSalaryLegal) {
    // 1) Add 1-3 filler players from partner roster
    const partnerAvail = partnerRoster
      .filter(p => !inPidSet.has(p.pid) && p.salaryM >= 1.5)
      .sort((a, b) => b.salaryM - a.salaryM)
      .slice(0, 10);

    for (const addSet of buildSubsets(partnerAvail, 3)) {
      candidates.push({
        outP: outgoingPlayers,
        inP: [...incomingPlayers, ...addSet],
        actionLabel: `+ Add ${addSet.map(shortName).join(" + ")} from ${partnerAbbrev}`,
        numChanges: addSet.length
      });
    }

    // 2) Drop 1-2 outgoing players from your side (keep at least 1 outgoing player)
    if (outgoingPlayers.length >= 2) {
      const dropPool = outgoingPlayers.slice().sort((a, b) => b.salaryM - a.salaryM).slice(0, 8);
      for (const dropSet of buildSubsets(dropPool, Math.min(2, outgoingPlayers.length - 1))) {
        const dropIds = new Set(dropSet.map(p => p.pid));
        const kept = outgoingPlayers.filter(p => !dropIds.has(p.pid));
        if (kept.length === 0) continue;
        candidates.push({
          outP: kept,
          inP: incomingPlayers,
          actionLabel: `− Drop ${dropSet.map(shortName).join(" + ")} from ${userAbbrev}`,
          numChanges: dropSet.length
        });
      }
    }
  }

  // Case B: Your team is over cap (partner is sending too much salary, you too little).
  if (!baseEval.userSalaryLegal) {
    // 1) Add 1-3 filler players from your roster
    const myAvail = myRoster
      .filter(p => !outPidSet.has(p.pid) && p.salaryM >= 1.5)
      .sort((a, b) => b.salaryM - a.salaryM)
      .slice(0, 10);

    for (const addSet of buildSubsets(myAvail, 3)) {
      candidates.push({
        outP: [...outgoingPlayers, ...addSet],
        inP: incomingPlayers,
        actionLabel: `+ Add ${addSet.map(shortName).join(" + ")} from ${userAbbrev}`,
        numChanges: addSet.length
      });
    }

    // 2) Drop 1-2 incoming players from partner side (keep at least 1 incoming player)
    if (incomingPlayers.length >= 2) {
      const dropPool = incomingPlayers.slice().sort((a, b) => b.salaryM - a.salaryM).slice(0, 8);
      for (const dropSet of buildSubsets(dropPool, Math.min(2, incomingPlayers.length - 1))) {
        const dropIds = new Set(dropSet.map(p => p.pid));
        const kept = incomingPlayers.filter(p => !dropIds.has(p.pid));
        if (kept.length === 0) continue;
        candidates.push({
          outP: outgoingPlayers,
          inP: kept,
          actionLabel: `− Drop ${dropSet.map(shortName).join(" + ")} from ${partnerAbbrev}`,
          numChanges: dropSet.length
        });
      }
    }
  }

  const pickNetXWins =
    incomingPicks.reduce((a, pk) => a + pk.modelXWins, 0) -
    outgoingPicks.reduce((a, pk) => a + pk.modelXWins, 0);
  const pickNetSurplus =
    incomingPicks.reduce((a, pk) => a + pk.modelSurplusM, 0) -
    outgoingPicks.reduce((a, pk) => a + pk.modelSurplusM, 0);

  const seen = new Set<string>();
  const validFixes: Array<OptimizedTradeProposal & { rankScore: number }> = [];

  for (const c of candidates) {
    const key = `${c.outP.map(p => p.pid).sort().join(",")}|${c.inP.map(p => p.pid).sort().join(",")}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const evalRes = evaluateTrade(c.outP, c.inP, myPayrollM, salaryCapM, partnerPayrollM, salaryMatchPct);
    if (!evalRes.salaryLegal) continue;

    const feats = extractTradeFeatures(c.outP, c.inP, outgoingPicks, incomingPicks);
    const pAccept = predictAcceptance(feats, modelWeights, true);
    const totalNetXWins = round2(evalRes.netXWins + pickNetXWins);
    const totalNetSurplusM = round2(evalRes.netSurplusM + pickNetSurplus);
    const expectedValue = round2(pAccept * (totalNetXWins * 3.0 + totalNetSurplusM * 0.35));

    // Prefer minimal-change, high-P(Accept), positive-value fixes.
    const rankScore = pAccept * 12 + totalNetXWins * 1.5 + totalNetSurplusM * 0.15 - c.numChanges * 1.2;

    validFixes.push({
      partnerTid,
      partnerAbbrev,
      outgoingPlayers: c.outP,
      incomingPlayers: c.inP,
      outgoingPicks,
      incomingPicks,
      evalRes,
      pAccept,
      totalNetXWins,
      totalNetSurplusM,
      expectedValue,
      summary: c.actionLabel,
      actionLabel: c.actionLabel,
      rankScore
    });
  }

  return validFixes
    .sort((a, b) => b.rankScore - a.rankScore)
    .slice(0, maxFixes)
    .map(({ rankScore: _r, ...rest }) => rest);
}
