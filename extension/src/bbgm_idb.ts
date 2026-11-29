// extension/src/bbgm_idb.ts
// Read-only IndexedDB reader for live leagues on https://play.basketball-gm.com/

import type { ActiveTradeState, BBGMDraftPick, BBGMPlayer, BBGMTeam, LeagueSnapshot } from "./types";

function openDbReadOnly(name: string): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(name);
    req.onerror = () => reject(req.error ?? new Error(`Failed to open IndexedDB "${name}"`));
    req.onsuccess = () => resolve(req.result);
  });
}

export interface BBGMTradeScratchpad {
  rid: 0;
  teams: [
    { tid: number; pids: number[]; pidsExcluded: number[]; dpids: number[]; dpidsExcluded: number[] },
    { tid: number; pids: number[]; pidsExcluded: number[]; dpids: number[]; dpidsExcluded: number[] }
  ];
}

export function buildTradeScratchpad(
  userTid: number,
  partnerTid: number,
  outgoingPids: number[],
  incomingPids: number[],
  outgoingDpids: number[] = [],
  incomingDpids: number[] = []
): BBGMTradeScratchpad {
  return {
    rid: 0,
    teams: [
      { tid: userTid, pids: [...outgoingPids], pidsExcluded: [], dpids: [...outgoingDpids], dpidsExcluded: [] },
      { tid: partnerTid, pids: [...incomingPids], pidsExcluded: [], dpids: [...incomingDpids], dpidsExcluded: [] }
    ]
  };
}

/**
 * Write an unsent trade proposal (players + draft picks) into BBGM's `trade` scratchpad store (`rid: 0`)
 * so opening `/l/<lid>/trade` pre-populates the exact teams, players, and picks for you to propose.
 * Does NOT execute the trade or modify rosters.
 */
export async function stageTradeInBBGM(
  leagueId: number,
  userTid: number,
  partnerTid: number,
  outgoingPids: number[],
  incomingPids: number[],
  outgoingDpids: number[] = [],
  incomingDpids: number[] = []
): Promise<void> {
  const db = await openDbReadOnly(`league${leagueId}`);
  try {
    if (!db.objectStoreNames.contains("trade")) {
      throw new Error("BBGM trade store not found in this league database.");
    }
    const payload = buildTradeScratchpad(
      userTid, partnerTid, outgoingPids, incomingPids, outgoingDpids, incomingDpids
    );
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("trade", "readwrite");
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("Failed to stage trade proposal."));
      tx.objectStore("trade").put(payload);
    });
  } finally {
    db.close();
  }
}

export function navigateToBBGMRoute(leagueId: number | undefined, subPath: string): void {
  if (leagueId == null) return;
  const target = `/l/${leagueId}/${subPath.replace(/^\/+/, "")}`;
  window.location.assign(target);
}

/**
 * Read the current unsent trade proposal / AI counter-offer from BBGM's `trade` store (`rid: 0`).
 */
export async function readActiveTradeFromBBGM(leagueId: number): Promise<ActiveTradeState | null> {
  const db = await openDbReadOnly(`league${leagueId}`);
  try {
    const rows = await readAllFromStore<{ rid?: number; teams?: Array<{ tid: number; pids?: number[]; dpids?: number[] }> }>(db, "trade");
    const rec = rows.find(r => r.rid === 0) ?? rows[0];
    if (!rec || !Array.isArray(rec.teams) || rec.teams.length < 2) return null;
    return {
      teams: rec.teams.map(t => ({
        tid: t.tid,
        pids: Array.isArray(t.pids) ? t.pids : [],
        dpids: Array.isArray(t.dpids) ? t.dpids : []
      }))
    };
  } finally {
    db.close();
  }
}

function readAllFromStore<T>(db: IDBDatabase, storeName: string): Promise<T[]> {
  return new Promise((resolve, reject) => {
    if (!db.objectStoreNames.contains(storeName)) {
      resolve([]);
      return;
    }
    const tx = db.transaction(storeName, "readonly");
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onerror = () => reject(req.error ?? new Error(`Failed reading store "${storeName}"`));
    req.onsuccess = () => resolve((req.result ?? []) as T[]);
  });
}

/**
 * Resolve a BBGM gameAttribute value which may be stored either as:
 * - a direct scalar (e.g. 2024 or 136000)
 * - a timeline array of `{ start?: number | null; value: T }` objects (e.g. userTid, salaryCap)
 * - a plain array of numbers (e.g. userTids: [7])
 */
export function resolveSeasonAttr(raw: unknown, season: number): number | null {
  if (typeof raw === "number" && Number.isFinite(raw)) {
    return raw;
  }
  if (Array.isArray(raw) && raw.length > 0) {
    // Plain number array (e.g. userTids: [7])
    if (typeof raw[0] === "number" && Number.isFinite(raw[0])) {
      return raw[0];
    }
    // Timeline array of { start, value } objects: pick the latest entry with start == null || start <= season.
    let best: number | null = null;
    let bestStart = -Infinity;
    for (const item of raw) {
      if (item && typeof item === "object" && "value" in item) {
        const val = (item as { value: unknown }).value;
        const startRaw = (item as { start?: unknown }).start;
        if (typeof val !== "number" || !Number.isFinite(val)) continue;
        const startNum = typeof startRaw === "number" && Number.isFinite(startRaw) ? startRaw : -Infinity;
        if (startNum <= season && startNum >= bestStart) {
          bestStart = startNum;
          best = val;
        }
      }
    }
    if (best != null) return best;
    // Fallback to last entry's value if all starts were > season.
    const last = raw[raw.length - 1];
    if (last && typeof last === "object" && typeof (last as { value?: unknown }).value === "number") {
      return (last as { value: number }).value;
    }
  }
  return null;
}

