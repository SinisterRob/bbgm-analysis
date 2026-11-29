"use strict";
(() => {
  // src/data/model_weights.json
  var model_weights_default = {
    version: "1.0.0",
    generated_at: "2026-11-29T17:16:49Z",
    seasons: [
      2024
    ],
    rating_cols: ["hgt", "stre", "spd", "jmp", "endu", "ins", "dnk", "ft", "fg", "tp", "diq", "oiq", "drb", "pss", "reb"],
    global_means: {
      hgt: 49.061,
      stre: 45.006,
      spd: 55.659,
      jmp: 56.075,
      endu: 49.411,
      ins: 47.466,
      dnk: 58.047,
      ft: 52.145,
      fg: 65.791,
      tp: 51.385,
      diq: 46.274,
      oiq: 61.704,
      drb: 46.134,
      pss: 45.106,
      reb: 62.746
    },
    global_sds: {
      hgt: 11.727,
      stre: 15.387,
      spd: 11.218,
      jmp: 13.148,
      endu: 22.966,
      ins: 16.747,
      dnk: 22.311,
      ft: 12.622,
      fg: 18.184,
      tp: 18.934,
      diq: 9.801,
      oiq: 9.781,
      drb: 10.884,
      pss: 8.415,
      reb: 12.713
    },
    ovr_baseline: {
      intercept: -29.1595,
      slope: 0.5048
    },
    group_weights: {
      ALL: {
        bpm: {
          intercept: -1.0306,
          beta: {
            hgt: 1.051,
            stre: -0.0574,
            spd: 0.5531,
            jmp: 0.4358,
            endu: 0.3453,
            ins: -0.1312,
            dnk: 0.5566,
            ft: 0.3927,
            fg: 0.25,
            tp: 0.4409,
            diq: 0.7865,
            oiq: 1.357,
            drb: 1.0495,
            pss: 0.6807,
            reb: 0.6348
          }
        },
        obpm: {
          intercept: -0.8182,
          beta: {
            hgt: 0.6156,
            stre: -0.0765,
            spd: 0.2794,
            jmp: 0.1036,
            endu: 0.2369,
            ins: 0.2521,
            dnk: 0.6195,
            ft: 0.3145,
            fg: 0.2913,
            tp: 0.671,
            diq: 0.1802,
            oiq: 0.9992,
            drb: 0.7373,
            pss: 0.4143,
            reb: 0.4943
          }
        },
        dbpm: {
          intercept: -0.2102,
          beta: {
            hgt: 0.434,
            stre: 0.0237,
            spd: 0.2814,
            jmp: 0.3391,
            endu: 0.1132,
            ins: -0.3891,
            dnk: -0.0803,
            ft: 0.0975,
            fg: -0.0387,
            tp: -0.2622,
            diq: 0.61,
            oiq: 0.3484,
            drb: 0.3068,
            pss: 0.2677,
            reb: 0.1348
          }
        },
        cv_r2_bpm: 0.7632
      },
      PG: {
        bpm: {
          intercept: -0.0295,
          beta: {
            hgt: 0.8426,
            stre: 0.4164,
            spd: 0.4056,
            jmp: -0.5734,
            endu: -0.0492,
            ins: 0.8351,
            dnk: 0.4981,
            ft: 0.1597,
            fg: 0.4822,
            tp: 1.01,
            diq: 0.6299,
            oiq: 0.9572,
            drb: 0.6705,
            pss: 0.7821,
            reb: 0.4835
          }
        },
        obpm: {
          intercept: -0.2691,
          beta: {
            hgt: 0.6477,
            stre: 0.3383,
            spd: 0.2483,
            jmp: -0.5026,
            endu: 0.089,
            ins: 0.7581,
            dnk: 0.6243,
            ft: 0.2119,
            fg: 0.4021,
            tp: 1.2351,
            diq: 0.2261,
            oiq: 0.8112,
            drb: 0.5816,
            pss: 0.5932,
            reb: 0.2721
          }
        },
        dbpm: {
          intercept: 0.3894,
          beta: {
            hgt: 0.3242,
            stre: 0.1345,
            spd: 0.1356,
            jmp: -0.1353,
            endu: -0.1622,
            ins: 0.0581,
            dnk: -0.0393,
            ft: -0.13,
            fg: 0.1068,
            tp: -0.0423,
            diq: 0.4402,
            oiq: 0.2234,
            drb: 0.1342,
            pss: 0.194,
            reb: 0.2418
          }
        },
        cv_r2_bpm: 0.3788
      },
      SG: {
        bpm: {
          intercept: -1.5162,
          beta: {
            hgt: 1.2498,
            stre: -0.3778,
            spd: 1.1196,
            jmp: 0.2822,
            endu: 0.4993,
            ins: -0.7058,
            dnk: 0.837,
            ft: 0.4865,
            fg: 0.777,
            tp: 0.5258,
            diq: 0.7518,
            oiq: 1.8153,
            drb: 1.2273,
            pss: 0.7424,
            reb: 0.697
          }
        },
        obpm: {
          intercept: -1.4651,
          beta: {
            hgt: 0.6677,
            stre: -0.4251,
            spd: 0.6773,
            jmp: 0.1194,
            endu: 0.43,
            ins: -0.0891,
            dnk: 0.7996,
            ft: 0.3437,
            fg: 0.6454,
            tp: 0.7687,
            diq: 0.1985,
            oiq: 1.2413,
            drb: 0.8672,
            pss: 0.4503,
            reb: 0.4039
          }
        },
        dbpm: {
          intercept: -0.0675,
          beta: {
            hgt: 0.4726,
            stre: 0.0631,
            spd: 0.37,
            jmp: 0.1751,
            endu: 0.044,
            ins: -0.5091,
            dnk: 0.0332,
            ft: 0.1491,
            fg: 0.1499,
            tp: -0.256,
            diq: 0.5463,
            oiq: 0.4799,
            drb: 0.3348,
            pss: 0.2731,
            reb: 0.2854
          }
        },
        cv_r2_bpm: 0.8725
      },
      SF: {
        bpm: {
          intercept: -1.3578,
          beta: {
            hgt: 1.0881,
            stre: 0.2401,
            spd: 0.4561,
            jmp: 0.269,
            endu: 0.0121,
            ins: 0.025,
            dnk: 0.1412,
            ft: 0.2898,
            fg: 0.5692,
            tp: 0.2757,
            diq: 0.8599,
            oiq: 1.1034,
            drb: 1.0257,
            pss: 0.6879,
            reb: 0.3319
          }
        },
        obpm: {
          intercept: -0.9848,
          beta: {
            hgt: 0.6689,
            stre: 0.1426,
            spd: 0.2494,
            jmp: 0.0242,
            endu: -37e-4,
            ins: 0.2458,
            dnk: 0.2906,
            ft: 0.2754,
            fg: 0.5158,
            tp: 0.5435,
            diq: 0.1629,
            oiq: 0.8816,
            drb: 0.7583,
            pss: 0.4654,
            reb: 0.3204
          }
        },
        dbpm: {
          intercept: -0.3621,
          beta: {
            hgt: 0.3527,
            stre: 0.1032,
            spd: 0.1797,
            jmp: 0.2183,
            endu: -3e-4,
            ins: -0.1693,
            dnk: -0.1316,
            ft: 36e-4,
            fg: 0.0612,
            tp: -0.2471,
            diq: 0.6706,
            oiq: 0.1897,
            drb: 0.2557,
            pss: 0.2123,
            reb: 0.0208
          }
        },
        cv_r2_bpm: 0.7441
      },
      PF: {
        bpm: {
          intercept: -2.2768,
          beta: {
            hgt: 1.6294,
            stre: 0.4655,
            spd: 0.7661,
            jmp: 0.1945,
            endu: 0.1311,
            ins: 0.0219,
            dnk: 0.4598,
            ft: 0.1415,
            fg: 0.121,
            tp: 0.377,
            diq: 0.6589,
            oiq: 0.371,
            drb: 0.8567,
            pss: 0.0474,
            reb: 0.6033
          }
        },
        obpm: {
          intercept: -1.207,
          beta: {
            hgt: 0.6028,
            stre: 0.1766,
            spd: 0.3175,
            jmp: 0.0325,
            endu: 0.0482,
            ins: 0.372,
            dnk: 0.4353,
            ft: 0.3288,
            fg: 0.3308,
            tp: 0.3301,
            diq: 0.0829,
            oiq: 0.3546,
            drb: 0.5485,
            pss: 0.0968,
            reb: 0.3904
          }
        },
        dbpm: {
          intercept: -0.6405,
          beta: {
            hgt: 0.5339,
            stre: 0.0957,
            spd: 0.2206,
            jmp: 0.2244,
            endu: 0.0785,
            ins: -0.1887,
            dnk: 0.028,
            ft: -0.1182,
            fg: -0.1807,
            tp: -0.1356,
            diq: 0.5015,
            oiq: -0.0289,
            drb: 0.2192,
            pss: 0.0795,
            reb: 0.1558
          }
        },
        cv_r2_bpm: 0.7257
      },
      C: {
        bpm: {
          intercept: -0.0178,
          beta: {
            hgt: 63e-4,
            stre: 0.1452,
            spd: 0.331,
            jmp: 0.6773,
            endu: 0.9512,
            ins: 0.5951,
            dnk: 0.7201,
            ft: 0.3838,
            fg: 0.0532,
            tp: 0.5799,
            diq: 0.5508,
            oiq: 0.8271,
            drb: 0.5102,
            pss: 0.1937,
            reb: 0.6678
          }
        },
        obpm: {
          intercept: -0.5528,
          beta: {
            hgt: -0.278,
            stre: 0.0299,
            spd: -53e-4,
            jmp: 0.2733,
            endu: 0.8028,
            ins: 0.5019,
            dnk: 0.7164,
            ft: 0.3133,
            fg: 0.3169,
            tp: 0.6436,
            diq: 0.5412,
            oiq: 0.7024,
            drb: 0.5453,
            pss: -0.106,
            reb: 0.9571
          }
        },
        dbpm: {
          intercept: 0.4255,
          beta: {
            hgt: 0.0587,
            stre: 0.0666,
            spd: 0.1328,
            jmp: 0.3271,
            endu: 0.2399,
            ins: 0.0572,
            dnk: 0.1304,
            ft: -13e-4,
            fg: -0.1267,
            tp: 0.0734,
            diq: 0.1166,
            oiq: 0.1487,
            drb: 0.0836,
            pss: 0.0913,
            reb: 0.0118
          }
        },
        cv_r2_bpm: 0.6418
      },
      Guard: {
        bpm: {
          intercept: -0.6671,
          beta: {
            hgt: 1.7284,
            stre: 0.0259,
            spd: 0.8337,
            jmp: -0.0345,
            endu: 0.2699,
            ins: -0.2601,
            dnk: 0.7796,
            ft: 0.2591,
            fg: 0.7037,
            tp: 0.9592,
            diq: 0.7615,
            oiq: 1.6281,
            drb: 1.1858,
            pss: 1.0742,
            reb: 0.6382
          }
        },
        obpm: {
          intercept: -0.9366,
          beta: {
            hgt: 0.9459,
            stre: -0.0936,
            spd: 0.493,
            jmp: -0.1281,
            endu: 0.2624,
            ins: 0.2087,
            dnk: 0.7435,
            ft: 0.2185,
            fg: 0.5484,
            tp: 1.0855,
            diq: 0.2087,
            oiq: 1.1452,
            drb: 0.8751,
            pss: 0.704,
            reb: 0.3345
          }
        },
        dbpm: {
          intercept: 0.2741,
          beta: {
            hgt: 0.7867,
            stre: 0.1217,
            spd: 0.3471,
            jmp: 0.106,
            endu: 0.0156,
            ins: -0.4853,
            dnk: 0.018,
            ft: 0.0831,
            fg: 0.1581,
            tp: -0.1833,
            diq: 0.5571,
            oiq: 0.4686,
            drb: 0.3038,
            pss: 0.3706,
            reb: 0.313
          }
        },
        cv_r2_bpm: 0.8039
      },
      Wing: {
        bpm: {
          intercept: -1.4027,
          beta: {
            hgt: 1.3649,
            stre: 0.1976,
            spd: 0.5057,
            jmp: 0.3456,
            endu: 0.0386,
            ins: -0.1574,
            dnk: 0.1485,
            ft: 0.2662,
            fg: 0.5194,
            tp: 0.376,
            diq: 0.8831,
            oiq: 1.2536,
            drb: 1.1201,
            pss: 0.7613,
            reb: 0.3255
          }
        },
        obpm: {
          intercept: -1.0138,
          beta: {
            hgt: 0.834,
            stre: 0.1134,
            spd: 0.2536,
            jmp: 0.0603,
            endu: -41e-4,
            ins: 0.1528,
            dnk: 0.3222,
            ft: 0.2333,
            fg: 0.4855,
            tp: 0.6734,
            diq: 0.1573,
            oiq: 0.9723,
            drb: 0.8405,
            pss: 0.5206,
            reb: 0.328
          }
        },
        dbpm: {
          intercept: -0.373,
          beta: {
            hgt: 0.4192,
            stre: 0.0975,
            spd: 0.2067,
            jmp: 0.2448,
            endu: 0.0158,
            ins: -0.2208,
            dnk: -0.1494,
            ft: 0.0144,
            fg: 0.0534,
            tp: -0.2678,
            diq: 0.697,
            oiq: 0.2218,
            drb: 0.2674,
            pss: 0.2225,
            reb: 0.0115
          }
        },
        cv_r2_bpm: 0.75
      },
      Big: {
        bpm: {
          intercept: -1.5418,
          beta: {
            hgt: 0.7365,
            stre: 0.1725,
            spd: 0.3341,
            jmp: 0.4074,
            endu: 0.3575,
            ins: 0.3425,
            dnk: 0.6178,
            ft: 0.3397,
            fg: 0.1506,
            tp: 0.3093,
            diq: 0.6802,
            oiq: 0.5543,
            drb: 0.5383,
            pss: 0.2608,
            reb: 0.6539
          }
        },
        obpm: {
          intercept: -1.1995,
          beta: {
            hgt: 0.4432,
            stre: 0.111,
            spd: 0.2253,
            jmp: 0.0846,
            endu: 0.2437,
            ins: 0.4125,
            dnk: 0.6182,
            ft: 0.3479,
            fg: 0.2701,
            tp: 0.457,
            diq: 0.2526,
            oiq: 0.5633,
            drb: 0.4301,
            pss: 0.0865,
            reb: 0.5294
          }
        },
        dbpm: {
          intercept: -0.4104,
          beta: {
            hgt: 0.3512,
            stre: 0.0633,
            spd: 0.1306,
            jmp: 0.3142,
            endu: 0.1215,
            ins: -0.0902,
            dnk: 0.0413,
            ft: -0.0173,
            fg: -0.1234,
            tp: -0.0777,
            diq: 0.4503,
            oiq: 0.0276,
            drb: 0.118,
            pss: 0.1459,
            reb: 0.1686
          }
        },
        cv_r2_bpm: 0.7083
      }
    },
    skill_premiums: {
      B: {
        label: "Ball Handler (B)",
        bpm_lift: 3.079,
        obpm_lift: 2.658,
        dbpm_lift: 0.421,
        p_value: 278e-11
      },
      Ps: {
        label: "Passer (Ps)",
        bpm_lift: 2.905,
        obpm_lift: 2.307,
        dbpm_lift: 0.597,
        p_value: 749e-9
      },
      V: {
        label: "Volume Scorer (V)",
        bpm_lift: 1.701,
        obpm_lift: 2.252,
        dbpm_lift: -0.551,
        p_value: 307e-9
      },
      R: {
        label: "Rebounder (R)",
        bpm_lift: 1.101,
        obpm_lift: 0.494,
        dbpm_lift: 0.607,
        p_value: 35e-4
      },
      Dp: {
        label: "Perimeter Defender (Dp)",
        bpm_lift: 1.03,
        obpm_lift: 0.337,
        dbpm_lift: 0.692,
        p_value: 0.0394
      },
      Po: {
        label: "Post Scorer (Po)",
        bpm_lift: 0.901,
        obpm_lift: 1.182,
        dbpm_lift: -0.28,
        p_value: 0.0247
      },
      A: {
        label: "Athlete (A)",
        bpm_lift: 0.65,
        obpm_lift: 0.303,
        dbpm_lift: 0.347,
        p_value: 0.272
      },
      Di: {
        label: "Interior Defender (Di)",
        bpm_lift: 0.298,
        obpm_lift: -0.506,
        dbpm_lift: 0.805,
        p_value: 0.487
      },
      "3": {
        label: "3PT Specialist (3)",
        bpm_lift: -0.438,
        obpm_lift: 0.103,
        dbpm_lift: -0.541,
        p_value: 0.0921
      }
    },
    economics: {
      replacement_bpm: -2,
      starter_minutes_82g: 2400,
      dollars_per_win_m: 3.3,
      min_salary_m: 1.15,
      default_salary_cap_m: 136
    }
  };

  // src/bbgm_idb.ts
  function openDbReadOnly(name) {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(name);
      req.onerror = () => reject(req.error ?? new Error(`Failed to open IndexedDB "${name}"`));
      req.onsuccess = () => resolve(req.result);
    });
  }
  function buildTradeScratchpad(userTid, partnerTid, outgoingPids, incomingPids) {
    return {
      rid: 0,
      teams: [
        { tid: userTid, pids: [...outgoingPids], pidsExcluded: [], dpids: [], dpidsExcluded: [] },
        { tid: partnerTid, pids: [...incomingPids], pidsExcluded: [], dpids: [], dpidsExcluded: [] }
      ]
    };
  }
  async function stageTradeInBBGM(leagueId, userTid, partnerTid, outgoingPids, incomingPids) {
    const db = await openDbReadOnly(`league${leagueId}`);
    try {
      if (!db.objectStoreNames.contains("trade")) {
        throw new Error("BBGM trade store not found in this league database.");
      }
      const payload = buildTradeScratchpad(userTid, partnerTid, outgoingPids, incomingPids);
      await new Promise((resolve, reject) => {
        const tx = db.transaction("trade", "readwrite");
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error ?? new Error("Failed to stage trade proposal."));
        tx.objectStore("trade").put(payload);
      });
    } finally {
      db.close();
    }
  }
  function navigateToBBGMRoute(leagueId, subPath) {
    if (leagueId == null) return;
    const target = `/l/${leagueId}/${subPath.replace(/^\/+/, "")}`;
    window.location.assign(target);
  }
  async function readActiveTradeFromBBGM(leagueId) {
    const db = await openDbReadOnly(`league${leagueId}`);
    try {
      const rows = await readAllFromStore(db, "trade");
      const rec = rows.find((r) => r.rid === 0) ?? rows[0];
      if (!rec || !Array.isArray(rec.teams) || rec.teams.length < 2) return null;
      return {
        teams: rec.teams.map((t) => ({
          tid: t.tid,
          pids: Array.isArray(t.pids) ? t.pids : [],
          dpids: Array.isArray(t.dpids) ? t.dpids : []
        }))
      };
    } finally {
      db.close();
    }
  }
  function readAllFromStore(db, storeName) {
    return new Promise((resolve, reject) => {
      if (!db.objectStoreNames.contains(storeName)) {
        resolve([]);
        return;
      }
      const tx = db.transaction(storeName, "readonly");
      const store = tx.objectStore(storeName);
      const req = store.getAll();
      req.onerror = () => reject(req.error ?? new Error(`Failed reading store "${storeName}"`));
      req.onsuccess = () => resolve(req.result ?? []);
    });
  }
  function resolveSeasonAttr(raw, season) {
    if (typeof raw === "number" && Number.isFinite(raw)) {
      return raw;
    }
    if (Array.isArray(raw) && raw.length > 0) {
      if (typeof raw[0] === "number" && Number.isFinite(raw[0])) {
        return raw[0];
      }
      let best = null;
      let bestStart = -Infinity;
      for (const item of raw) {
        if (item && typeof item === "object" && "value" in item) {
          const val = item.value;
          const startRaw = item.start;
          if (typeof val !== "number" || !Number.isFinite(val)) continue;
          const startNum = typeof startRaw === "number" && Number.isFinite(startRaw) ? startRaw : -Infinity;
          if (startNum <= season && startNum >= bestStart) {
            bestStart = startNum;
            best = val;
          }
        }
      }
      if (best != null) return best;
      const last = raw[raw.length - 1];
      if (last && typeof last === "object" && typeof last.value === "number") {
        return last.value;
      }
    }
    return null;
  }
  function detectLeagueIdFromUrl(pathname = window.location.pathname) {
    const m = pathname.match(/^\/l\/(\d+)/);
    return m && m[1] ? Number.parseInt(m[1], 10) : null;
  }
  async function readActiveBBGMLeague() {
    let lid = detectLeagueIdFromUrl();
    let leagueName = lid != null ? `League #${lid}` : "BBGM League";
    try {
      const metaDb = await openDbReadOnly("meta");
      try {
        const leagues = await readAllFromStore(metaDb, "leagues");
        if (lid == null && leagues.length > 0) {
          const last = leagues[leagues.length - 1];
          if (last) {
            lid = last.lid;
            leagueName = last.name || `League #${lid}`;
          }
        } else if (lid != null) {
          const found = leagues.find((l) => l.lid === lid);
          if (found?.name) leagueName = found.name;
        }
      } finally {
        metaDb.close();
      }
    } catch {
    }
    if (lid == null) {
      throw new Error("No active Basketball GM league detected. Open a league (/l/<id>/) and click Refresh.");
    }
    const dbName = `league${lid}`;
    const db = await openDbReadOnly(dbName);
    try {
      const [players, teams, gameAttrsRaw, tradeRows] = await Promise.all([
        readAllFromStore(db, "players"),
        readAllFromStore(db, "teams"),
        readAllFromStore(db, "gameAttributes"),
        readAllFromStore(db, "trade")
      ]);
      const tradeRec = tradeRows.find((r) => r.rid === 0) ?? tradeRows[0];
      const activeTrade = tradeRec && Array.isArray(tradeRec.teams) && tradeRec.teams.length >= 2 ? {
        teams: tradeRec.teams.map((t) => ({
          tid: t.tid,
          pids: Array.isArray(t.pids) ? t.pids : [],
          dpids: Array.isArray(t.dpids) ? t.dpids : []
        }))
      } : null;
      const attrMap = /* @__PURE__ */ new Map();
      for (const row of gameAttrsRaw) {
        if (row && typeof row.key === "string") {
          attrMap.set(row.key, row.value);
        }
      }
      const season = resolveSeasonAttr(attrMap.get("season"), 9999) ?? (/* @__PURE__ */ new Date()).getFullYear();
      const userTid = resolveSeasonAttr(attrMap.get("userTid"), season) ?? resolveSeasonAttr(attrMap.get("userTids"), season) ?? (teams[0]?.tid ?? 0);
      const salaryCapRaw = resolveSeasonAttr(attrMap.get("salaryCap"), season) ?? 136e3;
      const relevantPlayers = players.filter((p) => p.tid >= -2);
      return {
        leagueId: lid,
        leagueName,
        season,
        userTid,
        salaryCapM: Math.round(salaryCapRaw / 1e3 * 10) / 10,
        teams,
        players: relevantPlayers,
        activeTrade
      };
    } finally {
      db.close();
    }
  }

  // src/scoring.ts
  var RATING_KEYS = [
    "hgt",
    "stre",
    "spd",
    "jmp",
    "endu",
    "ins",
    "dnk",
    "ft",
    "fg",
    "tp",
    "diq",
    "oiq",
    "drb",
    "pss",
    "reb"
  ];
  function mapPosGroup(pos) {
    switch (pos) {
      case "PG":
        return "PG";
      case "G":
      case "SG":
        return "SG";
      case "GF":
      case "SF":
      case "F":
        return "SF";
      case "PF":
      case "FC":
        return "PF";
      case "C":
        return "C";
      default:
        return "Other";
    }
  }
  function mapArchetype(pos) {
    switch (pos) {
      case "PG":
      case "G":
      case "SG":
        return "Guard";
      case "GF":
      case "SF":
      case "F":
        return "Wing";
      case "PF":
      case "FC":
      case "C":
        return "Big";
      default:
        return "Other";
    }
  }
  function clampRating(val) {
    return Math.max(0, Math.min(100, Math.round(val)));
  }
  function getLatestRating(player, season) {
    if (!player.ratings || player.ratings.length === 0) return null;
    const clean = player.ratings.filter((r) => r.injuryIndex == null);
    const pool = clean.length > 0 ? clean : player.ratings;
    const exact = pool.find((r) => r.season === season);
    if (exact) return exact;
    return pool[pool.length - 1] ?? null;
  }
  function dotRidge(rating, weights2, groupKey, target, respectFuzz) {
    const spec = weights2.group_weights[groupKey]?.[target] ?? weights2.group_weights["ALL"]?.[target];
    if (!spec) return 0;
    const fuzz = respectFuzz ? rating.fuzz ?? 0 : 0;
    let sum = spec.intercept;
    for (const key of RATING_KEYS) {
      const raw = rating[key] ?? weights2.global_means[key];
      const effective = respectFuzz ? clampRating(raw + fuzz) : raw;
      const z = (effective - weights2.global_means[key]) / weights2.global_sds[key];
      sum += z * (spec.beta[key] ?? 0);
    }
    return sum;
  }
  function scorePlayer(player, season, weights2, teamMap, respectFuzz = true) {
    const rating = getLatestRating(player, season);
    if (!rating) return null;
    const pos = rating.pos || player.pos || "F";
    const posGroup = mapPosGroup(pos);
    const archetype = mapArchetype(pos);
    const groupKey = posGroup !== "Other" && weights2.group_weights[posGroup] ? posGroup : "ALL";
    const fuzz = respectFuzz ? rating.fuzz ?? 0 : 0;
    const effOvr = respectFuzz ? clampRating(rating.ovr + fuzz) : rating.ovr;
    const effPot = respectFuzz ? clampRating(rating.pot + fuzz) : rating.pot;
    const posWeight = groupKey === "ALL" ? 0 : 0.65;
    const allWeight = 1 - posWeight;
    const xBpm = posWeight * dotRidge(rating, weights2, groupKey, "bpm", respectFuzz) + allWeight * dotRidge(rating, weights2, "ALL", "bpm", respectFuzz);
    const xObpm = posWeight * dotRidge(rating, weights2, groupKey, "obpm", respectFuzz) + allWeight * dotRidge(rating, weights2, "ALL", "obpm", respectFuzz);
    const xDbpm = posWeight * dotRidge(rating, weights2, groupKey, "dbpm", respectFuzz) + allWeight * dotRidge(rating, weights2, "ALL", "dbpm", respectFuzz);
    const ovrExpectedBpm = weights2.ovr_baseline.intercept + weights2.ovr_baseline.slope * effOvr;
    const edgeVsOvr = xBpm - ovrExpectedBpm;
    const skills = Array.isArray(rating.skills) ? rating.skills : [];
    let skillSynergyNote = 0;
    for (const sk of skills) {
      const prem = weights2.skill_premiums[sk];
      if (prem && prem.p_value < 0.05) {
        skillSynergyNote += prem.bpm_lift;
      }
    }
    const estMinutes = Math.max(800, Math.min(2800, 1450 + (xBpm + 1.5) * 180));
    const minutesShare = estMinutes / (82 * 48);
    const vorp = (xBpm - weights2.economics.replacement_bpm) * minutesShare * (82 / 82);
    const xWins = Math.max(0, vorp * 2.7);
    const rawAmt = player.contract?.amount ?? 0;
    const salaryM = rawAmt > 0 ? rawAmt / 1e3 : weights2.economics.min_salary_m;
    const fairSalaryM = Math.max(
      weights2.economics.min_salary_m,
      xWins * weights2.economics.dollars_per_win_m
    );
    const surplusValueM = fairSalaryM - salaryM;
    const xWinsPer10M = salaryM > 0 ? xWins / salaryM * 10 : 0;
    const age = player.born?.year ? season - player.born.year : null;
    const linearCoreAvg = ((respectFuzz ? clampRating(rating.hgt + fuzz) : rating.hgt) + (respectFuzz ? clampRating(rating.oiq + fuzz) : rating.oiq) + (respectFuzz ? clampRating(rating.diq + fuzz) : rating.diq) + (respectFuzz ? clampRating(rating.reb + fuzz) : rating.reb)) / 4;
    const potGap = Math.max(0, effPot - effOvr);
    const ageBonus = age != null ? Math.max(0, 22 - age) * 0.55 : 0;
    const draftScore = xBpm + potGap * 0.14 + ageBonus + (linearCoreAvg - 50) * 0.04;
    const team = teamMap.get(player.tid);
    const teamAbbrev = team?.abbrev ?? (player.tid === -1 ? "FA" : player.tid === -2 ? "DRFT" : "RET");
    return {
      pid: player.pid,
      tid: player.tid,
      teamAbbrev,
      name: `${player.firstName} ${player.lastName}`.trim(),
      pos,
      posGroup,
      archetype,
      age,
      ovr: effOvr,
      pot: effPot,
      skills,
      salaryM: round2(salaryM),
      contractExp: player.contract?.exp ?? null,
      xBpm: round2(xBpm),
      xObpm: round2(xObpm),
      xDbpm: round2(xDbpm),
      ovrExpectedBpm: round2(ovrExpectedBpm),
      edgeVsOvr: round2(edgeVsOvr),
      skillSynergyNote: round2(skillSynergyNote),
      xWins: round2(xWins),
      fairSalaryM: round2(fairSalaryM),
      surplusValueM: round2(surplusValueM),
      xWinsPer10M: round2(xWinsPer10M),
      draftScore: round2(draftScore),
      draftYear: player.draft?.year ?? null,
      linearCoreAvg: round1(linearCoreAvg)
    };
  }
  function evaluateTrade(outgoing, incoming, teamPayrollM = 136, salaryCapM = 136, partnerPayrollM = 136) {
    const sum = (arr, fn) => arr.reduce((acc, p) => acc + fn(p), 0);
    const outXBpm = round2(sum(outgoing, (p) => p.xBpm));
    const inXBpm = round2(sum(incoming, (p) => p.xBpm));
    const outXWins = round2(sum(outgoing, (p) => p.xWins));
    const inXWins = round2(sum(incoming, (p) => p.xWins));
    const outSalaryM = round2(sum(outgoing, (p) => p.salaryM));
    const inSalaryM = round2(sum(incoming, (p) => p.salaryM));
    const outSurplusM = round2(sum(outgoing, (p) => p.surplusValueM));
    const inSurplusM = round2(sum(incoming, (p) => p.surplusValueM));
    const netXBpm = round2(inXBpm - outXBpm);
    const netXWins = round2(inXWins - outXWins);
    const netSalaryM = round2(inSalaryM - outSalaryM);
    const netSurplusM = round2(inSurplusM - outSurplusM);
    const userPostPayroll = teamPayrollM - outSalaryM + inSalaryM;
    const userMaxIn = outSalaryM * 1.25 + 2.5;
    const userSalaryLegal = outgoing.length === 0 && incoming.length === 0 || userPostPayroll <= salaryCapM + 0.05 || inSalaryM <= userMaxIn + 0.05;
    const partnerPostPayroll = partnerPayrollM - inSalaryM + outSalaryM;
    const partnerMaxIn = inSalaryM * 1.25 + 2.5;
    const partnerSalaryLegal = outgoing.length === 0 && incoming.length === 0 || partnerPostPayroll <= salaryCapM + 0.05 || outSalaryM <= partnerMaxIn + 0.05;
    const minPartnerOut = Math.max(0, (outSalaryM - 2.5) / 1.25);
    const partnerFillerNeededM = partnerSalaryLegal ? 0 : round1(Math.max(0, minPartnerOut - inSalaryM));
    const salaryLegal = userSalaryLegal && partnerSalaryLegal;
    let salaryRuleNote = "Both teams cap-legal";
    if (outgoing.length === 0 && incoming.length === 0) {
      salaryRuleNote = "Select players or click Sync from BBGM to evaluate";
    } else if (!userSalaryLegal && !partnerSalaryLegal) {
      salaryRuleNote = "Illegal for both teams (exceeds 125% + $2.5M rule)";
    } else if (!userSalaryLegal) {
      const overBy = round1(inSalaryM - userMaxIn);
      salaryRuleNote = `Your team over cap: incoming exceeds match by $${overBy}M`;
    } else if (!partnerSalaryLegal) {
      const pct = inSalaryM > 0 ? Math.round(outSalaryM / inSalaryM * 100) : 999;
      salaryRuleNote = `Partner over cap (${pct}% > 125%): partner must add ~$${partnerFillerNeededM}M filler`;
    } else {
      salaryRuleNote = `Legal for both teams (cap $${salaryCapM.toFixed(0)}M)`;
    }
    const composite = netXWins * 2.5 + netSurplusM * 0.45;
    let verdict = "Fair Value";
    if (composite >= 6) verdict = "Strong Win";
    else if (composite >= 2) verdict = "Slight Win";
    else if (composite <= -6) verdict = "Heavy Overpay";
    else if (composite <= -2) verdict = "Slight Overpay";
    return {
      outgoing,
      incoming,
      outXBpm,
      inXBpm,
      netXBpm,
      outXWins,
      inXWins,
      netXWins,
      outSalaryM,
      inSalaryM,
      netSalaryM,
      outSurplusM,
      inSurplusM,
      netSurplusM,
      salaryLegal,
      userSalaryLegal,
      partnerSalaryLegal,
      partnerFillerNeededM,
      salaryRuleNote,
      verdict
    };
  }
  var CANONICAL_POS = ["PG", "SG", "SF", "PF", "C"];
  var KEY_SYNERGY_TAGS = [
    { skill: "B", label: "Ball Handler (B)", bpmLift: 3.08 },
    { skill: "Ps", label: "Passer (Ps)", bpmLift: 2.91 },
    { skill: "Dp", label: "Perim Def (Dp)", bpmLift: 1.03 },
    { skill: "R", label: "Rebounder (R)", bpmLift: 1.1 }
  ];
  function median(nums) {
    if (nums.length === 0) return 0;
    const s = nums.slice().sort((a, b) => a - b);
    const mid = Math.floor(s.length / 2);
    return s.length % 2 === 1 ? s[mid] ?? 0 : ((s[mid - 1] ?? 0) + (s[mid] ?? 0)) / 2;
  }
  function analyzeTeamNeeds(userTid, allScored, salaryCapM) {
    const activeRoster = allScored.filter((p) => p.tid >= 0);
    const teamRoster = activeRoster.filter((p) => p.tid === userTid).sort((a, b) => b.xBpm - a.xBpm);
    const payrollM = round1(teamRoster.reduce((acc, p) => acc + p.salaryM, 0));
    const capSpaceM = round1(salaryCapM - payrollM);
    const tids = Array.from(new Set(activeRoster.map((p) => p.tid)));
    const positionGaps = CANONICAL_POS.map((pos) => {
      const leagueBests = [];
      for (const tid of tids) {
        const best = activeRoster.filter((p) => p.tid === tid && p.posGroup === pos).sort((a, b) => b.xBpm - a.xBpm)[0];
        if (best) leagueBests.push(best.xBpm);
      }
      const lgMed = round2(median(leagueBests));
      const teamBest = teamRoster.filter((p) => p.posGroup === pos)[0]?.xBpm ?? -3.5;
      const delta = round2(teamBest - lgMed);
      return {
        posGroup: pos,
        teamBestXBpm: round2(teamBest),
        leagueStarterMedian: lgMed,
        delta,
        isNeed: delta <= -1
      };
    });
    const sortedGaps = positionGaps.slice().sort((a, b) => a.delta - b.delta);
    const weakPositions = sortedGaps.filter((g, idx) => g.isNeed || idx === 0).slice(0, 2).map((g) => g.posGroup);
    const top8 = teamRoster.slice(0, 8);
    const teamSkills = /* @__PURE__ */ new Set();
    for (const p of top8) {
      for (const sk of p.skills) teamSkills.add(sk);
    }
    const missingSynergy = KEY_SYNERGY_TAGS.filter((t) => !teamSkills.has(t.skill));
    return {
      payrollM,
      capSpaceM,
      positionGaps,
      weakPositions,
      missingSynergy
    };
  }
  function getRosterActionTag(p) {
    if (p.xBpm >= 3 && p.surplusValueM >= -5) return { label: "CORE", tone: "good" };
    if (p.surplusValueM >= 5) return { label: "BARGAIN", tone: "pos" };
    if (p.surplusValueM <= -10 && p.edgeVsOvr <= 0) return { label: "SHOP", tone: "neg" };
    if (p.edgeVsOvr >= 1.5 && p.xBpm >= -0.5) return { label: "GEM", tone: "pos" };
    if (p.surplusValueM <= -8) return { label: "OVERPAID", tone: "neg" };
    return { label: "ROTATION", tone: "neu" };
  }
  function findBestTradeTargets(outgoing, userTid, allScored, teams, teamPayrollM, salaryCapM, needs, maxResults = 6) {
    if (outgoing.length === 0) return [];
    const teamMap = new Map(teams.map((t) => [t.tid, t]));
    const maxOutOvr = Math.max(...outgoing.map((p) => p.ovr));
    const missingSkillSet = new Set(needs.missingSynergy.map((s) => s.skill));
    const weakPosSet = new Set(needs.weakPositions);
    const candidates = allScored.filter((p) => p.tid >= 0 && p.tid !== userTid);
    const payrollByTid = /* @__PURE__ */ new Map();
    for (const p of allScored) {
      if (p.tid >= 0) {
        payrollByTid.set(p.tid, (payrollByTid.get(p.tid) ?? 0) + p.salaryM);
      }
    }
    const suggestions = [];
    for (const target of candidates) {
      const maxOvrJump = outgoing.length > 1 ? 5 : 3;
      const ovrDiff = target.ovr - maxOutOvr;
      if (ovrDiff > maxOvrJump || ovrDiff < -8) continue;
      const partnerPayrollM = payrollByTid.get(target.tid) ?? salaryCapM;
      const evalRes = evaluateTrade(outgoing, [target], teamPayrollM, salaryCapM, partnerPayrollM);
      if (!evalRes.salaryLegal) continue;
      if (evalRes.netXWins <= 0.4 && evalRes.netSurplusM <= 3) continue;
      const fillsNeed = weakPosSet.has(target.posGroup);
      const addsSynergy = target.skills.filter((sk) => missingSkillSet.has(sk));
      const score = evalRes.netXWins * 3 + evalRes.netSurplusM * 0.35 + (fillsNeed ? 2.5 : 0) + addsSynergy.length * 2 - Math.max(0, ovrDiff) * 0.8;
      suggestions.push({
        partnerTid: target.tid,
        partnerAbbrev: teamMap.get(target.tid)?.abbrev ?? target.teamAbbrev,
        target,
        evalRes,
        ovrDiff,
        fillsNeed,
        addsSynergy,
        score: round2(score)
      });
    }
    return suggestions.sort((a, b) => b.score - a.score).slice(0, maxResults);
  }
  function rankDraftBoard(prospects, needs) {
    if (prospects.length === 0) return [];
    const weakPosSet = new Set(needs.weakPositions);
    const byConsensus = prospects.slice().sort((a, b) => b.pot * 0.65 + b.ovr * 0.35 - (a.pot * 0.65 + a.ovr * 0.35));
    const consensusMap = /* @__PURE__ */ new Map();
    byConsensus.forEach((p, idx) => consensusMap.set(p.pid, idx + 1));
    const byModel = prospects.slice().sort((a, b) => b.draftScore - a.draftScore);
    return byModel.map((p, idx) => {
      const modelRank = idx + 1;
      const consensusRank = consensusMap.get(p.pid) ?? modelRank;
      const stealDelta = consensusRank - modelRank;
      let tier = "Depth";
      if (modelRank <= 5) tier = "Tier 1";
      else if (modelRank <= 14) tier = "Tier 2";
      else if (stealDelta >= 8) tier = "Sleeper";
      return {
        player: p,
        modelRank,
        consensusRank,
        stealDelta,
        tier,
        fillsNeed: weakPosSet.has(p.posGroup)
      };
    });
  }
  function round1(v) {
    return Math.round(v * 10) / 10;
  }
  function round2(v) {
    return Math.round(v * 100) / 100;
  }

  // src/ui.ts
  var STYLES = `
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
  function fmtSigned(v, digits = 1) {
    const s = v.toFixed(digits);
    return v > 0 ? `+${s}` : s;
  }
  function escapeHtml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function mountGMCopilotUI(weights2, loadLeague, options = {}) {
    const host = document.createElement("div");
    host.id = "bbgm-gm-copilot-root";
    document.body.appendChild(host);
    const shadow = host.attachShadow({ mode: "open" });
    const state = {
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
      faOnlyNeed: false,
      faSort: "surplusValueM",
      draftPos: "ALL",
      draftYear: "ALL",
      draftSort: "modelRank",
      tradePartnerTid: 1,
      tradeOutPids: /* @__PURE__ */ new Set(),
      tradeInPids: /* @__PURE__ */ new Set(),
      toast: null,
      showGuide: false
    };
    function setToast(msg) {
      state.toast = msg;
      render();
      window.setTimeout(() => {
        if (state.toast === msg) {
          state.toast = null;
          render();
        }
      }, 3500);
    }
    function tradeLogKey() {
      return `bbgm_copilot_tradelog_${state.snapshot?.leagueId ?? "demo"}`;
    }
    function loadTradeLog() {
      try {
        const raw = window.localStorage.getItem(tradeLogKey());
        return raw ? JSON.parse(raw) : [];
      } catch {
        return [];
      }
    }
    function appendTradeLog(entry) {
      try {
        const list = loadTradeLog();
        list.unshift(entry);
        window.localStorage.setItem(tradeLogKey(), JSON.stringify(list.slice(0, 50)));
      } catch {
      }
    }
    function applyActiveTrade(activeTrade) {
      if (!activeTrade || activeTrade.teams.length < 2) return false;
      const t0 = activeTrade.teams.find((t) => t.tid === state.selectedTid) ?? activeTrade.teams[0];
      const t1 = activeTrade.teams.find((t) => t.tid !== t0?.tid) ?? activeTrade.teams[1];
      if (!t0 || !t1) return false;
      state.selectedTid = t0.tid;
      state.tradePartnerTid = t1.tid;
      state.tradeOutPids = new Set(t0.pids);
      state.tradeInPids = new Set(t1.pids);
      return t0.pids.length > 0 || t1.pids.length > 0;
    }
    function playerLinkHtml(p) {
      const lid = state.snapshot?.leagueId;
      if (lid == null) return `<strong>${escapeHtml(p.name)}</strong>`;
      return `<a class="player-link" href="/l/${lid}/player/${p.pid}">${escapeHtml(p.name)}</a>`;
    }
    function rescore() {
      if (!state.snapshot) {
        state.scored = [];
        return;
      }
      const teamMap = new Map(state.snapshot.teams.map((t) => [t.tid, t]));
      const scored = [];
      for (const p of state.snapshot.players) {
        const s = scorePlayer(p, state.snapshot.season, weights2, teamMap, state.respectFuzz);
        if (s) scored.push(s);
      }
      state.scored = scored;
    }
    function getCurrentNeeds() {
      const cap = state.snapshot?.salaryCapM ?? 136;
      return analyzeTeamNeeds(state.selectedTid, state.scored, cap);
    }
    async function refresh() {
      state.loading = true;
      state.error = null;
      render();
      try {
        const snap = await loadLeague();
        state.snapshot = snap;
        state.selectedTid = snap.userTid;
        const otherTeam = snap.teams.find((t) => t.tid !== snap.userTid);
        if (otherTeam) state.tradePartnerTid = otherTeam.tid;
        state.tradeOutPids.clear();
        state.tradeInPids.clear();
        rescore();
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
    function setTab(tab) {
      if (state.tab !== tab) {
        state.tab = tab;
        render();
      }
    }
    function renderNeedsStrip(needs) {
      const capBadge = needs.capSpaceM >= 0 ? `<span class="badge b-good">+$${needs.capSpaceM.toFixed(1)}M space</span>` : `<span class="badge b-pos">Over cap $${Math.abs(needs.capSpaceM).toFixed(1)}M</span>`;
      const weakHtml = needs.weakPositions.map((pos) => {
        const g = needs.positionGaps.find((x) => x.posGroup === pos);
        const deltaStr = g ? ` (${fmtSigned(g.delta, 1)})` : "";
        return `<span class="badge b-neg">${pos}${deltaStr}</span>`;
      }).join(" ");
      const synHtml = needs.missingSynergy.length > 0 ? needs.missingSynergy.slice(0, 3).map((s) => `<span class="badge b-pos">${s.skill} (+${s.bpmLift.toFixed(1)})</span>`).join(" ") : `<span class="badge b-good">All key tags covered</span>`;
      return `
      <div class="needs-strip" aria-label="Team needs and cap status">
        <span class="needs-item"><span class="needs-lbl">Cap:</span> ${capBadge}</span>
        <span class="needs-item"><span class="needs-lbl">Weak Pos:</span> ${weakHtml}</span>
        <span class="needs-item"><span class="needs-lbl">Missing Synergy:</span> ${synHtml}</span>
      </div>
    `;
    }
    function renderRosterTab(needs) {
      const snap = state.snapshot;
      const roster = state.scored.filter((p) => p.tid === state.selectedTid).sort((a, b) => b.xBpm - a.xBpm);
      const top10 = roster.slice(0, 10);
      const totalXWins = top10.reduce((a, p) => a + p.xWins, 0);
      const totalSurplus = roster.reduce((a, p) => a + p.surplusValueM, 0);
      const avgEdge = top10.length > 0 ? top10.reduce((a, p) => a + p.edgeVsOvr, 0) / top10.length : 0;
      const teamOpts = snap.teams.slice().sort((a, b) => a.abbrev.localeCompare(b.abbrev)).map((t) => `<option value="${t.tid}" ${t.tid === state.selectedTid ? "selected" : ""}>${escapeHtml(t.abbrev)} \u2014 ${escapeHtml(t.region)} ${escapeHtml(t.name)}</option>`).join("");
      const rows = roster.map((p) => {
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
            <th class="num tip-right" data-tip="Fair salary (xW \xD7 $3.3M/win) minus actual salary. Positive = bargain contract.">Surplus</th>
            <th class="tip-right" data-tip="GM recommendation: CORE, BARGAIN, GEM, SHOP (overpaid), or ROTATION.">Action</th>
            <th></th>
          </tr>
        </thead>
        <tbody>${rows || `<tr><td colspan="10">No players on this roster.</td></tr>`}</tbody>
      </table>
    `;
    }
    function renderFATab(needs) {
      const weakSet = new Set(needs.weakPositions);
      const missingSet = new Set(needs.missingSynergy.map((s) => s.skill));
      const fas = state.scored.filter((p) => p.tid === -1).filter((p) => state.faPos === "ALL" || p.posGroup === state.faPos).filter((p) => p.salaryM <= state.faMaxSal).filter((p) => {
        if (!state.faOnlyNeed) return true;
        return weakSet.has(p.posGroup) || p.skills.some((sk) => missingSet.has(sk));
      }).sort((a, b) => b[state.faSort] - a[state.faSort] || b.xBpm - a.xBpm).slice(0, 35);
      const rows = fas.map((p) => {
        const fillsPos = weakSet.has(p.posGroup);
        const addsSyn = p.skills.filter((sk) => missingSet.has(sk));
        const fitBadges = [
          fillsPos ? `<span class="badge b-good">NEED</span>` : "",
          ...addsSyn.map((sk) => `<span class="badge b-pos">+${sk}</span>`)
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
          <td>${fitBadges || "\u2014"}</td>
          <td><button type="button" class="btn-xs" data-neg-pid="${p.pid}" title="Open BBGM contract negotiation for ${escapeHtml(p.name)}">Sign</button></td>
        </tr>
      `;
      }).join("");
      return `
      ${renderNeedsStrip(needs)}
      <div class="controls">
        <label>Pos:
          <select id="sel-fa-pos">
            ${["ALL", "PG", "SG", "SF", "PF", "C"].map((pos) => `<option value="${pos}" ${state.faPos === pos ? "selected" : ""}>${pos}</option>`).join("")}
          </select>
        </label>
        <label>Max Ask:
          <select id="sel-fa-sal">
            <option value="999" ${state.faMaxSal === 999 ? "selected" : ""}>Any</option>
            <option value="2.5" ${state.faMaxSal === 2.5 ? "selected" : ""}>Vet Min (\u2264$2.5M)</option>
            <option value="6" ${state.faMaxSal === 6 ? "selected" : ""}>\u2264 $6M</option>
            <option value="15" ${state.faMaxSal === 15 ? "selected" : ""}>\u2264 $15M</option>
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
            <th class="num" data-tip="Walk-away fair value (xWins \xD7 $3.3M/win). Avoid bidding above this.">Max Bid</th>
            <th class="num tip-right" data-tip="Max Bid minus Ask. Positive = value signing.">Surplus</th>
            <th class="tip-right" data-tip="NEED = fills your weakest position; +B/+Ps/+Dp/+R = adds missing synergy tag.">Fit</th>
            <th></th>
          </tr>
        </thead>
        <tbody>${rows || `<tr><td colspan="9">No free agents match these filters.</td></tr>`}</tbody>
      </table>
    `;
    }
    function renderDraftTab(needs) {
      const allDraft = state.scored.filter((p) => p.tid === -2);
      const years = Array.from(new Set(allDraft.map((p) => p.draftYear).filter((y) => y != null))).sort((a, b) => a - b);
      const filtered = allDraft.filter((p) => state.draftPos === "ALL" || p.posGroup === state.draftPos).filter((p) => state.draftYear === "ALL" || String(p.draftYear) === state.draftYear);
      const ranked = rankDraftBoard(filtered, needs);
      const sorted = ranked.slice().sort((a, b) => {
        if (state.draftSort === "modelRank") return a.modelRank - b.modelRank;
        if (state.draftSort === "stealDelta") return b.stealDelta - a.stealDelta;
        if (state.draftSort === "xBpm") return b.player.xBpm - a.player.xBpm;
        return b.player.linearCoreAvg - a.player.linearCoreAvg;
      }).slice(0, 40);
      const rows = sorted.map((r) => {
        const p = r.player;
        const stealHtml = r.stealDelta >= 6 ? `<span class="badge b-good">+${r.stealDelta} Steal</span>` : r.stealDelta <= -6 ? `<span class="badge b-neg">${r.stealDelta} Reach</span>` : `<span class="badge b-neu">${fmtSigned(r.stealDelta, 0)}</span>`;
        return `
        <tr>
          <td class="num">${r.modelRank}</td>
          <td>
            ${playerLinkHtml(p)}
            ${r.fillsNeed ? `<span class="badge b-good" style="margin-left:3px;">NEED</span>` : ""}
            ${p.skills.length ? `<span class="skills">${escapeHtml(p.skills.join(","))}</span>` : ""}
          </td>
          <td><span class="badge b-neu">${escapeHtml(p.pos)}</span></td>
          <td class="num">${p.age ?? "\u2014"}</td>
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
            ${years.map((y) => `<option value="${y}" ${state.draftYear === String(y) ? "selected" : ""}>${y}</option>`).join("")}
          </select>
        </label>
        <label>Pos:
          <select id="sel-draft-pos">
            ${["ALL", "PG", "SG", "SF", "PF", "C"].map((pos) => `<option value="${pos}" ${state.draftPos === pos ? "selected" : ""}>${pos}</option>`).join("")}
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
    function renderTradeTab(needs) {
      const snap = state.snapshot;
      const myPlayers = state.scored.filter((p) => p.tid === state.selectedTid).sort((a, b) => b.xWins - a.xWins);
      const partnerPlayers = state.scored.filter((p) => p.tid === state.tradePartnerTid).sort((a, b) => b.xWins - a.xWins);
      const outgoing = myPlayers.filter((p) => state.tradeOutPids.has(p.pid));
      const incoming = partnerPlayers.filter((p) => state.tradeInPids.has(p.pid));
      const partnerPayrollM = partnerPlayers.reduce((acc, p) => acc + p.salaryM, 0);
      const evalRes = evaluateTrade(outgoing, incoming, needs.payrollM, snap.salaryCapM, partnerPayrollM);
      const verdictCls = evalRes.verdict.includes("Win") ? "v-win" : evalRes.verdict.includes("Overpay") ? "v-loss" : "v-fair";
      const capPill = outgoing.length === 0 && incoming.length === 0 ? "" : `<span class="badge ${evalRes.salaryLegal ? "b-good" : "b-neg"}" title="${escapeHtml(evalRes.salaryRuleNote)}">${evalRes.salaryLegal ? "Cap Legal" : "Salary Mismatch"}</span>`;
      const suggestions = outgoing.length > 0 ? findBestTradeTargets(outgoing, state.selectedTid, state.scored, snap.teams, needs.payrollM, snap.salaryCapM, needs, 5) : [];
      const suggestHtml = outgoing.length === 0 ? `<div class="suggest-box"><h4>AI-Realistic Trade Finder</h4><div style="font-size:11.5px; color:#4c535f;">Select 1+ players under <strong>Send Out</strong> (or click <strong>Shop</strong> on Roster) to scan all 29 teams for salary-legal, \xB13 OVR upgrades.</div></div>` : `
        <div class="suggest-box">
          <h4>Top Realistic Targets Across All 29 Teams (Click to Load)</h4>
          ${suggestions.length === 0 ? `<div style="font-size:11.5px; color:#4c535f;">No salary-legal 1-for-1 upgrades found within \xB13 OVR. Try adding a salary filler or draft pick.</div>` : suggestions.map((s) => `
              <div class="suggest-row" data-apply-partner="${s.partnerTid}" data-apply-pid="${s.target.pid}">
                <span>
                  <strong>${escapeHtml(s.target.name)}</strong>
                  <span class="badge b-neu">${escapeHtml(s.partnerAbbrev)} \xB7 ${escapeHtml(s.target.pos)} \xB7 ${s.target.ovr} OVR</span>
                  ${s.fillsNeed ? `<span class="badge b-good">NEED</span>` : ""}
                  ${s.addsSynergy.map((sk) => `<span class="badge b-pos">+${sk}</span>`).join(" ")}
                </span>
                <span class="num good-num">${fmtSigned(s.evalRes.netXWins)}W \xB7 ${fmtSigned(s.evalRes.netSurplusM)}M</span>
              </div>
            `).join("")}
        </div>
      `;
      const partnerOpts = snap.teams.filter((t) => t.tid !== state.selectedTid).sort((a, b) => a.abbrev.localeCompare(b.abbrev)).map((t) => `<option value="${t.tid}" ${t.tid === state.tradePartnerTid ? "selected" : ""}>${escapeHtml(t.abbrev)} \u2014 ${escapeHtml(t.region)} ${escapeHtml(t.name)}</option>`).join("");
      const renderPickList = (list, side) => list.map((p) => {
        const isSel = side === "out" ? state.tradeOutPids.has(p.pid) : state.tradeInPids.has(p.pid);
        const cls = isSel ? side === "out" ? "selected-out" : "selected-in" : "";
        return `
          <div class="pick-row ${cls}" data-trade-side="${side}" data-pid="${p.pid}">
            <span><strong>${escapeHtml(p.name)}</strong> <span class="badge b-neu">${escapeHtml(p.pos)} ${p.ovr}</span></span>
            <span class="num">${p.xWins.toFixed(1)}W \xB7 $${p.salaryM.toFixed(1)}M</span>
          </div>
        `;
      }).join("");
      const canStage = outgoing.length > 0 || incoming.length > 0;
      const loggedDeals = loadTradeLog();
      const logHtml = loggedDeals.length === 0 ? "" : `
      <div class="suggest-box" style="border-left-color:#4c535f; margin-top:10px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
          <h4 style="margin:0; color:#4c535f;">Logged Deals &amp; Counter-Offers (${loggedDeals.length})</h4>
          <button type="button" class="btn-xs" id="btn-export-log">Export JSON</button>
        </div>
        ${loggedDeals.slice(0, 5).map((d) => `
          <div style="font-size:11px; padding:3px 0; border-bottom:1px solid #f0ece3; display:flex; justify-content:space-between; gap:6px;">
            <span><strong>${escapeHtml(d.partnerAbbrev)}</strong>: ${escapeHtml(d.outgoingNames.join(", ") || "\u2014")} &rarr; ${escapeHtml(d.incomingNames.join(", ") || "\u2014")}</span>
            <span class="num ${d.netXWins >= 0 ? "good-num" : "neg-num"}">${fmtSigned(d.netXWins)}W \xB7 ${fmtSigned(d.netSurplusM)}M</span>
          </div>
        `).join("")}
      </div>
    `;
      return `
      <div class="controls">
        <label>Partner: <select id="sel-trade-partner">${partnerOpts}</select></label>
        <button type="button" class="btn" id="btn-sync-trade" title="Pull BBGM's live trade screen &amp; AI counter-offer into Trade Lab">Sync from BBGM</button>
        <button type="button" class="btn-primary" id="btn-stage-trade" ${canStage ? "" : "disabled"} title="Pre-load this package into BBGM's Trade screen so you can propose it">Stage in BBGM &rarr;</button>
        <button type="button" class="btn" id="btn-log-trade" ${canStage ? "" : "disabled"} title="Save this proposal / counter-offer to your local deal log">Log Deal</button>
        <button type="button" class="btn" id="btn-trade-clear">Clear</button>
      </div>
      <div class="trade-banner">
        <div class="trade-verdict-row">
          <strong>Trade Evaluation (${outgoing.length} out &rarr; ${incoming.length} in)</strong>
          <span class="verdict-group">
            ${capPill}
            <span class="verdict-pill ${verdictCls}">${evalRes.verdict}</span>
          </span>
        </div>
        <div class="kpi-row" style="margin-bottom:4px;">
          <div class="kpi"><div class="kpi-lbl">Net \u0394 xWins</div><div class="kpi-val ${evalRes.netXWins >= 0 ? "good-num" : "neg-num"}">${fmtSigned(evalRes.netXWins)}</div></div>
          <div class="kpi"><div class="kpi-lbl">Net \u0394 xBPM</div><div class="kpi-val ${evalRes.netXBpm >= 0 ? "good-num" : "neg-num"}">${fmtSigned(evalRes.netXBpm)}</div></div>
          <div class="kpi"><div class="kpi-lbl">Net \u0394 Salary</div><div class="kpi-val">${fmtSigned(evalRes.netSalaryM)}M</div></div>
          <div class="kpi"><div class="kpi-lbl">Net Surplus</div><div class="kpi-val ${evalRes.netSurplusM >= 0 ? "good-num" : "neg-num"}">${fmtSigned(evalRes.netSurplusM)}M</div></div>
        </div>
        <div style="font-size:10.5px; color:#4c535f;">${escapeHtml(evalRes.salaryRuleNote)}</div>
      </div>
      ${suggestHtml}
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
      ${logHtml}
    `;
    }
    function render() {
      const snap = state.snapshot;
      const subText = snap ? `${snap.leagueName} \xB7 Season ${snap.season} \xB7 Cap $${snap.salaryCapM}M` : "No league loaded";
      let bodyHtml = "";
      if (state.loading) {
        bodyHtml = `<div class="status-box">Reading active league from IndexedDB\u2026</div>`;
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
                <div><strong>Surplus:</strong> Fair salary (xW \xD7 $3.3M) minus actual salary</div>
                <div><strong>Max Bid:</strong> Walk-away FA contract value based on xW</div>
                <div><strong>Core / Steal:</strong> Hgt+OIQ+DIQ+Reb avg \xB7 AI Mock vs Model rank</div>
              </div>
            </div>
          ` : ""}
          ${bodyHtml}
        </div>
      </aside>
    `;
      shadow.getElementById("btn-open")?.addEventListener("click", () => {
        state.open = true;
        if (!state.snapshot && !state.loading) void refresh();
        else render();
      });
      shadow.getElementById("btn-close")?.addEventListener("click", () => {
        state.open = false;
        render();
      });
      shadow.getElementById("btn-refresh")?.addEventListener("click", () => {
        void refresh();
      });
      shadow.getElementById("btn-guide")?.addEventListener("click", () => {
        state.showGuide = !state.showGuide;
        render();
      });
      shadow.getElementById("btn-fuzz")?.addEventListener("click", () => {
        state.respectFuzz = !state.respectFuzz;
        rescore();
        render();
      });
      shadow.querySelectorAll(".tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.tab = btn.dataset.tab;
          render();
        });
      });
      shadow.getElementById("sel-roster-team")?.addEventListener("change", (e) => {
        state.selectedTid = Number(e.target.value);
        state.tradeOutPids.clear();
        render();
      });
      shadow.querySelectorAll("[data-shop-pid]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const pid = Number(btn.dataset.shopPid);
          state.tradeOutPids.clear();
          state.tradeInPids.clear();
          state.tradeOutPids.add(pid);
          state.tab = "trade";
          render();
        });
      });
      shadow.getElementById("sel-fa-pos")?.addEventListener("change", (e) => {
        state.faPos = e.target.value;
        render();
      });
      shadow.getElementById("sel-fa-sal")?.addEventListener("change", (e) => {
        state.faMaxSal = Number(e.target.value);
        render();
      });
      shadow.getElementById("sel-fa-sort")?.addEventListener("change", (e) => {
        state.faSort = e.target.value;
        render();
      });
      shadow.getElementById("chk-fa-need")?.addEventListener("change", (e) => {
        state.faOnlyNeed = e.target.checked;
        render();
      });
      shadow.getElementById("sel-draft-pos")?.addEventListener("change", (e) => {
        state.draftPos = e.target.value;
        render();
      });
      shadow.getElementById("sel-draft-year")?.addEventListener("change", (e) => {
        state.draftYear = e.target.value;
        render();
      });
      shadow.getElementById("sel-draft-sort")?.addEventListener("change", (e) => {
        state.draftSort = e.target.value;
        render();
      });
      shadow.getElementById("sel-trade-partner")?.addEventListener("change", (e) => {
        state.tradePartnerTid = Number(e.target.value);
        state.tradeInPids.clear();
        render();
      });
      shadow.getElementById("btn-trade-clear")?.addEventListener("click", () => {
        state.tradeOutPids.clear();
        state.tradeInPids.clear();
        render();
      });
      shadow.getElementById("btn-sync-trade")?.addEventListener("click", () => {
        const lid = state.snapshot?.leagueId;
        if (lid == null || !window.location.hostname.includes("basketball-gm.com")) {
          setToast("Open a live league on play.basketball-gm.com to sync BBGM's trade screen.");
          return;
        }
        void readActiveTradeFromBBGM(lid).then((active) => {
          if (!active || !applyActiveTrade(active)) {
            setToast("No players currently selected on BBGM's Trade screen.");
          } else {
            setToast("Synced live BBGM trade / counter-offer into Trade Lab.");
          }
        }).catch((err) => {
          setToast(`Sync failed: ${err instanceof Error ? err.message : String(err)}`);
        });
      });
      shadow.getElementById("btn-log-trade")?.addEventListener("click", () => {
        if (!state.snapshot) return;
        const myPlayers = state.scored.filter((p) => p.tid === state.selectedTid);
        const partnerPlayers = state.scored.filter((p) => p.tid === state.tradePartnerTid);
        const outgoing = myPlayers.filter((p) => state.tradeOutPids.has(p.pid));
        const incoming = partnerPlayers.filter((p) => state.tradeInPids.has(p.pid));
        const needs = getCurrentNeeds();
        const partnerPayrollM = partnerPlayers.reduce((a, p) => a + p.salaryM, 0);
        const ev = evaluateTrade(outgoing, incoming, needs.payrollM, state.snapshot.salaryCapM, partnerPayrollM);
        const partnerAbbrev = state.snapshot.teams.find((t) => t.tid === state.tradePartnerTid)?.abbrev ?? "OPP";
        appendTradeLog({
          timestamp: (/* @__PURE__ */ new Date()).toISOString(),
          season: state.snapshot.season,
          partnerAbbrev,
          outgoingNames: outgoing.map((p) => p.name),
          incomingNames: incoming.map((p) => p.name),
          netXWins: ev.netXWins,
          netXBpm: ev.netXBpm,
          netSalaryM: ev.netSalaryM,
          netSurplusM: ev.netSurplusM,
          salaryLegal: ev.salaryLegal,
          verdict: ev.verdict
        });
        setToast("Saved deal to local trade log.");
      });
      shadow.getElementById("btn-export-log")?.addEventListener("click", () => {
        const data = JSON.stringify(loadTradeLog(), null, 2);
        const blob = new Blob([data], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `bbgm-trade-log-league-${state.snapshot?.leagueId ?? "local"}.json`;
        a.click();
        URL.revokeObjectURL(url);
        setToast("Exported trade log JSON.");
      });
      shadow.getElementById("btn-stage-trade")?.addEventListener("click", () => {
        const lid = state.snapshot?.leagueId;
        if (lid == null || !window.location.hostname.includes("basketball-gm.com")) {
          setToast("Open a live league on play.basketball-gm.com to stage trades in-game.");
          return;
        }
        const outPids = Array.from(state.tradeOutPids);
        const inPids = Array.from(state.tradeInPids);
        void stageTradeInBBGM(lid, state.selectedTid, state.tradePartnerTid, outPids, inPids).then(() => {
          setToast("Staged in BBGM Trade \u2014 opening Trade screen\u2026");
          navigateToBBGMRoute(lid, "trade");
        }).catch((err) => {
          setToast(`Could not stage trade: ${err instanceof Error ? err.message : String(err)}`);
        });
      });
      shadow.getElementById("btn-open-block")?.addEventListener("click", () => {
        navigateToBBGMRoute(state.snapshot?.leagueId, "trading_block");
      });
      shadow.getElementById("btn-open-draft")?.addEventListener("click", () => {
        navigateToBBGMRoute(state.snapshot?.leagueId, "draft");
      });
      shadow.querySelectorAll("[data-neg-pid]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const pid = Number(btn.dataset.negPid);
          navigateToBBGMRoute(state.snapshot?.leagueId, `negotiation/${pid}`);
        });
      });
      shadow.querySelectorAll("[data-apply-partner]").forEach((row) => {
        row.addEventListener("click", () => {
          state.tradePartnerTid = Number(row.dataset.applyPartner);
          state.tradeInPids.clear();
          state.tradeInPids.add(Number(row.dataset.applyPid));
          render();
        });
      });
      shadow.querySelectorAll(".pick-row").forEach((row) => {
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

  // src/content.ts
  var weights = model_weights_default;
  function inferTabFromPath(pathname) {
    if (/\/free_agents|\/negotiation/.test(pathname)) return "fa";
    if (/\/draft/.test(pathname)) return "draft";
    if (/\/trade|\/trading_block/.test(pathname)) return "trade";
    if (/\/roster/.test(pathname)) return "roster";
    return null;
  }
  if (!document.getElementById("bbgm-gm-copilot-root")) {
    const ui = mountGMCopilotUI(weights, readActiveBBGMLeague, { startOpen: false });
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
    }, 1e3);
  }
})();
