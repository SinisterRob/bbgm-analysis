// extension/src/types.ts

export type RatingKey =
  | "hgt" | "stre" | "spd" | "jmp" | "endu"
  | "ins" | "dnk" | "ft" | "fg" | "tp"
  | "diq" | "oiq" | "drb" | "pss" | "reb";

export type PosGroup = "PG" | "SG" | "SF" | "PF" | "C" | "Other";
export type Archetype = "Guard" | "Wing" | "Big" | "Other";

export interface BBGMRating {
  season: number;
  pos: string;
  ovr: number;
  pot: number;
  fuzz?: number;
  skills?: string[];
  injuryIndex?: number | null;
  hgt: number;
  stre: number;
  spd: number;
  jmp: number;
  endu: number;
  ins: number;
  dnk: number;
  ft: number;
  fg: number;
  tp: number;
  diq: number;
  oiq: number;
  drb: number;
  pss: number;
  reb: number;
}

export interface BBGMContract {
  amount: number; // in thousands of dollars (e.g. 15000 = $15.0M)
  exp: number;
}

export interface BBGMPlayer {
  pid: number;
  tid: number; // >=0 team, -1 free agent, -2 draft prospect, -3 retired
  firstName: string;
  lastName: string;
  pos?: string;
  born?: { year: number };
  contract?: BBGMContract;
  ratings: BBGMRating[];
  draft?: { year: number; round?: number; pick?: number };
}

export interface BBGMTeam {
  tid: number;
  abbrev: string;
  region: string;
  name: string;
  cid?: number;
  did?: number;
}

export interface BBGMDraftPick {
  dpid: number;
  tid: number;
  originalTid: number;
  round: number;
  pick?: number;
  season: number;
}

export interface ScoredDraftPick {
  dpid: number;
  tid: number;
  originalTid: number;
  originalAbbrev: string;
  round: number;
  season: number;
  label: string;
  projectedSlot: number;
  modelXWins: number;
  modelSurplusM: number;
  aiValue: number;
}

export interface ActiveTradeState {
  teams: Array<{
    tid: number;
    pids: number[];
    dpids: number[];
  }>;
}

export interface LeagueSnapshot {
  leagueId?: number;
  leagueName: string;
  season: number;
  userTid: number;
  salaryCapM: number;
  salaryMatchPct?: number;          // BBGM gameAttributes.softCapTradeSalaryMatch (default 125)
  deadCapByTid?: Record<number, number>; // Waived player dead cap in $M by tid
  teams: BBGMTeam[];
  players: BBGMPlayer[];
  draftPicks?: BBGMDraftPick[];
  activeTrade?: ActiveTradeState | null;
}

export interface LinearModelSpec {
  intercept: number;
  beta: Record<RatingKey, number>;
}

export interface GroupModelSpec {
  bpm: LinearModelSpec;
  obpm: LinearModelSpec;
  dbpm: LinearModelSpec;
  cv_r2_bpm: number;
}

export interface SkillPremiumSpec {
  label: string;
  bpm_lift: number;
  obpm_lift: number;
  dbpm_lift: number;
  p_value: number;
}

export interface ModelWeights {
  version: string;
  generated_at: string;
  seasons: number | number[];
  rating_cols: RatingKey[];
  global_means: Record<RatingKey, number>;
  global_sds: Record<RatingKey, number>;
  ovr_baseline: { intercept: number; slope: number };
  group_weights: Record<string, GroupModelSpec>;
  skill_premiums: Record<string, SkillPremiumSpec>;
  economics: {
    replacement_bpm: number;
    starter_minutes_82g: number;
    dollars_per_win_m: number;
    min_salary_m: number;
    default_salary_cap_m: number;
  };
}

export interface ScoredPlayer {
  pid: number;
  tid: number;
  teamAbbrev: string;
  name: string;
  pos: string;
  posGroup: PosGroup;
  archetype: Archetype;
  age: number | null;
  ovr: number;
  pot: number;
  skills: string[];
  salaryM: number;
  contractExp: number | null;
  xBpm: number;
  xObpm: number;
  xDbpm: number;
  ovrExpectedBpm: number;
  edgeVsOvr: number;
  skillSynergyNote: number;
  xWins: number;
  fairSalaryM: number;
  surplusValueM: number;
  xWinsPer10M: number;
  draftScore: number;
  draftYear: number | null;
  linearCoreAvg: number; // avg of linear-scaling hgt/oiq/diq/reb
}

