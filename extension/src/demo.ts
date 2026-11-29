// extension/src/demo.ts
// Local preview harness mounting the exact GM Copilot UI against a real BBGM league snapshot.

import weightsJson from "./data/model_weights.json";
import { mountGMCopilotUI } from "./ui";
import type { LeagueSnapshot, ModelWeights } from "./types";

const weights = weightsJson as unknown as ModelWeights;

async function loadDemoSnapshot(): Promise<LeagueSnapshot> {
  const el = document.getElementById("demo-league-json");
  if (!el || !el.textContent) {
    throw new Error("Missing embedded demo league snapshot.");
  }
  return JSON.parse(el.textContent) as LeagueSnapshot;
}

mountGMCopilotUI(weights, loadDemoSnapshot, { startOpen: true });
