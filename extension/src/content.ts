// extension/src/content.ts
// Manifest V3 content script injected on https://play.basketball-gm.com/*

import weightsJson from "./data/model_weights.json";
import { detectLeagueIdFromUrl, readActiveBBGMLeague } from "./bbgm_idb";
import { mountGMCopilotUI } from "./ui";
import type { ModelWeights } from "./types";

const weights = weightsJson as unknown as ModelWeights;

if (!document.getElementById("bbgm-gm-copilot-root")) {
  const ui = mountGMCopilotUI(weights, readActiveBBGMLeague, { startOpen: false });

  // Automatically refresh if the user navigates to a different BBGM league (/l/<lid>/).
  let lastLid = detectLeagueIdFromUrl();
  window.setInterval(() => {
    const currentLid = detectLeagueIdFromUrl();
    if (currentLid != null && currentLid !== lastLid) {
      lastLid = currentLid;
      void ui.refresh();
    }
  }, 1500);
}
