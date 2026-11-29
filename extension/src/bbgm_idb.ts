// extension/src/bbgm_idb.ts
// Read-only IndexedDB reader for live leagues on https://play.basketball-gm.com/

import type { BBGMPlayer, BBGMTeam, LeagueSnapshot } from "./types";

function openDbReadOnly(name: string): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(name);
    req.onerror = () => reject(req.error ?? new Error(`Failed to open IndexedDB "${name}"`));
    req.onsuccess = () => resolve(req.result);
  });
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
    const [players, teams, gameAttrsRaw] = await Promise.all([
      readAllFromStore<BBGMPlayer>(db, "players"),
      readAllFromStore<BBGMTeam>(db, "teams"),
      readAllFromStore<{ key: string; value: unknown }>(db, "gameAttributes")
    ]);

    const attrMap = new Map<string, unknown>();
    for (const row of gameAttrsRaw) {
      if (row && typeof row.key === "string") {
        attrMap.set(row.key, row.value);
      }
    }

    const season = typeof attrMap.get("season") === "number"
      ? (attrMap.get("season") as number)
      : new Date().getFullYear();

    const userTid = typeof attrMap.get("userTid") === "number"
      ? (attrMap.get("userTid") as number)
      : (teams[0]?.tid ?? 0);

    const salaryCapRaw = typeof attrMap.get("salaryCap") === "number"
      ? (attrMap.get("salaryCap") as number)
      : 136000;

    // Keep active roster players (tid >= 0), free agents (tid == -1), and draft prospects (tid == -2).
    const relevantPlayers = players.filter(p => p.tid >= -2);

    return {
      leagueId: lid,
      leagueName,
      season,
      userTid,
      salaryCapM: Math.round((salaryCapRaw / 1000) * 10) / 10,
      teams,
      players: relevantPlayers
    };
  } finally {
    db.close();
  }
}
