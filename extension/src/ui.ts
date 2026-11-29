// extension/src/ui.ts
// Shadow-DOM 4-tab GM Copilot decision drawer (Roster, Free Agents, Draft Board, Trade Lab).

import {
  extractTradeFeatures,
  fitOnlineAcceptanceModel,
  formatPct,
  optimizePartnerTradePackages,
  predictAcceptance,
  scoreDraftPicks,
  suggestCapFixes
} from "./acceptance_model";
import { navigateToBBGMRoute, readActiveTradeFromBBGM, stageTradeInBBGM } from "./bbgm_idb";
import {
  analyzeTeamNeeds,
  evaluateTrade,
  getRosterActionTag,
  rankDraftBoard,
  scorePlayer
} from "./scoring";
import type {
  LeagueSnapshot,
  ModelWeights,
  ScoredDraftPick,
  ScoredPlayer,
  TeamNeedsReport,
  TradeTrainingExample
} from "./types";

export type TabId = "roster" | "fa" | "draft" | "trade";

interface UIState {
  open: boolean;
  tab: TabId;
  respectFuzz: boolean;
  loading: boolean;
  error: string | null;
  snapshot: LeagueSnapshot | null;
  scored: ScoredPlayer[];
  scoredPicks: ScoredDraftPick[];
  selectedTid: number;
  faPos: string;
  faMaxSal: number;
  faOnlyNeed: boolean;
  faSort: "surplusValueM" | "xWinsPer10M" | "xBpm" | "edgeVsOvr";
  draftPos: string;
  draftYear: string;
  draftSort: "modelRank" | "stealDelta" | "xBpm" | "linearCoreAvg";
  tradePartnerTid: number;
  tradeOutPids: Set<number>;
  tradeInPids: Set<number>;
  tradeOutDpids: Set<number>;
  tradeInDpids: Set<number>;
  tradePickerMode: "players" | "picks";
  toast: string | null;
  showGuide: boolean;
}

const STYLES = `
  :host {
    all: initial;
    font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    font-size: 13px;
    color: #181c22;
  }
  *, *::before, *::after { box-sizing: border-box; }

  .fab {
    position: fixed;
    right: 18px;
    bottom: 18px;
    z-index: 2147483000;
    background: #181c22;
    color: #ffffff;
    border: 1.5px solid #c45a1a;
    border-radius: 6px;
    padding: 8px 14px;
    font: 600 13px/1.2 inherit;
    cursor: pointer;
    box-shadow: 0 6px 20px rgba(0,0,0,0.22);
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }
  .fab:hover { background: #c45a1a; }
  .fab .dot { width: 8px; height: 8px; border-radius: 50%; background: #c45a1a; }
  .fab:hover .dot { background: #ffffff; }

  .drawer {
    position: fixed;
    top: 0;
    right: 0;
    width: min(610px, 100vw);
    height: 100vh;
    z-index: 2147483001;
    background: #f6f4ef;
    border-left: 2px solid #181c22;
    box-shadow: -8px 0 28px rgba(0,0,0,0.22);
    display: flex;
    flex-direction: column;
  }
  .hidden { display: none !important; }

  .header {
    background: #ffffff;
    border-bottom: 1.5px solid #181c22;
    padding: 10px 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .title-block h2 { margin: 0; font-size: 14px; font-weight: 700; letter-spacing: -0.01em; }
  .title-block .sub {
    font-size: 11px;
    color: #4c535f;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  }
  .hdr-actions { display: flex; align-items: center; gap: 6px; }
  button { font: inherit; cursor: pointer; }
  button:focus-visible, select:focus-visible { outline: 2px solid #c45a1a; outline-offset: 1px; }

  .btn {
    border: 1px solid #bdb4a3;
    background: #ffffff;
    color: #181c22;
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 11.5px;
    font-weight: 600;
  }
  .btn:hover { background: #f0ece3; }
  .btn-active { background: #181c22; color: #ffffff; border-color: #181c22; }
  .btn-xs {
    border: 1px solid #bdb4a3;
    background: #ffffff;
    color: #181c22;
    padding: 1px 6px;
    border-radius: 3px;
    font-size: 10.5px;
    font-weight: 600;
  }
  .btn-xs:hover { background: #181c22; color: #ffffff; border-color: #181c22; }
  .btn-primary {
    border: 1px solid #c45a1a;
    background: #c45a1a;
    color: #ffffff;
    padding: 4px 10px;
    border-radius: 4px;
    font-size: 11.5px;
    font-weight: 700;
  }
  .btn-primary:hover { background: #a34712; border-color: #a34712; }
  .btn-primary:disabled { opacity: 0.45; cursor: not-allowed; }
  .player-link {
    color: #181c22;
    font-weight: 700;
    text-decoration: none;
    cursor: pointer;
  }
  .player-link:hover { color: #c45a1a; text-decoration: underline; }
  .toast {
    background: #181c22;
    color: #ffffff;
    font-size: 11.5px;
    padding: 6px 10px;
    border-radius: 4px;
    margin-bottom: 8px;
  }
  .guide-box {
    background: #ffffff;
    border: 1px solid #bdb4a3;
    border-left: 3px solid #181c22;
    border-radius: 4px;
    padding: 8px 10px;
    margin-bottom: 10px;
    font-size: 11px;
    line-height: 1.45;
    color: #4c535f;
  }
  .guide-box strong { color: #181c22; }
  .guide-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4px 12px;
    margin-top: 4px;
  }
  th[data-tip] {
    position: relative;
    cursor: help;
    text-decoration: underline dotted #8a8375;
    text-underline-offset: 2px;
  }
  th[data-tip]:hover::after {
    content: attr(data-tip);
    position: absolute;
    top: calc(100% + 4px);
    left: 50%;
    transform: translateX(-50%);
    background: #181c22;
    color: #ffffff;
    font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    font-size: 11px;
    font-weight: 500;
    text-transform: none;
    letter-spacing: 0;
    line-height: 1.35;
    white-space: normal;
    width: 190px;
    padding: 6px 8px;
    border-radius: 4px;
    z-index: 20;
    pointer-events: none;
    box-shadow: 0 4px 12px rgba(0,0,0,0.22);
    text-align: left;
  }
  th.tip-right[data-tip]:hover::after {
    left: auto;
    right: 0;
    transform: none;
  }
  th.tip-left[data-tip]:hover::after {
    left: 0;
    transform: none;
  }

  .tabs {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    background: #f0ece3;
    border-bottom: 1px solid #d9d2c5;
    padding: 4px 8px 0;
    gap: 4px;
  }
  .tab {
    border: 1px solid transparent;
    border-bottom: 0;
    background: transparent;
    padding: 7px 6px;
    font-size: 12px;
    font-weight: 600;
    color: #4c535f;
    border-radius: 4px 4px 0 0;
  }
  .tab[aria-selected="true"] {
    background: #f6f4ef;
    color: #181c22;
    border-color: #d9d2c5;
    position: relative;
    top: 1px;
  }

  .body { flex: 1; overflow-y: auto; padding: 12px 14px; }

  /* Needs & Cap Strip */
  .needs-strip {
    background: #ffffff;
    border: 1px solid #d9d2c5;
    border-left: 3px solid #c45a1a;
    border-radius: 4px;
    padding: 7px 10px;
    margin-bottom: 10px;
    display: flex;
    flex-wrap: wrap;
    gap: 6px 12px;
    align-items: center;
    font-size: 11.5px;
  }
  .needs-item { display: inline-flex; align-items: center; gap: 4px; }
  .needs-lbl {
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #666e7a;
    font-weight: 700;
  }

  .kpi-row {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 6px;
    margin-bottom: 10px;
  }
  .kpi {
    background: #ffffff;
    border: 1px solid #d9d2c5;
    border-radius: 4px;
    padding: 6px 8px;
  }
  .kpi-lbl {
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #666e7a;
    font-weight: 700;
  }
  .kpi-val {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-variant-numeric: tabular-nums;
    font-size: 14px;
    font-weight: 700;
    margin-top: 2px;
  }

  .controls {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
    margin-bottom: 10px;
  }
  .controls label {
    font-size: 11px;
    font-weight: 600;
    color: #4c535f;
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  select {
    font: 600 11.5px inherit;
    background: #ffffff;
    border: 1px solid #bdb4a3;
    border-radius: 4px;
    padding: 3px 6px;
    color: #181c22;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    background: #ffffff;
    border: 1px solid #d9d2c5;
    border-radius: 4px;
    font-size: 11.5px;
  }
  th {
    text-align: left;
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #666e7a;
    background: #f0ece3;
    padding: 5px 6px;
    border-bottom: 1px solid #bdb4a3;
    white-space: nowrap;
  }
  th.num, td.num {
    text-align: right;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  td { padding: 5px 6px; border-bottom: 1px solid #f0ece3; vertical-align: middle; }
  tbody tr:hover { background: #faf8f4; }

  .badge {
    display: inline-block;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 9.5px;
    font-weight: 700;
    padding: 1px 5px;
    border-radius: 3px;
    white-space: nowrap;
  }
  .b-neu  { background: #f0ece3; color: #181c22; }
  .b-good { background: #dff0f1; color: #1c6b72; }
  .b-pos  { background: #f7e6da; color: #c45a1a; }
  .b-neg  { background: #f9e4e4; color: #b23838; }

  .skills {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 10px;
    color: #1c6b72;
    margin-left: 4px;
  }
  .pos-num  { color: #c45a1a; font-weight: 700; }
  .good-num { color: #1c6b72; font-weight: 700; }
  .neg-num  { color: #b23838; font-weight: 700; }

  /* Trade Lab */
  .trade-banner {
    background: #ffffff;
    border: 1.5px solid #181c22;
    border-radius: 5px;
    padding: 10px 12px;
    margin-bottom: 10px;
  }
  .trade-verdict-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    margin-bottom: 8px;
  }
  .verdict-group { display: inline-flex; align-items: center; gap: 6px; }
  .verdict-pill {
    font-size: 10.5px;
    font-weight: 700;
    padding: 2px 7px;
    border-radius: 4px;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .v-win  { background: #dff0f1; color: #1c6b72; }
  .v-fair { background: #f0ece3; color: #4c535f; }
  .v-loss { background: #f9e4e4; color: #b23838; }

  .suggest-box {
    background: #ffffff;
    border: 1px solid #d9d2c5;
    border-left: 3px solid #1c6b72;
    border-radius: 4px;
    padding: 8px 10px;
    margin-bottom: 10px;
  }
  .suggest-box h4 {
    margin: 0 0 6px;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #1c6b72;
  }
  .suggest-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 4px 6px;
    border-radius: 3px;
    border: 1px solid #f0ece3;
    margin-bottom: 4px;
    cursor: pointer;
    font-size: 11.5px;
  }
  .suggest-row:hover { background: #f6f4ef; border-color: #1c6b72; }

  .trade-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .trade-col h4 { margin: 0 0 6px; font-size: 11px; text-transform: uppercase; color: #4c535f; }
  .pick-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 4px 6px;
    background: #ffffff;
    border: 1px solid #d9d2c5;
    border-radius: 4px;
    margin-bottom: 4px;
    cursor: pointer;
    font-size: 11px;
  }
  .pick-row:hover { border-color: #181c22; }
  .pick-row.selected-out { background: #f9e4e4; border-color: #b23838; }
  .pick-row.selected-in  { background: #dff0f1; border-color: #1c6b72; }

  .status-box {
    background: #ffffff;
    border: 1px solid #d9d2c5;
    border-radius: 5px;
    padding: 14px;
    color: #4c535f;
    line-height: 1.5;
  }
  .status-box strong { color: #181c22; }
  .err { border-color: #b23838; color: #b23838; background: #f9e4e4; }
`;

