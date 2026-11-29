// extension/tests/scoring.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import weightsJson from "../src/data/model_weights.json";
import {
  analyzeTeamNeeds,
  evaluateTrade,
  findBestTradeTargets,
  mapArchetype,
  mapPosGroup,
  rankDraftBoard,
  scorePlayer
} from "../src/scoring";
import { buildTradeScratchpad, resolveSeasonAttr } from "../src/bbgm_idb";
import {
  PRIOR_ACCEPTANCE_WEIGHTS,
  extractTradeFeatures,
  fitOnlineAcceptanceModel,
  optimizePartnerTradePackages,
  predictAcceptance,
  scoreDraftPicks,
  suggestCapFixes
} from "../src/acceptance_model";
import type { BBGMDraftPick, BBGMPlayer, BBGMTeam, ModelWeights, TradeTrainingExample } from "../src/types";

const weights = weightsJson as unknown as ModelWeights;
const teams = new Map<number, BBGMTeam>([
  [0, { tid: 0, abbrev: "ATL", region: "Atlanta", name: "Gold Club" }],
  [1, { tid: 1, abbrev: "BOS", region: "Boston", name: "Massacre" }]
]);

const starPG: BBGMPlayer = {
  pid: 101,
  tid: 0,
  firstName: "Trae",
  lastName: "Young",
  born: { year: 1998 },
  contract: { amount: 40000, exp: 2027 },
  ratings: [{
    season: 2024, pos: "PG", ovr: 65, pot: 67, fuzz: 0,
    skills: ["B", "Ps", "V"],
    hgt: 34, stre: 35, spd: 76, jmp: 55, endu: 70,
    ins: 48, dnk: 58, ft: 86, fg: 65, tp: 78,
    diq: 38, oiq: 82, drb: 84, pss: 90, reb: 32
  }]
};

const cheapGemWing: BBGMPlayer = {
  pid: 102,
  tid: -1,
  firstName: "Value",
  lastName: "Wing",
  born: { year: 2000 },
  contract: { amount: 4500, exp: 2025 },
  ratings: [{
    season: 2024, pos: "SF", ovr: 55, pot: 58, fuzz: 2,
    skills: ["Dp", "3"],
    hgt: 68, stre: 58, spd: 68, jmp: 65, endu: 64,
    ins: 52, dnk: 62, ft: 75, fg: 60, tp: 72,
    diq: 72, oiq: 68, drb: 64, pss: 58, reb: 62
  }]
};

const overpaidBench: BBGMPlayer = {
  pid: 103,
  tid: 1,
  firstName: "Heavy",
  lastName: "Contract",
  born: { year: 1993 },
  contract: { amount: 32000, exp: 2026 },
  ratings: [{
    season: 2024, pos: "C", ovr: 54, pot: 54, fuzz: 0,
    skills: [],
    hgt: 70, stre: 68, spd: 32, jmp: 40, endu: 38,
    ins: 64, dnk: 54, ft: 55, fg: 50, tp: 20,
    diq: 48, oiq: 45, drb: 28, pss: 30, reb: 68
  }]
};

test("position and archetype mappings cover all 9 BBGM labels", () => {
  assert.equal(mapPosGroup("PG"), "PG");
  assert.equal(mapPosGroup("G"), "SG");
  assert.equal(mapPosGroup("GF"), "SF");
  assert.equal(mapPosGroup("FC"), "PF");
  assert.equal(mapPosGroup("C"), "C");
  assert.equal(mapArchetype("PG"), "Guard");
  assert.equal(mapArchetype("GF"), "Wing");
  assert.equal(mapArchetype("FC"), "Big");
});

test("scorePlayer computes finite xBPM, xWins, surplusValueM and respects fuzz toggle", () => {
  const fuzzed = scorePlayer(cheapGemWing, 2024, weights, teams, true);
  const raw = scorePlayer(cheapGemWing, 2024, weights, teams, false);
  if (!fuzzed || !raw) assert.fail("Expected non-null scored players");
  assert.equal(fuzzed.ovr, 57); // 55 + 2 fuzz
  assert.equal(raw.ovr, 55);
  assert.equal(fuzzed.salaryM, 4.5);
  assert.ok(fuzzed.xWins >= 0);
  assert.ok(Number.isFinite(fuzzed.surplusValueM));
  assert.ok(fuzzed.xBpm > raw.xBpm);
});