/**
 * Extract active league ID from BBGM URL path (e.g. /l/12/roster -> 12).
 */
export function detectLeagueIdFromUrl(pathname: string = window.location.pathname): number | null {
  const m = pathname.match(/^\/l\/(\d+)/);
  return m && m[1] ? Number.parseInt(m[1], 10) : null;
}

/**
 * Read the currently active Basketball GM league from browser IndexedDB (strictly read-only).
 */
export async function readActiveBBGMLeague(): Promise<LeagueSnapshot> {
  let lid = detectLeagueIdFromUrl();
  let leagueName = lid != null ? `League #${lid}` : "BBGM League";

  // Fallback: inspect BBGM's `meta` database to find the most recently accessed league.
  try {
    const metaDb = await openDbReadOnly("meta");
    try {
      const leagues = await readAllFromStore<{ lid: number; name?: string }>(metaDb, "leagues");
      if (lid == null && leagues.length > 0) {
        const last = leagues[leagues.length - 1];
        if (last) {
          lid = last.lid;
          leagueName = last.name || `League #${lid}`;
        }
      } else if (lid != null) {
        const found = leagues.find(l => l.lid === lid);
        if (found?.name) leagueName = found.name;
      }
    } finally {
      metaDb.close();
    }
  } catch {
    // Ignore if meta DB is unavailable; proceed if URL provided lid.
  }

  if (lid == null) {
    throw new Error("No active Basketball GM league detected. Open a league (/l/<id>/) and click Refresh.");
  }

  const dbName = `league${lid}`;
  const db = await openDbReadOnly(dbName);
  try {
    const [players, teams, gameAttrsRaw, tradeRows, draftPicks, releasedPlayers] = await Promise.all([
      readAllFromStore<BBGMPlayer>(db, "players"),
      readAllFromStore<BBGMTeam>(db, "teams"),
      readAllFromStore<{ key: string; value: unknown }>(db, "gameAttributes"),
      readAllFromStore<{ rid?: number; teams?: Array<{ tid: number; pids?: number[]; dpids?: number[] }> }>(db, "trade"),
      readAllFromStore<BBGMDraftPick>(db, "draftPicks"),
      readAllFromStore<{ tid?: number; contract?: { amount?: number; exp?: number } }>(db, "releasedPlayers")
    ]);

    const tradeRec = tradeRows.find(r => r.rid === 0) ?? tradeRows[0];
    const activeTrade: ActiveTradeState | null =
      tradeRec && Array.isArray(tradeRec.teams) && tradeRec.teams.length >= 2
        ? {
            teams: tradeRec.teams.map(t => ({
              tid: t.tid,
              pids: Array.isArray(t.pids) ? t.pids : [],
              dpids: Array.isArray(t.dpids) ? t.dpids : []
            }))
          }
        : null;

    const attrMap = new Map<string, unknown>();
    for (const row of gameAttrsRaw) {
      if (row && typeof row.key === "string") {
        attrMap.set(row.key, row.value);
      }
    }

    const season = resolveSeasonAttr(attrMap.get("season"), 9999) ?? new Date().getFullYear();

    const userTid =
      resolveSeasonAttr(attrMap.get("userTid"), season) ??
      resolveSeasonAttr(attrMap.get("userTids"), season) ??
      (teams[0]?.tid ?? 0);

    const salaryCapRaw = resolveSeasonAttr(attrMap.get("salaryCap"), season) ?? 136000;
    const salaryMatchPct = resolveSeasonAttr(attrMap.get("softCapTradeSalaryMatch"), season) ?? 125;

    // Aggregate dead cap from released/waived players per team (in $M).
    const deadCapByTid: Record<number, number> = {};
    for (const rp of releasedPlayers) {
      if (typeof rp.tid === "number" && rp.tid >= 0 && rp.contract && typeof rp.contract.amount === "number") {
        if (rp.contract.exp == null || rp.contract.exp >= season) {
          deadCapByTid[rp.tid] = (deadCapByTid[rp.tid] ?? 0) + rp.contract.amount / 1000;
        }
      }
    }

    // Keep active roster players (tid >= 0), free agents (tid == -1), and draft prospects (tid == -2).
    const relevantPlayers = players.filter(p => p.tid >= -2);

    return {
      leagueId: lid,
      leagueName,
      season,
      userTid,
      salaryCapM: Math.round((salaryCapRaw / 1000) * 10) / 10,
      salaryMatchPct,
      deadCapByTid,
      teams,
      players: relevantPlayers,
      draftPicks: draftPicks.filter(dp => dp.season >= season),
      activeTrade
    };
  } finally {
    db.close();
  }
}
