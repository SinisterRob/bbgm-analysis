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
      const [players, teams, gameAttrsRaw] = await Promise.all([
        readAllFromStore(db, "players"),
        readAllFromStore(db, "teams"),
        readAllFromStore(db, "gameAttributes")
      ]);
      const attrMap = /* @__PURE__ */ new Map();
      for (const row of gameAttrsRaw) {
        if (row && typeof row.key === "string") {
          attrMap.set(row.key, row.value);
        }
      }
      const season = typeof attrMap.get("season") === "number" ? attrMap.get("season") : (/* @__PURE__ */ new Date()).getFullYear();
      const userTid = typeof attrMap.get("userTid") === "number" ? attrMap.get("userTid") : teams[0]?.tid ?? 0;
      const salaryCapRaw = typeof attrMap.get("salaryCap") === "number" ? attrMap.get("salaryCap") : 136e3;
      const relevantPlayers = players.filter((p) => p.tid >= -2);
      return {
        leagueId: lid,
        leagueName,
        season,
        userTid,
        salaryCapM: Math.round(salaryCapRaw / 1e3 * 10) / 10,
        teams,
        players: relevantPlayers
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
  function evaluateTrade(outgoing, incoming) {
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
      verdict
    };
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
      faSort: "surplusValueM",
      draftPos: "ALL",
      draftYear: "ALL",
      draftSort: "draftScore",
      tradePartnerTid: 1,
      tradeOutPids: /* @__PURE__ */ new Set(),
      tradeInPids: /* @__PURE__ */ new Set()
    };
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
      } catch (err) {
        state.error = err instanceof Error ? err.message : String(err);
      } finally {
        state.loading = false;
        render();
      }
    }
    function renderRosterTab() {
      const snap = state.snapshot;
      const roster = state.scored.filter((p) => p.tid === state.selectedTid).sort((a, b) => b.xBpm - a.xBpm);
      const top10 = roster.slice(0, 10);
      const totalXWins = top10.reduce((a, p) => a + p.xWins, 0);
      const totalPayroll = roster.reduce((a, p) => a + p.salaryM, 0);
      const totalSurplus = roster.reduce((a, p) => a + p.surplusValueM, 0);
      const avgEdge = top10.length > 0 ? top10.reduce((a, p) => a + p.edgeVsOvr, 0) / top10.length : 0;
      const teamOpts = snap.teams.slice().sort((a, b) => a.abbrev.localeCompare(b.abbrev)).map((t) => `<option value="${t.tid}" ${t.tid === state.selectedTid ? "selected" : ""}>${escapeHtml(t.abbrev)} \u2014 ${escapeHtml(t.region)} ${escapeHtml(t.name)}</option>`).join("");
      const rows = roster.map((p) => `
      <tr>
        <td><strong>${escapeHtml(p.name)}</strong>${p.skills.length ? `<span class="skills">${escapeHtml(p.skills.join(","))}</span>` : ""}</td>
        <td><span class="pos-badge">${escapeHtml(p.pos)}</span></td>
        <td class="num">${p.age ?? "\u2014"}</td>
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
    function renderFATab() {
      const fas = state.scored.filter((p) => p.tid === -1).filter((p) => state.faPos === "ALL" || p.posGroup === state.faPos).filter((p) => p.salaryM <= state.faMaxSal).sort((a, b) => b[state.faSort] - a[state.faSort] || b.xBpm - a.xBpm).slice(0, 35);
      const rows = fas.map((p) => `
      <tr>
        <td><strong>${escapeHtml(p.name)}</strong>${p.skills.length ? `<span class="skills">${escapeHtml(p.skills.join(","))}</span>` : ""}</td>
        <td><span class="pos-badge">${escapeHtml(p.pos)}</span></td>
        <td class="num">${p.age ?? "\u2014"}</td>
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
            ${["ALL", "PG", "SG", "SF", "PF", "C"].map((pos) => `<option value="${pos}" ${state.faPos === pos ? "selected" : ""}>${pos}</option>`).join("")}
          </select>
        </label>
        <label>Max Ask:
          <select id="sel-fa-sal">
            <option value="999" ${state.faMaxSal === 999 ? "selected" : ""}>Any</option>
            <option value="5" ${state.faMaxSal === 5 ? "selected" : ""}>\u2264 $5M</option>
            <option value="12" ${state.faMaxSal === 12 ? "selected" : ""}>\u2264 $12M</option>
            <option value="25" ${state.faMaxSal === 25 ? "selected" : ""}>\u2264 $25M</option>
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
    function renderDraftTab() {
      const allDraft = state.scored.filter((p) => p.tid === -2);
      const years = Array.from(new Set(allDraft.map((p) => p.draftYear).filter((y) => y != null))).sort((a, b) => a - b);
      const prospects = allDraft.filter((p) => state.draftPos === "ALL" || p.posGroup === state.draftPos).filter((p) => state.draftYear === "ALL" || String(p.draftYear) === state.draftYear).sort((a, b) => b[state.draftSort] - a[state.draftSort]).slice(0, 40);
      const rows = prospects.map((p, idx) => `
      <tr>
        <td class="num">${idx + 1}</td>
        <td><strong>${escapeHtml(p.name)}</strong>${p.skills.length ? `<span class="skills">${escapeHtml(p.skills.join(","))}</span>` : ""}</td>
        <td><span class="pos-badge">${escapeHtml(p.pos)}</span></td>
        <td class="num">${p.age ?? "\u2014"}</td>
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
            ${years.map((y) => `<option value="${y}" ${state.draftYear === String(y) ? "selected" : ""}>${y}</option>`).join("")}
          </select>
        </label>
        <label>Pos:
          <select id="sel-draft-pos">
            ${["ALL", "PG", "SG", "SF", "PF", "C"].map((pos) => `<option value="${pos}" ${state.draftPos === pos ? "selected" : ""}>${pos}</option>`).join("")}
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
    function renderTradeTab() {
      const snap = state.snapshot;
      const myPlayers = state.scored.filter((p) => p.tid === state.selectedTid).sort((a, b) => b.xWins - a.xWins);
      const partnerPlayers = state.scored.filter((p) => p.tid === state.tradePartnerTid).sort((a, b) => b.xWins - a.xWins);
      const outgoing = myPlayers.filter((p) => state.tradeOutPids.has(p.pid));
      const incoming = partnerPlayers.filter((p) => state.tradeInPids.has(p.pid));
      const evalRes = evaluateTrade(outgoing, incoming);
      const verdictCls = evalRes.verdict.includes("Win") ? "v-win" : evalRes.verdict.includes("Overpay") ? "v-loss" : "v-fair";
      const partnerOpts = snap.teams.filter((t) => t.tid !== state.selectedTid).sort((a, b) => a.abbrev.localeCompare(b.abbrev)).map((t) => `<option value="${t.tid}" ${t.tid === state.tradePartnerTid ? "selected" : ""}>${escapeHtml(t.abbrev)} \u2014 ${escapeHtml(t.region)} ${escapeHtml(t.name)}</option>`).join("");
      const renderPickList = (list, side) => list.map((p) => {
        const isSel = side === "out" ? state.tradeOutPids.has(p.pid) : state.tradeInPids.has(p.pid);
        const cls = isSel ? side === "out" ? "selected-out" : "selected-in" : "";
        return `
          <div class="pick-row ${cls}" data-trade-side="${side}" data-pid="${p.pid}">
            <span><strong>${escapeHtml(p.name)}</strong> <span class="pos-badge">${escapeHtml(p.pos)}</span></span>
            <span class="num">${p.xWins.toFixed(1)}W \xB7 $${p.salaryM.toFixed(1)}M</span>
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
          <div class="kpi"><div class="kpi-lbl">Net \u0394 xWins</div><div class="kpi-val ${evalRes.netXWins >= 0 ? "good-num" : "neg-num"}">${fmtSigned(evalRes.netXWins)}</div></div>
          <div class="kpi"><div class="kpi-lbl">Net \u0394 xBPM</div><div class="kpi-val ${evalRes.netXBpm >= 0 ? "good-num" : "neg-num"}">${fmtSigned(evalRes.netXBpm)}</div></div>
          <div class="kpi"><div class="kpi-lbl">Net \u0394 Salary</div><div class="kpi-val">${fmtSigned(evalRes.netSalaryM)}M</div></div>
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
      const subText = snap ? `${snap.leagueName} \xB7 Season ${snap.season} \xB7 Cap $${snap.salaryCapM}M` : "No league loaded";
      let bodyHtml = "";
      if (state.loading) {
        bodyHtml = `<div class="status-box">Reading active league from IndexedDB\u2026</div>`;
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
        render();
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
    return { refresh };
  }

  // src/content.ts
  var weights = model_weights_default;
  if (!document.getElementById("bbgm-gm-copilot-root")) {
    const ui = mountGMCopilotUI(weights, readActiveBBGMLeague, { startOpen: false });
    let lastLid = detectLeagueIdFromUrl();
    window.setInterval(() => {
      const currentLid = detectLeagueIdFromUrl();
      if (currentLid != null && currentLid !== lastLid) {
        lastLid = currentLid;
        void ui.refresh();
      }
    }, 1500);
  }
})();