test("evaluateTrade scores acquiring cheap high-impact player over overpaid bench as a win", () => {
  const outP = scorePlayer(overpaidBench, 2024, weights, teams, true)!;
  const inP = scorePlayer(cheapGemWing, 2024, weights, teams, true)!;
  const evalRes = evaluateTrade([outP], [inP]);

  assert.ok(evalRes.netXWins > 0, `Expected positive netXWins, got ${evalRes.netXWins}`);
  assert.ok(evalRes.netSalaryM < 0, `Expected salary savings, got ${evalRes.netSalaryM}`);
  assert.ok(evalRes.netSurplusM > 15, `Expected large surplus gain, got ${evalRes.netSurplusM}`);
  assert.equal(evalRes.verdict, "Strong Win");
});

test("star PG gets positive xBPM and significant skill synergy note", () => {
  const s = scorePlayer(starPG, 2024, weights, teams, true)!;
  assert.ok(s.xBpm > 3, `Expected star PG xBPM > 3, got ${s.xBpm}`);
  assert.ok(s.skillSynergyNote > 5, `Expected B+Ps+V synergy note > 5, got ${s.skillSynergyNote}`);
  assert.equal(s.teamAbbrev, "ATL");
});

test("evaluateTrade enforces two-sided 125% + $2.5M salary matching (including over-cap partner)", () => {
  const cheap = scorePlayer(cheapGemWing, 2024, weights, teams, true)!; // $4.5M
  const expensive = scorePlayer(overpaidBench, 2024, weights, teams, true)!; // $32.0M
  // User over cap ($150M vs $136M cap): sending $4.5M cannot bring back $32M
  const illegalUser = evaluateTrade([cheap], [expensive], 150, 136, 100);
  assert.equal(illegalUser.userSalaryLegal, false);
  assert.equal(illegalUser.salaryLegal, false);

  // User under cap, but Partner over cap ($220M vs $165M): sending $32M to Partner for $4.5M fails Partner's 125% rule!
  const illegalPartner = evaluateTrade([expensive], [cheap], 160, 165, 220);
  assert.equal(illegalPartner.userSalaryLegal, true);
  assert.equal(illegalPartner.partnerSalaryLegal, false);
  assert.equal(illegalPartner.salaryLegal, false);
  assert.ok(illegalPartner.partnerFillerNeededM > 15, `Expected partner filler needed > $15M, got ${illegalPartner.partnerFillerNeededM}`);

  // Exact BBGM 147% > 125% rule (NO +$2.5M buffer): sending $10M for $14.7M while over cap MUST be illegal!
  const tenM = scorePlayer({ ...cheapGemWing, contract: { amount: 10000, exp: 2027 } }, 2024, weights, teams, true)!;
  const fourteenSevenM = scorePlayer({ ...overpaidBench, contract: { amount: 14700, exp: 2027 } }, 2024, weights, teams, true)!;
  const strict147 = evaluateTrade([tenM], [fourteenSevenM], 170, 165, 100, 125);
  assert.equal(strict147.userSalaryLegal, false);
  assert.equal(strict147.salaryLegal, false);
  assert.ok(strict147.salaryRuleNote.includes("147% > 125%"));

  // Both under cap after trade -> legal!
  const legalBoth = evaluateTrade([cheap], [expensive], 90, 136, 100);
  assert.equal(legalBoth.salaryLegal, true);
});

test("analyzeTeamNeeds and findBestTradeTargets surface realistic legal upgrades", () => {
  const pOut = scorePlayer(overpaidBench, 2024, weights, teams, true)!; // tid=1, OVR 54, $32M
  const pTarget = scorePlayer({ ...cheapGemWing, tid: 0 }, 2024, weights, teams, true)!; // tid=0, OVR 57, $4.5M
  const pStar = scorePlayer(starPG, 2024, weights, teams, true)!; // tid=0, OVR 65, $40M
  const allScored = [pOut, pTarget, pStar];

  const needs = analyzeTeamNeeds(1, allScored, 136);
  assert.ok(needs.weakPositions.length >= 1);
  assert.ok(needs.missingSynergy.some(s => s.skill === "B"));

  const suggestions = findBestTradeTargets(
    [pOut], 1, allScored, Array.from(teams.values()), 140, 136, needs
  );
  assert.ok(suggestions.length >= 1, "Should find at least 1 realistic legal trade target");
  assert.equal(suggestions[0]?.target.pid, pTarget.pid);
  assert.equal(suggestions[0]?.evalRes.salaryLegal, true);
});

