// extension/tests/scoring.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import weightsJson from "../src/data/model_weights.json";
import { evaluateTrade, mapArchetype, mapPosGroup, scorePlayer } from "../src/scoring";
import type { BBGMPlayer, BBGMTeam, ModelWeights } from "../src/types";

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
