// extension/src/ui.ts
// Shadow-DOM 4-tab GM Copilot drawer (Roster, Free Agents, Draft Board, Trade Lab).

import { evaluateTrade, scorePlayer } from "./scoring";
import type { LeagueSnapshot, ModelWeights, ScoredPlayer } from "./types";

type TabId = "roster" | "fa" | "draft" | "trade";

interface UIState {
  open: boolean;
  tab: TabId;
  respectFuzz: boolean;
  loading: boolean;
  error: string | null;
  snapshot: LeagueSnapshot | null;
  scored: ScoredPlayer[];
  selectedTid: number;
  faPos: string;
  faMaxSal: number;
  faSort: "surplusValueM" | "xWinsPer10M" | "xBpm" | "edgeVsOvr";
  draftPos: string;
  draftYear: string;
  draftSort: "draftScore" | "xBpm" | "linearCoreAvg" | "edgeVsOvr";
  tradePartnerTid: number;
  tradeOutPids: Set<number>;
  tradeInPids: Set<number>;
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
  .fab .dot {
    width: 8px; height: 8px; border-radius: 50%; background: #c45a1a;
  }
  .fab:hover .dot { background: #ffffff; }

  .drawer {
    position: fixed;
    top: 0;
    right: 0;
    width: min(560px, 100vw);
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
  .title-block h2 {
    margin: 0;
    font-size: 14px;
    font-weight: 700;
    letter-spacing: -0.01em;
  }
  .title-block .sub {
    font-size: 11px;
    color: #4c535f;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  }
  .hdr-actions {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  button {
    font: inherit;
    cursor: pointer;
  }
  button:focus-visible, select:focus-visible {
    outline: 2px solid #c45a1a;
    outline-offset: 1px;
  }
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
  .btn-active {
    background: #181c22;
    color: #ffffff;
    border-color: #181c22;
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

  .body {
    flex: 1;
    overflow-y: auto;
    padding: 12px 14px;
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
    gap: 6px;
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
  td {
    padding: 5px 6px;
    border-bottom: 1px solid #f0ece3;
  }
  tbody tr:hover { background: #faf8f4; }

  .pos-badge {
    display: inline-block;
    background: #f0ece3;
    color: #181c22;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 10px;
    font-weight: 700;
    padding: 1px 4px;
    border-radius: 3px;
  }
  .skills {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 10px;
    color: #1c6b72;
    margin-left: 4px;
  }
  .pos-num { color: #c45a1a; font-weight: 700; }
  .good-num { color: #1c6b72; font-weight: 700; }
  .neg-num { color: #b23838; font-weight: 700; }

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
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
  }
  .verdict-pill {
    font-size: 11px;
    font-weight: 700;
    padding: 2px 8px;
    border-radius: 4px;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .v-win { background: #dff0f1; color: #1c6b72; }
  .v-fair { background: #f0ece3; color: #4c535f; }
  .v-loss { background: #f9e4e4; color: #b23838; }

  .trade-cols {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  .trade-col h4 {
    margin: 0 0 6px;
    font-size: 11px;
    text-transform: uppercase;
    color: #4c535f;
  }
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
    font-size: 11.5px;
  }
  .pick-row:hover { border-color: #181c22; }
  .pick-row.selected-out { background: #f9e4e4; border-color: #b23838; }
  .pick-row.selected-in { background: #dff0f1; border-color: #1c6b72; }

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
): { refresh: () => Promise<void> } {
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
    selectedTid: 0,
    faPos: "ALL",
    faMaxSal: 999,
    faSort: "surplusValueM",
    draftPos: "ALL",
    draftYear: "ALL",
    draftSort: "draftScore",
    tradePartnerTid: 1,
    tradeOutPids: new Set(),
    tradeInPids: new Set()
  };

  function rescore() {
    if (!state.snapshot) {
      state.scored = [];
      return;
    }
    const teamMap = new Map(state.snapshot.teams.map(t => [t.tid, t]));
    const scored: ScoredPlayer[] = [];
    for (const p of state.snapshot.players) {
      const s = scorePlayer(p, state.snapshot.season, weights, teamMap, state.respectFuzz);
      if (s) scored.push(s);
    }
    state.scored = scored;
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
    } catch (err) {
      state.error = err instanceof Error ? err.message : String(err);
    } finally {
      state.loading = false;
      render();
    }
  }

  function renderRosterTab(): string {
    const snap = state.snapshot!;
    const roster = state.scored
      .filter(p => p.tid === state.selectedTid)
      .sort((a, b) => b.xBpm - a.xBpm);

    const top10 = roster.slice(0, 10);
    const totalXWins = top10.reduce((a, p) => a + p.xWins, 0);
    const totalPayroll = roster.reduce((a, p) => a + p.salaryM, 0);
    const totalSurplus = roster.reduce((a, p) => a + p.surplusValueM, 0);
    const avgEdge = top10.length > 0 ? top10.reduce((a, p) => a + p.edgeVsOvr, 0) / top10.length : 0;

    const teamOpts = snap.teams
      .slice()
      .sort((a, b) => a.abbrev.localeCompare(b.abbrev))
      .map(t => `<option value="${t.tid}" ${t.tid === state.selectedTid ? "selected" : ""}>${escapeHtml(t.abbrev)} — ${escapeHtml(t.region)} ${escapeHtml(t.name)}</option>`)
      .join("");

    const rows = roster.map(p => `
      <tr>
        <td><strong>${escapeHtml(p.name)}</strong>${p.skills.length ? `<span class="skills">${escapeHtml(p.skills.join(","))}</span>` : ""}</td>
        <td><span class="pos-badge">${escapeHtml(p.pos)}</span></td>
        <td class="num">${p.age ?? "—"}</td>
        <td class="num">${p.ovr}</td>
        <td class="num ${p.xBpm >= 0 ? "good-num" : "neg-num"}">${fmtSigned(p.xBpm)}</td>
        <td class="num ${p.edgeVsOvr >= 0.5 ? "pos-num" : p.edgeVsOvr <= -0.5 ? "neg-num" : ""}">${fmtSigned(p.edgeVsOvr)}</td>
        <td class="num">${p.xWins.toFixed(1)}</td>
        <td class="num">$${p.salaryM.toFixed(1)}M</td>
        <td class="num ${p.surplusValueM >= 0 ? "good-num" : "neg-num"}">${fmtSigned(p.surplusValueM)}M</td>
      </tr>
    `).join("");

    return `
      <div class="controls">
        <label>Team: <select id="sel-roster-team">${teamOpts}</select></label>
      </div>
      <div class="kpi-row">
        <div class="kpi"><div class="kpi-lbl">Top-10 xWins</div><div class="kpi-val">${totalXWins.toFixed(1)}</div></div>
        <div class="kpi"><div class="kpi-lbl">Payroll / Cap</div><div class="kpi-val">$${totalPayroll.toFixed(1)}M</div></div>
        <div class="kpi"><div class="kpi-lbl">Roster Surplus</div><div class="kpi-val ${totalSurplus >= 0 ? "good-num" : "neg-num"}">${fmtSigned(totalSurplus)}M</div></div>
        <div class="kpi"><div class="kpi-lbl">Avg Edge vs OVR</div><div class="kpi-val ${avgEdge >= 0 ? "pos-num" : "neg-num"}">${fmtSigned(avgEdge, 2)}</div></div>
      </div>
      <table>
        <thead>
          <tr>
            <th>Player</th><th>Pos</th><th class="num">Age</th><th class="num">OVR</th>
            <th class="num">xBPM</th><th class="num">Edge</th><th class="num">xW</th>
            <th class="num">Sal</th><th class="num">Surplus</th>
          </tr>
        </thead>
        <tbody>${rows || `<tr><td colspan="9">No players on this roster.</td></tr>`}</tbody>
      </table>
    `;
  }

  function renderFATab(): string {
    const fas = state.scored
      .filter(p => p.tid === -1)
      .filter(p => state.faPos === "ALL" || p.posGroup === state.faPos)
      .filter(p => p.salaryM <= state.faMaxSal)
      .sort((a, b) => (b[state.faSort] - a[state.faSort]) || (b.xBpm - a.xBpm))
      .slice(0, 35);

    const rows = fas.map(p => `
      <tr>
        <td><strong>${escapeHtml(p.name)}</strong>${p.skills.length ? `<span class="skills">${escapeHtml(p.skills.join(","))}</span>` : ""}</td>
        <td><span class="pos-badge">${escapeHtml(p.pos)}</span></td>
        <td class="num">${p.age ?? "—"}</td>
        <td class="num">${p.ovr}</td>
        <td class="num ${p.xBpm >= 0 ? "good-num" : "neg-num"}">${fmtSigned(p.xBpm)}</td>
        <td class="num ${p.edgeVsOvr >= 0.5 ? "pos-num" : p.edgeVsOvr <= -0.5 ? "neg-num" : ""}">${fmtSigned(p.edgeVsOvr)}</td>
        <td class="num">$${p.salaryM.toFixed(1)}M</td>
        <td class="num">${p.xWinsPer10M.toFixed(1)}</td>
        <td class="num ${p.surplusValueM >= 0 ? "good-num" : "neg-num"}">${fmtSigned(p.surplusValueM)}M</td>
      </tr>
    `).join("");

    return `
      <div class="controls">
        <label>Pos:
          <select id="sel-fa-pos">
            ${["ALL", "PG", "SG", "SF", "PF", "C"].map(pos => `<option value="${pos}" ${state.faPos === pos ? "selected" : ""}>${pos}</option>`).join("")}
          </select>
        </label>
        <label>Max Ask:
          <select id="sel-fa-sal">
            <option value="999" ${state.faMaxSal === 999 ? "selected" : ""}>Any</option>
            <option value="5" ${state.faMaxSal === 5 ? "selected" : ""}>≤ $5M</option>
            <option value="12" ${state.faMaxSal === 12 ? "selected" : ""}>≤ $12M</option>
            <option value="25" ${state.faMaxSal === 25 ? "selected" : ""}>≤ $25M</option>
          </select>
        </label>
        <label>Sort:
          <select id="sel-fa-sort">
            <option value="surplusValueM" ${state.faSort === "surplusValueM" ? "selected" : ""}>Surplus ($M)</option>
            <option value="xWinsPer10M" ${state.faSort === "xWinsPer10M" ? "selected" : ""}>xWins / $10M</option>
            <option value="xBpm" ${state.faSort === "xBpm" ? "selected" : ""}>xBPM</option>
            <option value="edgeVsOvr" ${state.faSort === "edgeVsOvr" ? "selected" : ""}>Edge vs OVR</option>
          </select>
        </label>
      </div>
      <table>
        <thead>
          <tr>
            <th>Free Agent</th><th>Pos</th><th class="num">Age</th><th class="num">OVR</th>
            <th class="num">xBPM</th><th class="num">Edge</th><th class="num">Ask</th>
            <th class="num">xW/$10M</th><th class="num">Surplus</th>
          </tr>
        </thead>
        <tbody>${rows || `<tr><td colspan="9">No free agents match these filters.</td></tr>`}</tbody>
      </table>
    `;
  }

  function renderDraftTab(): string {
    const allDraft = state.scored.filter(p => p.tid === -2);
    const years = Array.from(new Set(allDraft.map(p => p.draftYear).filter((y): y is number => y != null))).sort((a, b) => a - b);

    const prospects = allDraft
      .filter(p => state.draftPos === "ALL" || p.posGroup === state.draftPos)
      .filter(p => state.draftYear === "ALL" || String(p.draftYear) === state.draftYear)
      .sort((a, b) => b[state.draftSort] - a[state.draftSort])
      .slice(0, 40);

    const rows = prospects.map((p, idx) => `
      <tr>
        <td class="num">${idx + 1}</td>
        <td><strong>${escapeHtml(p.name)}</strong>${p.skills.length ? `<span class="skills">${escapeHtml(p.skills.join(","))}</span>` : ""}</td>
        <td><span class="pos-badge">${escapeHtml(p.pos)}</span></td>
        <td class="num">${p.age ?? "—"}</td>
        <td class="num">${p.ovr}/${p.pot}</td>
        <td class="num ${p.xBpm >= 0 ? "good-num" : "neg-num"}">${fmtSigned(p.xBpm)}</td>
        <td class="num ${p.edgeVsOvr >= 0.5 ? "pos-num" : ""}">${fmtSigned(p.edgeVsOvr)}</td>
        <td class="num">${p.linearCoreAvg.toFixed(0)}</td>
        <td class="num pos-num">${fmtSigned(p.draftScore)}</td>
      </tr>
    `).join("");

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
        <label>Rank By:
          <select id="sel-draft-sort">
            <option value="draftScore" ${state.draftSort === "draftScore" ? "selected" : ""}>Draft Score</option>
            <option value="xBpm" ${state.draftSort === "xBpm" ? "selected" : ""}>Current xBPM</option>
            <option value="linearCoreAvg" ${state.draftSort === "linearCoreAvg" ? "selected" : ""}>Linear Core (Hgt/IQ/Reb)</option>
            <option value="edgeVsOvr" ${state.draftSort === "edgeVsOvr" ? "selected" : ""}>Edge vs OVR</option>
          </select>
        </label>
      </div>
      <table>
        <thead>
          <tr>
            <th class="num">#</th><th>Prospect</th><th>Pos</th><th class="num">Age</th>
            <th class="num">OVR/POT</th><th class="num">xBPM</th><th class="num">Edge</th>
            <th class="num">Core</th><th class="num">Score</th>
          </tr>
        </thead>
        <tbody>${rows || `<tr><td colspan="9">No draft prospects found in this league.</td></tr>`}</tbody>
      </table>
    `;
  }

  function renderTradeTab(): string {
    const snap = state.snapshot!;
    const myPlayers = state.scored
      .filter(p => p.tid === state.selectedTid)
      .sort((a, b) => b.xWins - a.xWins);
    const partnerPlayers = state.scored
      .filter(p => p.tid === state.tradePartnerTid)
      .sort((a, b) => b.xWins - a.xWins);

    const outgoing = myPlayers.filter(p => state.tradeOutPids.has(p.pid));
    const incoming = partnerPlayers.filter(p => state.tradeInPids.has(p.pid));
    const evalRes = evaluateTrade(outgoing, incoming);

    const verdictCls =
      evalRes.verdict.includes("Win") ? "v-win"
      : evalRes.verdict.includes("Overpay") ? "v-loss"
      : "v-fair";

    const partnerOpts = snap.teams
      .filter(t => t.tid !== state.selectedTid)
      .sort((a, b) => a.abbrev.localeCompare(b.abbrev))
      .map(t => `<option value="${t.tid}" ${t.tid === state.tradePartnerTid ? "selected" : ""}>${escapeHtml(t.abbrev)} — ${escapeHtml(t.region)} ${escapeHtml(t.name)}</option>`)
      .join("");

    const renderPickList = (list: ScoredPlayer[], side: "out" | "in") =>
      list.map(p => {
        const isSel = side === "out" ? state.tradeOutPids.has(p.pid) : state.tradeInPids.has(p.pid);
        const cls = isSel ? (side === "out" ? "selected-out" : "selected-in") : "";
        return `
          <div class="pick-row ${cls}" data-trade-side="${side}" data-pid="${p.pid}">
            <span><strong>${escapeHtml(p.name)}</strong> <span class="pos-badge">${escapeHtml(p.pos)}</span></span>
            <span class="num">${p.xWins.toFixed(1)}W · $${p.salaryM.toFixed(1)}M</span>
          </div>
        `;
      }).join("");

    return `
      <div class="controls">
        <label>Partner: <select id="sel-trade-partner">${partnerOpts}</select></label>
        <button type="button" class="btn" id="btn-trade-clear">Clear Package</button>
      </div>
      <div class="trade-banner">
        <div class="trade-verdict-row">
          <strong>Trade Evaluation (${outgoing.length} out &rarr; ${incoming.length} in)</strong>
          <span class="verdict-pill ${verdictCls}">${evalRes.verdict}</span>
        </div>
        <div class="kpi-row" style="margin-bottom:0;">
          <div class="kpi"><div class="kpi-lbl">Net Δ xWins</div><div class="kpi-val ${evalRes.netXWins >= 0 ? "good-num" : "neg-num"}">${fmtSigned(evalRes.netXWins)}</div></div>
          <div class="kpi"><div class="kpi-lbl">Net Δ xBPM</div><div class="kpi-val ${evalRes.netXBpm >= 0 ? "good-num" : "neg-num"}">${fmtSigned(evalRes.netXBpm)}</div></div>
          <div class="kpi"><div class="kpi-lbl">Net Δ Salary</div><div class="kpi-val">${fmtSigned(evalRes.netSalaryM)}M</div></div>
          <div class="kpi"><div class="kpi-lbl">Net Surplus</div><div class="kpi-val ${evalRes.netSurplusM >= 0 ? "good-num" : "neg-num"}">${fmtSigned(evalRes.netSurplusM)}M</div></div>
        </div>
      </div>
      <div class="trade-cols">
        <div class="trade-col">
          <h4>Send Out (Click to toggle)</h4>
          ${renderPickList(myPlayers, "out")}
        </div>
        <div class="trade-col">
          <h4>Receive (Click to toggle)</h4>
          ${renderPickList(partnerPlayers, "in")}
        </div>
      </div>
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
    } else if (state.tab === "roster") {
      bodyHtml = renderRosterTab();
    } else if (state.tab === "fa") {
      bodyHtml = renderFATab();
    } else if (state.tab === "draft") {
      bodyHtml = renderDraftTab();
    } else {
      bodyHtml = renderTradeTab();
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
        <div class="body">${bodyHtml}</div>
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
      render();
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
      render();
    });
    shadow.getElementById("btn-trade-clear")?.addEventListener("click", () => {
      state.tradeOutPids.clear();
      state.tradeInPids.clear();
      render();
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
  return { refresh };
}