test("rankDraftBoard identifies undervalued steals vs consensus POT/OVR order", () => {
  const highPotLowSkill = scorePlayer({
    ...overpaidBench,
    pid: 201, tid: -2,
    ratings: [{ ...overpaidBench.ratings[0]!, ovr: 48, pot: 76 }]
  }, 2024, weights, teams, true)!;
  const sleeper = scorePlayer({
    ...cheapGemWing,
    pid: 202, tid: -2,
    ratings: [{ ...cheapGemWing.ratings[0]!, ovr: 50, pot: 64 }]
  }, 2024, weights, teams, true)!;
  const needs = analyzeTeamNeeds(0, [scorePlayer(starPG, 2024, weights, teams, true)!], 136);
  const ranked = rankDraftBoard([highPotLowSkill, sleeper], needs);
  assert.equal(ranked[0]?.player.pid, sleeper.pid);
  assert.ok((ranked[0]?.stealDelta ?? 0) > 0);
});

test("resolveSeasonAttr resolves scalar, BBGM timeline arrays, and userTids arrays", () => {
  assert.equal(resolveSeasonAttr(7, 2024), 7);
  assert.equal(resolveSeasonAttr([{ start: null, value: 7 }], 2024), 7);
  assert.equal(
    resolveSeasonAttr([{ start: null, value: 9 }, { start: 2026, value: 7 }], 2027),
    7
  );
  assert.equal(
    resolveSeasonAttr([{ start: null, value: 9 }, { start: 2026, value: 7 }], 2024),
    9
  );
  assert.equal(resolveSeasonAttr([7, 12], 2024), 7);
  assert.equal(resolveSeasonAttr(undefined, 2024), null);
});

test("buildTradeScratchpad formats BBGM rid=0 trade proposal cleanly", () => {
  const scratch = buildTradeScratchpad(7, 22, [101, 102], [205], [12], [34]);
  assert.equal(scratch.rid, 0);
  assert.equal(scratch.teams.length, 2);
  assert.deepEqual(scratch.teams[0], {
    tid: 7, pids: [101, 102], pidsExcluded: [], dpids: [12], dpidsExcluded: []
  });
  assert.deepEqual(scratch.teams[1], {
    tid: 22, pids: [205], pidsExcluded: [], dpids: [34], dpidsExcluded: []
  });
});

test("scoreDraftPicks values 1st-round picks above 2nd-round picks and discounts future years", () => {
  const s0 = scorePlayer(starPG, 2024, weights, teams, true)!;
  const s1 = scorePlayer(overpaidBench, 2024, weights, teams, true)!;
  const picks: BBGMDraftPick[] = [
    { dpid: 1, tid: 1, originalTid: 1, round: 1, season: 2024 },
    { dpid: 2, tid: 1, originalTid: 1, round: 2, season: 2024 },
    { dpid: 3, tid: 1, originalTid: 1, round: 1, season: 2026 }
  ];
  const scored = scoreDraftPicks(picks, 2024, [s0, s1], Array.from(teams.values()));
  const r1Now = scored.find(p => p.dpid === 1)!;
  const r2Now = scored.find(p => p.dpid === 2)!;
  const r1Fut = scored.find(p => p.dpid === 3)!;
  assert.ok(r1Now.aiValue > r2Now.aiValue);
  assert.ok(r1Now.modelXWins > r2Now.modelXWins);
  assert.ok(r1Now.aiValue > r1Fut.aiValue);
});

test("fitOnlineAcceptanceModel calibrates live from logged accepted/rejected outcomes", () => {
  const baseFeatures = { aiValueDelta: 2, salaryReliefM: 0, netOvrDelta: 0, assetCountGap: 0 };
  const pPrior = predictAcceptance(baseFeatures, PRIOR_ACCEPTANCE_WEIGHTS, true);

  const rejectedExamples: TradeTrainingExample[] = Array.from({ length: 8 }, (_, i) => ({
    timestamp: `2026-01-0${i + 1}`,
    season: 2024,
    partnerAbbrev: "BOS",
    outgoingNames: ["A"],
    incomingNames: ["B"],
    outcome: "rejected",
    accepted: 0,
    features: baseFeatures,
    netXWins: 2,
    netSurplusM: 5,
    salaryLegal: true
  }));
  const fittedStrict = fitOnlineAcceptanceModel(rejectedExamples);
  const pAfterRejects = predictAcceptance(baseFeatures, fittedStrict, true);
  assert.ok(pAfterRejects < pPrior, `Expected P(Accept) to drop after rejections (${pAfterRejects} vs ${pPrior})`);
  assert.equal(fittedStrict.nSamples, 8);
  assert.equal(predictAcceptance(baseFeatures, fittedStrict, false), 0);
});