function fmtSigned(v: number, digits = 1): string {
  const s = v.toFixed(digits);
  return v > 0 ? `+${s}` : s;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function mountGMCopilotUI(
  weights: ModelWeights,
  loadLeague: () => Promise<LeagueSnapshot>,
  options: { startOpen?: boolean } = {}
): { refresh: () => Promise<void>; setTab: (tab: TabId) => void } {
  const host = document.createElement("div");
  host.id = "bbgm-gm-copilot-root";
  document.body.appendChild(host);
  const shadow = host.attachShadow({ mode: "open" });

  const state: UIState = {
    open: Boolean(options.startOpen),
    tab: "roster",
    respectFuzz: true,
    loading: false,
    error: null,
    snapshot: null,
    scored: [],
    scoredPicks: [],
    selectedTid: 0,
    faPos: "ALL",
    faMaxSal: 999,
    faOnlyNeed: false,
    faSort: "surplusValueM",
    draftPos: "ALL",
    draftYear: "ALL",
    draftSort: "modelRank",
    tradePartnerTid: 1,
    tradeOutPids: new Set(),
    tradeInPids: new Set(),
    tradeOutDpids: new Set(),
    tradeInDpids: new Set(),
    tradePickerMode: "players",
    toast: null,
    showGuide: false
  };

  let lastOptPackages: ReturnType<typeof optimizePartnerTradePackages> = [];

  function setToast(msg: string) {
    state.toast = msg;
    render();
    window.setTimeout(() => {
      if (state.toast === msg) {
        state.toast = null;
        render();
      }
    }, 3500);
  }

  function trainingDataKey(): string {
    return `bbgm_copilot_train_${state.snapshot?.leagueId ?? "demo"}`;
  }

  function loadTrainingData(): TradeTrainingExample[] {
    try {
      const raw = window.localStorage.getItem(trainingDataKey());
      return raw ? (JSON.parse(raw) as TradeTrainingExample[]) : [];
    } catch {
      return [];
    }
  }

  function appendTrainingExample(entry: TradeTrainingExample) {
    try {
      const list = loadTrainingData();
      list.unshift(entry);
      window.localStorage.setItem(trainingDataKey(), JSON.stringify(list.slice(0, 200)));
    } catch {
      // ignore quota/private mode errors
    }
  }

  function applyActiveTrade(activeTrade: LeagueSnapshot["activeTrade"]) {
    if (!activeTrade || activeTrade.teams.length < 2) return false;
    const t0 = activeTrade.teams.find(t => t.tid === state.selectedTid) ?? activeTrade.teams[0];
    const t1 = activeTrade.teams.find(t => t.tid !== t0?.tid) ?? activeTrade.teams[1];
    if (!t0 || !t1) return false;
    state.selectedTid = t0.tid;
    state.tradePartnerTid = t1.tid;
    state.tradeOutPids = new Set(t0.pids);
    state.tradeInPids = new Set(t1.pids);
    state.tradeOutDpids = new Set(t0.dpids ?? []);
    state.tradeInDpids = new Set(t1.dpids ?? []);
    return t0.pids.length > 0 || t1.pids.length > 0 || (t0.dpids?.length ?? 0) > 0 || (t1.dpids?.length ?? 0) > 0;
  }

  function playerLinkHtml(p: ScoredPlayer): string {
    const lid = state.snapshot?.leagueId;
    if (lid == null) return `<strong>${escapeHtml(p.name)}</strong>`;
    return `<a class="player-link" href="/l/${lid}/player/${p.pid}">${escapeHtml(p.name)}</a>`;
  }

  function rescore() {
    if (!state.snapshot) {
      state.scored = [];
      state.scoredPicks = [];
      return;
    }
    const teamMap = new Map(state.snapshot.teams.map(t => [t.tid, t]));
    const scored: ScoredPlayer[] = [];
    for (const p of state.snapshot.players) {
      const s = scorePlayer(p, state.snapshot.season, weights, teamMap, state.respectFuzz);
      if (s) scored.push(s);
    }
    state.scored = scored;
    state.scoredPicks = scoreDraftPicks(
      state.snapshot.draftPicks ?? [],
      state.snapshot.season,
      scored,
      state.snapshot.teams
    );
  }

  function getCurrentNeeds(): TeamNeedsReport {
    const cap = state.snapshot?.salaryCapM ?? 136;
    const deadCap = state.snapshot?.deadCapByTid?.[state.selectedTid] ?? 0;
    return analyzeTeamNeeds(state.selectedTid, state.scored, cap, deadCap);
  }

  async function refresh() {
    state.loading = true;
    state.error = null;
    render();
    try {
      const snap = await loadLeague();
      state.snapshot = snap;
      state.selectedTid = snap.userTid;
      const otherTeam = snap.teams.find(t => t.tid !== snap.userTid);
      if (otherTeam) state.tradePartnerTid = otherTeam.tid;
      state.tradeOutPids.clear();
      state.tradeInPids.clear();
      rescore();
      // If BBGM currently has an active trade/counter-offer open, sync it automatically!
      if (snap.activeTrade) {
        applyActiveTrade(snap.activeTrade);
      }
    } catch (err) {
      state.error = err instanceof Error ? err.message : String(err);
    } finally {
      state.loading = false;
      render();
    }
  }

  function setTab(tab: TabId) {
    if (state.tab !== tab) {
      state.tab = tab;
      render();
    }
  }

  function renderNeedsStrip(needs: TeamNeedsReport): string {
    const capBadge = needs.capSpaceM >= 0
      ? `<span class="badge b-good">+$${needs.capSpaceM.toFixed(1)}M space</span>`
      : `<span class="badge b-pos">Over cap $${Math.abs(needs.capSpaceM).toFixed(1)}M</span>`;

    const weakHtml = needs.weakPositions
      .map(pos => {
        const g = needs.positionGaps.find(x => x.posGroup === pos);
        const deltaStr = g ? ` (${fmtSigned(g.delta, 1)})` : "";
        return `<span class="badge b-neg">${pos}${deltaStr}</span>`;
      })
      .join(" ");

    const synHtml = needs.missingSynergy.length > 0
      ? needs.missingSynergy.slice(0, 3).map(s => `<span class="badge b-pos">${s.skill} (+${s.bpmLift.toFixed(1)})</span>`).join(" ")
      : `<span class="badge b-good">All key tags covered</span>`;

    return `
      <div class="needs-strip" aria-label="Team needs and cap status">
        <span class="needs-item"><span class="needs-lbl">Cap:</span> ${capBadge}</span>
        <span class="needs-item"><span class="needs-lbl">Weak Pos:</span> ${weakHtml}</span>
        <span class="needs-item"><span class="needs-lbl">Missing Synergy:</span> ${synHtml}</span>
      </div>
    `;
  }

  function renderRosterTab(needs: TeamNeedsReport): string {
    const snap = state.snapshot!;
    const roster = state.scored
      .filter(p => p.tid === state.selectedTid)
      .sort((a, b) => b.xBpm - a.xBpm);

    const top10 = roster.slice(0, 10);
    const totalXWins = top10.reduce((a, p) => a + p.xWins, 0);
    const totalSurplus = roster.reduce((a, p) => a + p.surplusValueM, 0);
    const avgEdge = top10.length > 0 ? top10.reduce((a, p) => a + p.edgeVsOvr, 0) / top10.length : 0;

    const teamOpts = snap.teams
      .slice()
      .sort((a, b) => a.abbrev.localeCompare(b.abbrev))
      .map(t => `<option value="${t.tid}" ${t.tid === state.selectedTid ? "selected" : ""}>${escapeHtml(t.abbrev)} — ${escapeHtml(t.region)} ${escapeHtml(t.name)}</option>`)
      .join("");

    const rows = roster.map(p => {
      const tag = getRosterActionTag(p);
      return `
        <tr>
          <td>${playerLinkHtml(p)}${p.skills.length ? `<span class="skills">${escapeHtml(p.skills.join(","))}</span>` : ""}</td>
          <td><span class="badge b-neu">${escapeHtml(p.pos)}</span></td>
          <td class="num">${p.ovr}</td>
          <td class="num ${p.xBpm >= 0 ? "good-num" : "neg-num"}">${fmtSigned(p.xBpm)}</td>
          <td class="num ${p.edgeVsOvr >= 0.5 ? "pos-num" : p.edgeVsOvr <= -0.5 ? "neg-num" : ""}">${fmtSigned(p.edgeVsOvr)}</td>
          <td class="num">${p.xWins.toFixed(1)}</td>
          <td class="num">$${p.salaryM.toFixed(1)}M</td>
          <td class="num ${p.surplusValueM >= 0 ? "good-num" : "neg-num"}">${fmtSigned(p.surplusValueM)}M</td>
          <td><span class="badge b-${tag.tone}">${tag.label}</span></td>
          <td><button type="button" class="btn-xs" data-shop-pid="${p.pid}" title="Find realistic trade targets for ${escapeHtml(p.name)}">Shop</button></td>
        </tr>
      `;
    }).join("");

    return `
      <div class="controls">
        <label>Team: <select id="sel-roster-team">${teamOpts}</select></label>
        <button type="button" class="btn" id="btn-open-block">Trading Block &rarr;</button>
      </div>
      ${renderNeedsStrip(needs)}
      <div class="kpi-row">
        <div class="kpi"><div class="kpi-lbl">Top-10 xWins</div><div class="kpi-val">${totalXWins.toFixed(1)}</div></div>
        <div class="kpi"><div class="kpi-lbl">Payroll</div><div class="kpi-val">$${needs.payrollM.toFixed(1)}M</div></div>
        <div class="kpi"><div class="kpi-lbl">Roster Surplus</div><div class="kpi-val ${totalSurplus >= 0 ? "good-num" : "neg-num"}">${fmtSigned(totalSurplus)}M</div></div>
        <div class="kpi"><div class="kpi-lbl">Avg Edge vs OVR</div><div class="kpi-val ${avgEdge >= 0 ? "pos-num" : "neg-num"}">${fmtSigned(avgEdge, 2)}</div></div>
      </div>
      <table>
        <thead>
          <tr>
            <th class="tip-left" data-tip="Player name (click to open BBGM profile) and active synergy skill tags.">Player</th>
            <th data-tip="BBGM position label used to select positional Ridge weights.">Pos</th>
            <th class="num" data-tip="BBGM Overall rating (respects Fuzz toggle in header).">OVR</th>
            <th class="num" data-tip="Modeled Box Plus/Minus per 100 possessions (0 = avg, +4 = All-Star, -2 = replacement).">xBPM</th>
            <th class="num" data-tip="xBPM minus what a player with this OVR normally produces. Positive = hidden gem.">Edge</th>
            <th class="num" data-tip="Projected 82-game Wins Added above replacement (-2.0 BPM) at role minutes.">xW</th>
            <th class="num" data-tip="Current annual salary in millions ($M).">Sal</th>
            <th class="num tip-right" data-tip="Fair salary (xW × $3.3M/win) minus actual salary. Positive = bargain contract.">Surplus</th>
            <th class="tip-right" data-tip="GM recommendation: CORE, BARGAIN, GEM, SHOP (overpaid), or ROTATION.">Action</th>
            <th></th>
          </tr>
        </thead>
        <tbody>${rows || `<tr><td colspan="10">No players on this roster.</td></tr>`}</tbody>
      </table>
    `;
  }

  function renderFATab(needs: TeamNeedsReport): string {
    const weakSet = new Set<string>(needs.weakPositions);
    const missingSet = new Set(needs.missingSynergy.map(s => s.skill));

    const fas = state.scored
      .filter(p => p.tid === -1)
      .filter(p => state.faPos === "ALL" || p.posGroup === state.faPos)
      .filter(p => p.salaryM <= state.faMaxSal)
      .filter(p => {
        if (!state.faOnlyNeed) return true;
        return weakSet.has(p.posGroup) || p.skills.some(sk => missingSet.has(sk));
      })
      .sort((a, b) => (b[state.faSort] - a[state.faSort]) || (b.xBpm - a.xBpm))
      .slice(0, 35);

    const rows = fas.map(p => {
      const fillsPos = weakSet.has(p.posGroup);
      const addsSyn = p.skills.filter(sk => missingSet.has(sk));
      const fitBadges = [
        fillsPos ? `<span class="badge b-good">NEED</span>` : "",
        ...addsSyn.map(sk => `<span class="badge b-pos">+${sk}</span>`)
      ].filter(Boolean).join(" ");

      return `
        <tr>
          <td>${playerLinkHtml(p)}${p.skills.length ? `<span class="skills">${escapeHtml(p.skills.join(","))}</span>` : ""}</td>
          <td><span class="badge b-neu">${escapeHtml(p.pos)}</span></td>
          <td class="num">${p.ovr}</td>
          <td class="num ${p.xBpm >= 0 ? "good-num" : "neg-num"}">${fmtSigned(p.xBpm)}</td>
          <td class="num">$${p.salaryM.toFixed(1)}M</td>
          <td class="num good-num">$${p.fairSalaryM.toFixed(1)}M</td>
          <td class="num ${p.surplusValueM >= 0 ? "good-num" : "neg-num"}">${fmtSigned(p.surplusValueM)}M</td>
          <td>${fitBadges || "—"}</td>
          <td><button type="button" class="btn-xs" data-neg-pid="${p.pid}" title="Open BBGM contract negotiation for ${escapeHtml(p.name)}">Sign</button></td>
        </tr>
      `;
    }).join("");

    return `
      ${renderNeedsStrip(needs)}
      <div class="controls">
        <label>Pos:
          <select id="sel-fa-pos">
            ${["ALL", "PG", "SG", "SF", "PF", "C"].map(pos => `<option value="${pos}" ${state.faPos === pos ? "selected" : ""}>${pos}</option>`).join("")}
          </select>
        </label>
        <label>Max Ask:
          <select id="sel-fa-sal">
            <option value="999" ${state.faMaxSal === 999 ? "selected" : ""}>Any</option>
            <option value="2.5" ${state.faMaxSal === 2.5 ? "selected" : ""}>Vet Min (≤$2.5M)</option>
            <option value="6" ${state.faMaxSal === 6 ? "selected" : ""}>≤ $6M</option>
            <option value="15" ${state.faMaxSal === 15 ? "selected" : ""}>≤ $15M</option>
          </select>
        </label>
        <label>Sort:
          <select id="sel-fa-sort">
            <option value="surplusValueM" ${state.faSort === "surplusValueM" ? "selected" : ""}>Surplus ($M)</option>
            <option value="xBpm" ${state.faSort === "xBpm" ? "selected" : ""}>xBPM</option>
            <option value="xWinsPer10M" ${state.faSort === "xWinsPer10M" ? "selected" : ""}>xWins / $10M</option>
            <option value="edgeVsOvr" ${state.faSort === "edgeVsOvr" ? "selected" : ""}>Edge vs OVR</option>
          </select>
        </label>
        <label><input type="checkbox" id="chk-fa-need" ${state.faOnlyNeed ? "checked" : ""} /> Fits Need</label>
      </div>
      <table>
        <thead>
          <tr>
            <th class="tip-left" data-tip="Free agent name (click for BBGM profile) and synergy tags.">Free Agent</th>
            <th>Pos</th>
            <th class="num">OVR</th>
            <th class="num" data-tip="Modeled Box Plus/Minus per 100 possessions from positional Ridge model.">xBPM</th>
            <th class="num" data-tip="Player's current asking salary ($M/yr).">Ask</th>
            <th class="num" data-tip="Walk-away fair value (xWins × $3.3M/win). Avoid bidding above this.">Max Bid</th>
            <th class="num tip-right" data-tip="Max Bid minus Ask. Positive = value signing.">Surplus</th>
            <th class="tip-right" data-tip="NEED = fills your weakest position; +B/+Ps/+Dp/+R = adds missing synergy tag.">Fit</th>
            <th></th>
          </tr>
        </thead>
        <tbody>${rows || `<tr><td colspan="9">No free agents match these filters.</td></tr>`}</tbody>
      </table>
    `;
  }

  function renderDraftTab(needs: TeamNeedsReport): string {
    const allDraft = state.scored.filter(p => p.tid === -2);
    const years = Array.from(new Set(allDraft.map(p => p.draftYear).filter((y): y is number => y != null))).sort((a, b) => a - b);

    const filtered = allDraft
      .filter(p => state.draftPos === "ALL" || p.posGroup === state.draftPos)
      .filter(p => state.draftYear === "ALL" || String(p.draftYear) === state.draftYear);

    const ranked = rankDraftBoard(filtered, needs);
    const sorted = ranked.slice().sort((a, b) => {
      if (state.draftSort === "modelRank") return a.modelRank - b.modelRank;
      if (state.draftSort === "stealDelta") return b.stealDelta - a.stealDelta;
      if (state.draftSort === "xBpm") return b.player.xBpm - a.player.xBpm;
      return b.player.linearCoreAvg - a.player.linearCoreAvg;
    }).slice(0, 40);

    const rows = sorted.map(r => {
      const p = r.player;
      const stealHtml = r.stealDelta >= 6
        ? `<span class="badge b-good">+${r.stealDelta} Steal</span>`
        : r.stealDelta <= -6
        ? `<span class="badge b-neg">${r.stealDelta} Reach</span>`
        : `<span class="badge b-neu">${fmtSigned(r.stealDelta, 0)}</span>`;

      return `
        <tr>
          <td class="num">${r.modelRank}</td>
          <td>
            ${playerLinkHtml(p)}
            ${r.fillsNeed ? `<span class="badge b-good" style="margin-left:3px;">NEED</span>` : ""}
            ${p.skills.length ? `<span class="skills">${escapeHtml(p.skills.join(","))}</span>` : ""}
          </td>
          <td><span class="badge b-neu">${escapeHtml(p.pos)}</span></td>
          <td class="num">${p.age ?? "—"}</td>
          <td class="num">${p.ovr}/${p.pot}</td>
          <td class="num ${p.xBpm >= 0 ? "good-num" : "neg-num"}">${fmtSigned(p.xBpm)}</td>
          <td class="num">${p.linearCoreAvg.toFixed(0)}</td>
          <td class="num">#${r.consensusRank}</td>
          <td>${stealHtml}</td>
        </tr>
      `;
    }).join("");

    return `
      <div class="controls">
        <label>Class:
          <select id="sel-draft-year">
            <option value="ALL" ${state.draftYear === "ALL" ? "selected" : ""}>All Classes</option>
            ${years.map(y => `<option value="${y}" ${state.draftYear === String(y) ? "selected" : ""}>${y}</option>`).join("")}
          </select>
        </label>
        <label>Pos:
          <select id="sel-draft-pos">
            ${["ALL", "PG", "SG", "SF", "PF", "C"].map(pos => `<option value="${pos}" ${state.draftPos === pos ? "selected" : ""}>${pos}</option>`).join("")}
          </select>
        </label>
        <label>Sort:
          <select id="sel-draft-sort">
            <option value="modelRank" ${state.draftSort === "modelRank" ? "selected" : ""}>Model Rank</option>
            <option value="stealDelta" ${state.draftSort === "stealDelta" ? "selected" : ""}>Biggest Steals vs AI</option>
            <option value="xBpm" ${state.draftSort === "xBpm" ? "selected" : ""}>Current xBPM</option>
            <option value="linearCoreAvg" ${state.draftSort === "linearCoreAvg" ? "selected" : ""}>Linear Core (Hgt/IQ/Reb)</option>
          </select>
        </label>
        <button type="button" class="btn" id="btn-open-draft">Draft Room &rarr;</button>
      </div>
      <table>
        <thead>
          <tr>
            <th class="num tip-left" data-tip="Model draft rank combining xBPM, age/POT upside, and linear-scaling core.">#</th>
            <th>Prospect</th>
            <th>Pos</th>
            <th class="num">Age</th>
            <th class="num">OVR/POT</th>
            <th class="num" data-tip="Current modeled BPM per 100 possessions.">xBPM</th>
            <th class="num" data-tip="Average of Height, OIQ, DIQ, and Rebounding (verified linear scaling with no ceiling).">Core</th>
            <th class="num tip-right" data-tip="Estimated AI draft order based on POT and OVR.">Mock</th>
            <th class="tip-right" data-tip="Mock Rank minus Model Rank. +Steal = AI is sleeping on this prospect.">Value</th>
          </tr>
        </thead>
        <tbody>${rows || `<tr><td colspan="9">No draft prospects found in this league.</td></tr>`}</tbody>
      </table>
    `;
  }

  function renderTradeTab(needs: TeamNeedsReport): string {
    const snap = state.snapshot!;
    const myPlayers = state.scored
      .filter(p => p.tid === state.selectedTid)
      .sort((a, b) => Number(state.tradeOutPids.has(b.pid)) - Number(state.tradeOutPids.has(a.pid)) || b.xWins - a.xWins);
    const partnerPlayers = state.scored
      .filter(p => p.tid === state.tradePartnerTid)
      .sort((a, b) => Number(state.tradeInPids.has(b.pid)) - Number(state.tradeInPids.has(a.pid)) || b.xWins - a.xWins);

    const myPicks = state.scoredPicks.filter(pk => pk.tid === state.selectedTid);
    const partnerPicks = state.scoredPicks.filter(pk => pk.tid === state.tradePartnerTid);

    const outgoing = myPlayers.filter(p => state.tradeOutPids.has(p.pid));
    const incoming = partnerPlayers.filter(p => state.tradeInPids.has(p.pid));
    const outgoingPicks = myPicks.filter(pk => state.tradeOutDpids.has(pk.dpid));
    const incomingPicks = partnerPicks.filter(pk => state.tradeInDpids.has(pk.dpid));

    const salaryMatchPct = snap.salaryMatchPct ?? 125;
    const deadCapByTid = snap.deadCapByTid ?? {};
    const partnerPayrollM = partnerPlayers.reduce((acc, p) => acc + p.salaryM, 0) + (deadCapByTid[state.tradePartnerTid] ?? 0);
    const evalRes = evaluateTrade(outgoing, incoming, needs.payrollM, snap.salaryCapM, partnerPayrollM, salaryMatchPct);

    const pickNetXWins =
      incomingPicks.reduce((a, pk) => a + pk.modelXWins, 0) -
      outgoingPicks.reduce((a, pk) => a + pk.modelXWins, 0);
    const pickNetSurplus =
      incomingPicks.reduce((a, pk) => a + pk.modelSurplusM, 0) -
      outgoingPicks.reduce((a, pk) => a + pk.modelSurplusM, 0);
    const totalNetXWins = evalRes.netXWins + pickNetXWins;
    const totalNetSurplusM = evalRes.netSurplusM + pickNetSurplus;

    const trainExamples = loadTrainingData();
    const accModel = fitOnlineAcceptanceModel(trainExamples);
    const features = extractTradeFeatures(outgoing, incoming, outgoingPicks, incomingPicks);
    const hasAssets = outgoing.length + incoming.length + outgoingPicks.length + incomingPicks.length > 0;
    const pAccept = hasAssets ? predictAcceptance(features, accModel, evalRes.salaryLegal) : 0;

    const plainVerdict =
      evalRes.verdict === "Strong Win" ? "Great Deal"
      : evalRes.verdict === "Slight Win" ? "Good Deal"
      : evalRes.verdict === "Fair Value" ? "Fair Deal"
      : evalRes.verdict === "Slight Overpay" ? "Slight Overpay"
      : "Bad Deal";

    const verdictCls =
      evalRes.verdict.includes("Win") ? "v-win"
      : evalRes.verdict.includes("Overpay") ? "v-loss"
      : "v-fair";

    const capPill = !hasAssets
      ? ""
      : `<span class="badge ${evalRes.salaryLegal ? "b-good" : "b-neg"}">${evalRes.salaryLegal ? "Cap Legal" : "Cap Broken"}</span>`;

    // Context-aware single suggestion box:
    // - If Cap is Broken -> show concrete 1-click Cap-Rule Fixes (+ Add filler / - Drop salary)
    // - If Cap is Legal  -> show top 3 legal multi-player + pick upgrades
    let smartBoxHtml = "";
    if (hasAssets && !evalRes.salaryLegal) {
      const fixes = suggestCapFixes(
        state.selectedTid, state.tradePartnerTid,
        outgoing, incoming, outgoingPicks, incomingPicks,
        state.scored, snap.teams, snap.salaryCapM, accModel, 4, salaryMatchPct, deadCapByTid
      );
      lastOptPackages = fixes;
      smartBoxHtml = `
        <div class="suggest-box" style="border-left-color:#b23838; background:#fffaf9;">
          <h4 style="margin:0 0 6px; color:#b23838;">Fix Cap Rules (Click to Apply)</h4>
          ${fixes.length === 0
            ? `<div style="font-size:11.5px; color:#4c535f;">No 1–3 player adjustment satisfies both teams' 125% rule. Try a different partner or drop a max contract.</div>`
            : fixes.map((fx, idx) => `
              <div class="suggest-row" data-apply-opt="${idx}">
                <span><strong>${escapeHtml(fx.actionLabel ?? fx.summary)}</strong></span>
                <span class="num" style="white-space:nowrap;">
                  <span class="badge b-good">${formatPct(fx.pAccept)}</span>
                  <span class="${fx.totalNetXWins >= 0 ? "good-num" : "neg-num"}">${fmtSigned(fx.totalNetXWins)}W</span>
                </span>
              </div>
            `).join("")}
        </div>
      `;
    } else {
      const optPackages = optimizePartnerTradePackages(
        state.selectedTid, state.tradePartnerTid,
        state.tradeOutPids, state.tradeInPids,
        state.scored, state.scoredPicks,
        snap.teams, snap.salaryCapM, accModel, 3, salaryMatchPct, deadCapByTid
      );
      lastOptPackages = optPackages;
      const partnerAbbr = snap.teams.find(t => t.tid === state.tradePartnerTid)?.abbrev ?? "Partner";
      const modelTag = accModel.nSamples > 0 ? `Live model (${accModel.nSamples})` : "Base model";
      smartBoxHtml = `
        <div class="suggest-box" style="border-left-color:#1c6b72;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:5px;">
            <h4 style="margin:0; color:#1c6b72;">Best Legal Deals w/ ${escapeHtml(partnerAbbr)} (Click to Load)</h4>
            <span class="badge b-neu">${modelTag}</span>
          </div>
          ${optPackages.length === 0
            ? `<div style="font-size:11.5px; color:#4c535f;">Select a player to send out (or click <strong>Sync</strong> after an AI counter-offer).</div>`
            : optPackages.map((pkg, idx) => `
              <div class="suggest-row" data-apply-opt="${idx}">
                <span><strong>${escapeHtml(pkg.summary)}</strong></span>
                <span class="num" style="white-space:nowrap;">
                  <span class="badge b-pos">${formatPct(pkg.pAccept)}</span>
                  <span class="good-num">${fmtSigned(pkg.totalNetXWins)}W</span>
                </span>
              </div>
            `).join("")}
        </div>
      `;
    }

    const partnerOpts = snap.teams
      .filter(t => t.tid !== state.selectedTid)
      .sort((a, b) => a.abbrev.localeCompare(b.abbrev))
      .map(t => `<option value="${t.tid}" ${t.tid === state.tradePartnerTid ? "selected" : ""}>${escapeHtml(t.abbrev)} — ${escapeHtml(t.region)} ${escapeHtml(t.name)}</option>`)
      .join("");

    const renderPlayerRows = (list: ScoredPlayer[], side: "out" | "in") =>
      list.map(p => {
        const isSel = side === "out" ? state.tradeOutPids.has(p.pid) : state.tradeInPids.has(p.pid);
        const cls = isSel ? (side === "out" ? "selected-out" : "selected-in") : "";
        return `
          <div class="pick-row ${cls}" data-trade-side="${side}" data-pid="${p.pid}">
            <span><strong>${escapeHtml(p.name)}</strong> <span class="badge b-neu">${escapeHtml(p.pos)} ${p.ovr}</span></span>
            <span class="num">$${p.salaryM.toFixed(1)}M</span>
          </div>
        `;
      }).join("");

    const renderPickRows = (picks: ScoredDraftPick[], side: "out" | "in") =>
      picks.slice(0, 10).map(pk => {
        const isSel = side === "out" ? state.tradeOutDpids.has(pk.dpid) : state.tradeInDpids.has(pk.dpid);
        const cls = isSel ? (side === "out" ? "selected-out" : "selected-in") : "";
        return `
          <div class="pick-row ${cls}" data-pick-side="${side}" data-dpid="${pk.dpid}">
            <span><strong>${escapeHtml(pk.label)}</strong></span>
            <span class="num">~#${pk.projectedSlot} · ${pk.modelXWins.toFixed(1)}W</span>
          </div>
        `;
      }).join("");

    const logHtml = trainExamples.length === 0 ? "" : `
      <details style="margin-top:10px; background:#fff; border:1px solid #d9d2c5; border-radius:4px; padding:6px 10px; font-size:11.5px;">
        <summary style="cursor:pointer; font-weight:700; color:#4c535f;">
          Saved Proposals (${trainExamples.length})
        </summary>
        <div style="margin-top:6px;">
          <button type="button" class="btn-xs" id="btn-export-log" style="margin-bottom:6px;">Export JSON</button>
          ${trainExamples.slice(0, 8).map(d => `
            <div style="font-size:11px; padding:3px 0; border-bottom:1px solid #f0ece3; display:flex; justify-content:space-between; gap:6px;">
              <span>
                <span class="badge ${d.outcome === "accepted" ? "b-good" : d.outcome === "countered" ? "b-pos" : "b-neg"}">${d.outcome}</span>
                <strong>${escapeHtml(d.partnerAbbrev)}</strong>: ${escapeHtml(d.outgoingNames.join("+") || "—")} &rarr; ${escapeHtml(d.incomingNames.join("+") || "—")}
              </span>
              <span class="num ${d.netXWins >= 0 ? "good-num" : "neg-num"}">${fmtSigned(d.netXWins)}W</span>
            </div>
          `).join("")}
        </div>
      </details>
    `;

    return `
      <div class="controls">
        <label>Partner: <select id="sel-trade-partner">${partnerOpts}</select></label>
        <button type="button" class="btn" id="btn-sync-trade" title="Pull BBGM's live trade screen &amp; AI counter-offer">Sync</button>
        <button type="button" class="btn-primary" id="btn-stage-trade" ${hasAssets ? "" : "disabled"}>Stage in BBGM &rarr;</button>
        <button type="button" class="btn" id="btn-trade-clear">Clear</button>
      </div>

      <div class="trade-banner">
        <div class="trade-verdict-row">
          <strong>${hasAssets ? `${outgoing.length} out ($${evalRes.outSalaryM.toFixed(1)}M) → ${incoming.length} in ($${evalRes.inSalaryM.toFixed(1)}M)` : "No players selected"}</strong>
          <span class="verdict-group">
            ${capPill}
            ${hasAssets ? `<span class="verdict-pill ${verdictCls}">${plainVerdict}</span>` : ""}
          </span>
        </div>
        <div class="kpi-row" style="grid-template-columns: repeat(3, 1fr); margin-bottom:6px;">
          <div class="kpi"><div class="kpi-lbl">Accept Chance</div><div class="kpi-val ${pAccept >= 0.55 ? "good-num" : pAccept >= 0.35 ? "pos-num" : "neg-num"}">${hasAssets ? formatPct(pAccept) : "—"}</div></div>
          <div class="kpi"><div class="kpi-lbl">Wins Impact</div><div class="kpi-val ${totalNetXWins >= 0 ? "good-num" : "neg-num"}">${hasAssets ? `${fmtSigned(totalNetXWins)}W` : "—"}</div></div>
          <div class="kpi"><div class="kpi-lbl">Net Value</div><div class="kpi-val ${totalNetSurplusM >= 0 ? "good-num" : "neg-num"}">${hasAssets ? `${fmtSigned(totalNetSurplusM)}M` : "—"}</div></div>
        </div>
        <div style="font-size:11px; color:${evalRes.salaryLegal ? "#4c535f" : "#b23838"}; font-weight:${evalRes.salaryLegal ? "500" : "600"};">
          ${escapeHtml(evalRes.salaryRuleNote)}
        </div>
        ${hasAssets ? `
          <div style="margin-top:6px; padding-top:6px; border-top:1px solid #f0ece3; display:flex; align-items:center; justify-content:space-between; font-size:11px; color:#4c535f;">
            <span>Log BBGM result to train model:</span>
            <span style="display:inline-flex; gap:4px;">
              <button type="button" class="btn-xs" data-log-outcome="accepted">Accepted ✓</button>
              <button type="button" class="btn-xs" data-log-outcome="countered">Countered ↺</button>
              <button type="button" class="btn-xs" data-log-outcome="rejected">Rejected ✗</button>
            </span>
          </div>
        ` : ""}
      </div>

      ${smartBoxHtml}

      <div class="controls" style="margin-bottom:6px;">
        <button type="button" class="btn ${state.tradePickerMode === "players" ? "btn-active" : ""}" data-picker-mode="players">Players (${outgoing.length}/${incoming.length})</button>
        <button type="button" class="btn ${state.tradePickerMode === "picks" ? "btn-active" : ""}" data-picker-mode="picks">Draft Picks (${outgoingPicks.length}/${incomingPicks.length})</button>
      </div>

      <div class="trade-cols">
        <div class="trade-col">
          <h4>You Send</h4>
          ${state.tradePickerMode === "players" ? renderPlayerRows(myPlayers, "out") : renderPickRows(myPicks, "out")}
        </div>
        <div class="trade-col">
          <h4>You Receive</h4>
          ${state.tradePickerMode === "players" ? renderPlayerRows(partnerPlayers, "in") : renderPickRows(partnerPicks, "in")}
        </div>
      </div>
      ${logHtml}
    `;
  }

  function render() {
    const snap = state.snapshot;
    const subText = snap
      ? `${snap.leagueName} · Season ${snap.season} · Cap $${snap.salaryCapM}M`
      : "No league loaded";

    let bodyHtml = "";
    if (state.loading) {
      bodyHtml = `<div class="status-box">Reading active league from IndexedDB…</div>`;
    } else if (state.error) {
      bodyHtml = `<div class="status-box err"><strong>Unable to read league:</strong> ${escapeHtml(state.error)}</div>`;
    } else if (!snap) {
      bodyHtml = `<div class="status-box">Click <strong>Refresh</strong> while inside a Basketball GM league to score players.</div>`;
    } else {
      const needs = getCurrentNeeds();
      if (state.tab === "roster") bodyHtml = renderRosterTab(needs);
      else if (state.tab === "fa") bodyHtml = renderFATab(needs);
      else if (state.tab === "draft") bodyHtml = renderDraftTab(needs);
      else bodyHtml = renderTradeTab(needs);
    }

    shadow.innerHTML = `
      <style>${STYLES}</style>
      <button type="button" class="fab ${state.open ? "hidden" : ""}" id="btn-open" aria-label="Open BBGM GM Copilot">
        <span class="dot"></span> GM Copilot
      </button>
      <aside class="drawer ${state.open ? "" : "hidden"}" aria-label="BBGM GM Copilot">
        <header class="header">
          <div class="title-block">
            <h2>BBGM GM Copilot</h2>
            <div class="sub">${escapeHtml(subText)}</div>
          </div>
          <div class="hdr-actions">
            <button type="button" class="btn ${state.showGuide ? "btn-active" : ""}" id="btn-guide" title="Show/hide column & metric definitions">?</button>
            <button type="button" class="btn ${state.respectFuzz ? "btn-active" : ""}" id="btn-fuzz" title="Toggle fuzzed (visible) vs raw ratings">
              ${state.respectFuzz ? "Fuzz: On" : "Fuzz: Raw"}
            </button>
            <button type="button" class="btn" id="btn-refresh">Refresh</button>
            <button type="button" class="btn" id="btn-close" aria-label="Close drawer">&times;</button>
          </div>
        </header>
        <nav class="tabs" role="tablist">
          <button type="button" class="tab" role="tab" data-tab="roster" aria-selected="${state.tab === "roster"}">Roster</button>
          <button type="button" class="tab" role="tab" data-tab="fa" aria-selected="${state.tab === "fa"}">Free Agents</button>
          <button type="button" class="tab" role="tab" data-tab="draft" aria-selected="${state.tab === "draft"}">Draft Board</button>
          <button type="button" class="tab" role="tab" data-tab="trade" aria-selected="${state.tab === "trade"}">Trade Lab</button>
        </nav>
        <div class="body">
          ${state.toast ? `<div class="toast">${escapeHtml(state.toast)}</div>` : ""}
          ${state.showGuide ? `
            <div class="guide-box">
              <strong>Metrics Guide</strong> (hover any underlined column header for details)
              <div class="guide-grid">
                <div><strong>xBPM:</strong> Modeled pts/100 above avg (0=avg, +4=All-Star)</div>
                <div><strong>Edge:</strong> xBPM vs OVR expectation (+ = hidden gem)</div>
                <div><strong>xW:</strong> Projected 82-game Wins Added above replacement</div>
                <div><strong>Surplus:</strong> Fair salary (xW × $3.3M) minus actual salary</div>
                <div><strong>Max Bid:</strong> Walk-away FA contract value based on xW</div>
                <div><strong>Core / Steal:</strong> Hgt+OIQ+DIQ+Reb avg · AI Mock vs Model rank</div>
              </div>
            </div>
          ` : ""}
          ${bodyHtml}
        </div>
      </aside>
    `;

    // Wire events
    shadow.getElementById("btn-open")?.addEventListener("click", () => {
      state.open = true;
      if (!state.snapshot && !state.loading) void refresh();
      else render();
    });
    shadow.getElementById("btn-close")?.addEventListener("click", () => {
      state.open = false;
      render();
    });
    shadow.getElementById("btn-refresh")?.addEventListener("click", () => { void refresh(); });
    shadow.getElementById("btn-guide")?.addEventListener("click", () => {
      state.showGuide = !state.showGuide;
      render();
    });
    shadow.getElementById("btn-fuzz")?.addEventListener("click", () => {
      state.respectFuzz = !state.respectFuzz;
      rescore();
      render();
    });

    shadow.querySelectorAll<HTMLButtonElement>(".tab").forEach(btn => {
      btn.addEventListener("click", () => {
        state.tab = btn.dataset.tab as TabId;
        render();
      });
    });

    shadow.getElementById("sel-roster-team")?.addEventListener("change", e => {
      state.selectedTid = Number((e.target as HTMLSelectElement).value);
      state.tradeOutPids.clear();
      render();
    });

    // 1-click "Shop" button on Roster -> jumps straight into Trade Lab with Trade Finder populated!
    shadow.querySelectorAll<HTMLButtonElement>("[data-shop-pid]").forEach(btn => {
      btn.addEventListener("click", () => {
        const pid = Number(btn.dataset.shopPid);
        state.tradeOutPids.clear();
        state.tradeInPids.clear();
        state.tradeOutPids.add(pid);
        state.tab = "trade";
        render();
      });
    });

    shadow.getElementById("sel-fa-pos")?.addEventListener("change", e => {
      state.faPos = (e.target as HTMLSelectElement).value;
      render();
    });
    shadow.getElementById("sel-fa-sal")?.addEventListener("change", e => {
      state.faMaxSal = Number((e.target as HTMLSelectElement).value);
      render();
    });
    shadow.getElementById("sel-fa-sort")?.addEventListener("change", e => {
      state.faSort = (e.target as HTMLSelectElement).value as UIState["faSort"];
      render();
    });
    shadow.getElementById("chk-fa-need")?.addEventListener("change", e => {
      state.faOnlyNeed = (e.target as HTMLInputElement).checked;
      render();
    });

    shadow.getElementById("sel-draft-pos")?.addEventListener("change", e => {
      state.draftPos = (e.target as HTMLSelectElement).value;
      render();
    });
    shadow.getElementById("sel-draft-year")?.addEventListener("change", e => {
      state.draftYear = (e.target as HTMLSelectElement).value;
      render();
    });
    shadow.getElementById("sel-draft-sort")?.addEventListener("change", e => {
      state.draftSort = (e.target as HTMLSelectElement).value as UIState["draftSort"];
      render();
    });

    shadow.getElementById("sel-trade-partner")?.addEventListener("change", e => {
      state.tradePartnerTid = Number((e.target as HTMLSelectElement).value);
      state.tradeInPids.clear();
      state.tradeInDpids.clear();
      render();
    });
    shadow.getElementById("btn-trade-clear")?.addEventListener("click", () => {
      state.tradeOutPids.clear();
      state.tradeInPids.clear();
      state.tradeOutDpids.clear();
      state.tradeInDpids.clear();
      render();
    });

    // Pull BBGM's live trade screen / AI counter-offer (players + picks) into Trade Lab!
    shadow.getElementById("btn-sync-trade")?.addEventListener("click", () => {
      const lid = state.snapshot?.leagueId;
      if (lid == null || !window.location.hostname.includes("basketball-gm.com")) {
        setToast("Open a live league on play.basketball-gm.com to sync BBGM's trade screen.");
        return;
      }
      void readActiveTradeFromBBGM(lid)
        .then(active => {
          if (!active || !applyActiveTrade(active)) {
            setToast("No players or picks currently selected on BBGM's Trade screen.");
          } else {
            setToast("Synced live BBGM trade / counter-offer into Trade Lab.");
          }
        })
        .catch(err => {
          setToast(`Sync failed: ${err instanceof Error ? err.message : String(err)}`);
        });
    });

    // 1-click outcome training for the live P(Accept) model!
    shadow.querySelectorAll<HTMLButtonElement>("[data-log-outcome]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (!state.snapshot) return;
        const outcome = btn.dataset.logOutcome as "accepted" | "rejected" | "countered";
        const myPlayers = state.scored.filter(p => p.tid === state.selectedTid);
        const partnerPlayers = state.scored.filter(p => p.tid === state.tradePartnerTid);
        const myPicks = state.scoredPicks.filter(pk => pk.tid === state.selectedTid);
        const partnerPicks = state.scoredPicks.filter(pk => pk.tid === state.tradePartnerTid);
        const outgoing = myPlayers.filter(p => state.tradeOutPids.has(p.pid));
        const incoming = partnerPlayers.filter(p => state.tradeInPids.has(p.pid));
        const outPks = myPicks.filter(pk => state.tradeOutDpids.has(pk.dpid));
        const inPks = partnerPicks.filter(pk => state.tradeInDpids.has(pk.dpid));
        const needs = getCurrentNeeds();
        const deadCap = state.snapshot.deadCapByTid ?? {};
        const partnerPayrollM = partnerPlayers.reduce((a, p) => a + p.salaryM, 0) + (deadCap[state.tradePartnerTid] ?? 0);
        const ev = evaluateTrade(outgoing, incoming, needs.payrollM, state.snapshot.salaryCapM, partnerPayrollM, state.snapshot.salaryMatchPct ?? 125);
        const feats = extractTradeFeatures(outgoing, incoming, outPks, inPks);
        const partnerAbbrev = state.snapshot.teams.find(t => t.tid === state.tradePartnerTid)?.abbrev ?? "OPP";

        const pickNetXWins =
          inPks.reduce((a, pk) => a + pk.modelXWins, 0) -
          outPks.reduce((a, pk) => a + pk.modelXWins, 0);
        const pickNetSurplus =
          inPks.reduce((a, pk) => a + pk.modelSurplusM, 0) -
          outPks.reduce((a, pk) => a + pk.modelSurplusM, 0);

        appendTrainingExample({
          timestamp: new Date().toISOString(),
          season: state.snapshot.season,
          partnerAbbrev,
          outgoingNames: [...outgoing.map(p => p.name), ...outPks.map(pk => pk.label)],
          incomingNames: [...incoming.map(p => p.name), ...inPks.map(pk => pk.label)],
          outcome,
          accepted: outcome === "accepted" ? 1 : 0,
          features: feats,
          netXWins: ev.netXWins + pickNetXWins,
          netSurplusM: ev.netSurplusM + pickNetSurplus,
          salaryLegal: ev.salaryLegal
        });
        setToast(`Logged "${outcome}" — live P(Accept) model recalibrated!`);
      });
    });

    shadow.getElementById("btn-export-log")?.addEventListener("click", () => {
      const data = JSON.stringify(loadTrainingData(), null, 2);
      const blob = new Blob([data], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `bbgm-trade-training-league-${state.snapshot?.leagueId ?? "local"}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setToast("Exported trade training data JSON.");
    });

    // Stage multi-player + picks proposal into BBGM's unsent trade scratchpad and open /l/<lid>/trade!
    shadow.getElementById("btn-stage-trade")?.addEventListener("click", () => {
      const lid = state.snapshot?.leagueId;
      if (lid == null || !window.location.hostname.includes("basketball-gm.com")) {
        setToast("Open a live league on play.basketball-gm.com to stage trades in-game.");
        return;
      }
      const outPids = Array.from(state.tradeOutPids);
      const inPids = Array.from(state.tradeInPids);
      const outDpids = Array.from(state.tradeOutDpids);
      const inDpids = Array.from(state.tradeInDpids);
      void stageTradeInBBGM(lid, state.selectedTid, state.tradePartnerTid, outPids, inPids, outDpids, inDpids)
        .then(() => {
          setToast("Staged players + picks in BBGM Trade — opening Trade screen…");
          navigateToBBGMRoute(lid, "trade");
        })
        .catch(err => {
          setToast(`Could not stage trade: ${err instanceof Error ? err.message : String(err)}`);
        });
    });

    // Click an Optimizer multi-player + picks package -> load all players & picks immediately!
    shadow.querySelectorAll<HTMLElement>("[data-apply-opt]").forEach(row => {
      row.addEventListener("click", () => {
        const idx = Number(row.dataset.applyOpt);
        const pkg = lastOptPackages[idx];
        if (!pkg) return;
        state.tradePartnerTid = pkg.partnerTid;
        state.tradeOutPids = new Set(pkg.outgoingPlayers.map(p => p.pid));
        state.tradeInPids = new Set(pkg.incomingPlayers.map(p => p.pid));
        state.tradeOutDpids = new Set(pkg.outgoingPicks.map(pk => pk.dpid));
        state.tradeInDpids = new Set(pkg.incomingPicks.map(pk => pk.dpid));
        render();
      });
    });

    // Switch between Players and Draft Picks in the Trade Lab picker
    shadow.querySelectorAll<HTMLButtonElement>("[data-picker-mode]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.tradePickerMode = btn.dataset.pickerMode as "players" | "picks";
        render();
      });
    });

    // Click a draft pick row -> toggle in/out
    shadow.querySelectorAll<HTMLElement>("[data-pick-side]").forEach(row => {
      row.addEventListener("click", () => {
        const dpid = Number(row.dataset.dpid);
        const side = row.dataset.pickSide;
        const set = side === "out" ? state.tradeOutDpids : state.tradeInDpids;
        if (set.has(dpid)) set.delete(dpid);
        else set.add(dpid);
        render();
      });
    });

    shadow.getElementById("btn-open-block")?.addEventListener("click", () => {
      navigateToBBGMRoute(state.snapshot?.leagueId, "trading_block");
    });

    shadow.getElementById("btn-open-draft")?.addEventListener("click", () => {
      navigateToBBGMRoute(state.snapshot?.leagueId, "draft");
    });

    shadow.querySelectorAll<HTMLButtonElement>("[data-neg-pid]").forEach(btn => {
      btn.addEventListener("click", () => {
        const pid = Number(btn.dataset.negPid);
        navigateToBBGMRoute(state.snapshot?.leagueId, `negotiation/${pid}`);
      });
    });

    // Click a Trade Finder suggestion -> auto-load partner team + player!
    shadow.querySelectorAll<HTMLElement>("[data-apply-partner]").forEach(row => {
      row.addEventListener("click", () => {
        state.tradePartnerTid = Number(row.dataset.applyPartner);
        state.tradeInPids.clear();
        state.tradeInPids.add(Number(row.dataset.applyPid));
        render();
      });
    });

    shadow.querySelectorAll<HTMLElement>(".pick-row").forEach(row => {
      row.addEventListener("click", () => {
        const pid = Number(row.dataset.pid);
        const side = row.dataset.tradeSide;
        const set = side === "out" ? state.tradeOutPids : state.tradeInPids;
        if (set.has(pid)) set.delete(pid);
        else set.add(pid);
        render();
      });
    });
  }

  render();
  if (options.startOpen) {
    void refresh();
  }
  return { refresh, setTab };
}