export interface TradeEvaluation {
  outgoing: ScoredPlayer[];
  incoming: ScoredPlayer[];
  outXBpm: number;
  inXBpm: number;
  netXBpm: number;
  outXWins: number;
  inXWins: number;
  netXWins: number;
  outSalaryM: number;
  inSalaryM: number;
  netSalaryM: number;
  outSurplusM: number;
  inSurplusM: number;
  netSurplusM: number;
  salaryLegal: boolean;
  userSalaryLegal: boolean;
  partnerSalaryLegal: boolean;
  partnerFillerNeededM: number;
  salaryRuleNote: string;
  verdict: "Strong Win" | "Slight Win" | "Fair Value" | "Slight Overpay" | "Heavy Overpay";
}

export interface TradeFeatures {
  aiValueDelta: number;      // AI value given - AI value received (positive favors partner)
  salaryReliefM: number;     // Salary partner dumps (inSalaryM - outSalaryM)
  netOvrDelta: number;       // Best/sum OVR given - received
  assetCountGap: number;     // outgoing assets - incoming assets (AI penalizes roster-crunch dumps)
}

export interface TradeTrainingExample {
  timestamp: string;
  season: number;
  partnerAbbrev: string;
  outgoingNames: string[];
  incomingNames: string[];
  outcome: "accepted" | "rejected" | "countered";
  accepted: 0 | 1;
  features: TradeFeatures;
  netXWins: number;
  netSurplusM: number;
  salaryLegal: boolean;
}

export interface AcceptanceModelWeights {
  intercept: number;
  wAiValueDelta: number;
  wSalaryReliefM: number;
  wNetOvrDelta: number;
  wAssetCountGap: number;
  nSamples: number;
  trainAcc: number | null;
}

export interface OptimizedTradeProposal {
  partnerTid: number;
  partnerAbbrev: string;
  outgoingPlayers: ScoredPlayer[];
  incomingPlayers: ScoredPlayer[];
  outgoingPicks: ScoredDraftPick[];
  incomingPicks: ScoredDraftPick[];
  evalRes: TradeEvaluation;
  pAccept: number;
  totalNetXWins: number;
  totalNetSurplusM: number;
  expectedValue: number; // pAccept * (totalNetXWins * 3.0 + totalNetSurplusM * 0.35)
  summary: string;
  actionLabel?: string; // plain-English adjustment, e.g. "+ Add Wiggins ($26.3M) from GS"
}

export interface LoggedTrade {
  timestamp: string;
  season: number;
  partnerAbbrev: string;
  outgoingNames: string[];
  incomingNames: string[];
  netXWins: number;
  netXBpm: number;
  netSalaryM: number;
  netSurplusM: number;
  salaryLegal: boolean;
  verdict: TradeEvaluation["verdict"];
  outcome?: "accepted" | "rejected" | "countered" | "saved";
  pAccept?: number;
}

export interface PositionGap {
  posGroup: Exclude<PosGroup, "Other">;
  teamBestXBpm: number;
  leagueStarterMedian: number;
  delta: number; // negative means team is below league starter median
  isNeed: boolean;
}

export interface TeamNeedsReport {
  payrollM: number;
  capSpaceM: number; // positive = under cap, negative = over cap
  positionGaps: PositionGap[];
  weakPositions: Array<Exclude<PosGroup, "Other">>;
  missingSynergy: Array<{ skill: string; label: string; bpmLift: number }>;
}

export interface TradeSuggestion {
  partnerTid: number;
  partnerAbbrev: string;
  target: ScoredPlayer;
  evalRes: TradeEvaluation;
  ovrDiff: number; // target.ovr - avg(outgoing.ovr)
  fillsNeed: boolean;
  addsSynergy: string[];
  score: number;
}

export interface RankedDraftProspect {
  player: ScoredPlayer;
  modelRank: number;
  consensusRank: number; // AI draft order proxy (POT + OVR)
  stealDelta: number; // consensusRank - modelRank (positive = undervalued steal)
  tier: "Tier 1" | "Tier 2" | "Sleeper" | "Depth";
  fillsNeed: boolean;
}