test("optimizePartnerTradePackages finds legal multi-for-multi + picks deal with positive EV", () => {
  const outBad = scorePlayer(overpaidBench, 2024, weights, teams, true)!; // tid=1, $32M
  const targetGem = scorePlayer({ ...cheapGemWing, tid: 0, pid: 301 }, 2024, weights, teams, true)!; // tid=0, $4.5M
  const partnerFiller = scorePlayer({
    ...overpaidBench, tid: 0, pid: 302, firstName: "Filler", lastName: "Vet",
    contract: { amount: 22000, exp: 2025 }
  }, 2024, weights, teams, true)!; // tid=0, $22M filler to satisfy cap matching!

  const allScored = [outBad, targetGem, partnerFiller];
  const picks: BBGMDraftPick[] = [
    { dpid: 10, tid: 1, originalTid: 1, round: 1, season: 2024 },
    { dpid: 11, tid: 0, originalTid: 0, round: 2, season: 2024 }
  ];
  const scoredPicks = scoreDraftPicks(picks, 2024, allScored, Array.from(teams.values()));
  const pkgs = optimizePartnerTradePackages(
    1, 0, new Set([outBad.pid]), new Set([targetGem.pid]),
    allScored, scoredPicks, Array.from(teams.values()), 136, PRIOR_ACCEPTANCE_WEIGHTS
  );
  assert.ok(pkgs.length >= 1, "Optimizer should construct a legal multi-player package");
  assert.equal(pkgs[0]?.evalRes.salaryLegal, true);
  assert.ok((pkgs[0]?.expectedValue ?? 0) > 0);
  const feats = extractTradeFeatures(pkgs[0]!.outgoingPlayers, pkgs[0]!.incomingPlayers, pkgs[0]!.outgoingPicks, pkgs[0]!.incomingPicks);
  assert.ok(Number.isFinite(feats.aiValueDelta));
});

test("suggestCapFixes solves an over-cap partner 596% mismatch via filler add or salary drop", () => {
  // Reproduces ATL sending $34.3M (CJ $21M + DFS $13.3M) to over-cap GS ($220M payroll vs $165M cap) for Melton ($5.5M)
  const cj = scorePlayer({ ...overpaidBench, tid: 1, pid: 401, firstName: "CJ", lastName: "McCollum", contract: { amount: 21000, exp: 2027 } }, 2024, weights, teams, true)!;
  const dfs = scorePlayer({ ...cheapGemWing, tid: 1, pid: 402, firstName: "Dorian", lastName: "Finney-Smith", contract: { amount: 13340, exp: 2029 } }, 2024, weights, teams, true)!;
  const melton = scorePlayer({ ...cheapGemWing, tid: 0, pid: 403, firstName: "De'Anthony", lastName: "Melton", contract: { amount: 5500, exp: 2028 } }, 2024, weights, teams, true)!;
  const gsBig1 = scorePlayer({ ...overpaidBench, tid: 0, pid: 404, firstName: "Andrew", lastName: "Wiggins", contract: { amount: 24000, exp: 2027 } }, 2024, weights, teams, true)!;
  const gsExtra = scorePlayer({ ...overpaidBench, tid: 0, pid: 405, firstName: "Cap", lastName: "Anchor", contract: { amount: 190000, exp: 2027 } }, 2024, weights, teams, true)!;

  const allScored = [cj, dfs, melton, gsBig1, gsExtra];
  const fixes = suggestCapFixes(
    1, 0, [cj, dfs], [melton], [], [],
    allScored, Array.from(teams.values()), 165.45, PRIOR_ACCEPTANCE_WEIGHTS
  );
  assert.ok(fixes.length >= 1, "Should suggest at least 1 cap-legal adjustment");
  assert.equal(fixes[0]?.evalRes.salaryLegal, true);
  assert.ok(fixes[0]?.actionLabel?.includes("Add") || fixes[0]?.actionLabel?.includes("Drop"));
});
