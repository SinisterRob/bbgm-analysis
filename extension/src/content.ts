// extension/src/content.ts
// Manifest V3 content script injected on https://play.basketball-gm.com/*

import weightsJson from "./data/model_weights.json";
import { detectLeagueIdFromUrl, readActiveBBGMLeague } from "./bbgm_idb";
import { mountGMCopilotUI, type TabId } from "./ui";
import type { ModelWeights } from "./types";

const weights = weightsJson as unknown as ModelWeights;

function inferTabFromPath(pathname: string): TabId | null {
  if (/\/free_agents|\/negotiation/.test(pathname)) return "fa";
  if (/\/draft/.test(pathname)) return "draft";
  if (/\/trade|\/trading_block/.test(pathname)) return "trade";
  if (/\/roster/.test(pathname)) return "roster";
  return null;
}

if (!document.getElementById("bbgm-gm-copilot-root")) {
  const ui = mountGMCopilotUI(weights, readActiveBBGMLeague, { startOpen: false });

  // Sync active tab to current BBGM screen and refresh when switching leagues.
  let lastLid = detectLeagueIdFromUrl();
  let lastPath = window.location.pathname;
  const initialTab = inferTabFromPath(lastPath);
  if (initialTab) ui.setTab(initialTab);

  window.setInterval(() => {
    const currentPath = window.location.pathname;
    if (currentPath !== lastPath) {
      lastPath = currentPath;
      const inferred = inferTabFromPath(currentPath);
      if (inferred) ui.setTab(inferred);
    }
    const currentLid = detectLeagueIdFromUrl(currentPath);
    if (currentLid != null && currentLid !== lastLid) {
      lastLid = currentLid;
      void ui.refresh();
    }
  }, 1000);
}
