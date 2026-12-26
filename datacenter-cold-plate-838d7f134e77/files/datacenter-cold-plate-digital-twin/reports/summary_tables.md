# Summary Tables — Data-Center Cold-Plate Thermal CHT CFD & Digital Twin

Date: `21.12.2026`  
Status: **MVP 100% + Extensions B & C + Design A vs. B Trade Study COMPLETE (21.12.2026)** — *Simulation and software only (`€0` spend, no physical rig).*

---

## Table 1: Nominal Baseline — 1D Hand Model vs. OpenFOAM v2606 3D CHT

Operating point: `500 W`, `T_in = 35.0 °C`, `1.5 L/min` water, `k_TIM = 5.0 W/(m·K)` (`0.1 mm`), `31` channels (`0.8 × 4.0 × 50.0 mm`).

| Metric | 1D Analytical (Shah–London) | OpenFOAM v2606 (`medium`, 46,800 hex) | Note |
|---|---:|---:|---|
| Hydraulic diameter $D_h$ | `1.3333 mm` | `1.3333 mm` | Identical geometry |
| Mean channel velocity $u_{\text{ch}}$ | `0.2520 m/s` | `0.2520 m/s` | Uniform inlet BC |
| Channel Reynolds number $Re_{\text{ch}}$ | `463.90` | `463.90` | Laminar (`< 1500`) |
| Coolant bulk rise $\Delta T_{\text{coolant}}$ | `4.816 K` | `4.815 K` | `T_out = 39.8155 °C` (`0.0083%` energy err) |
| Pressure drop $\Delta P$ | `194.66 Pa` *(FD only)* | `219.246 Pa` | `+24.59 Pa` matches entrance loss (~`221.5 Pa`) |
| Thermal resistance $R_{\text{th}}$ | `0.05017 K/W` | `0.042803 K/W` | Lower due to thermal entry + 3D axial spreading |
| Peak heat-source $T_{\max}$ | `60.08 °C` | `56.4014 °C` | `-3.68 K` vs. 1D fully developed bound |
| Mass balance error | — | `0.000000%` | Target `< 0.1%` (**PASS**) |
| Energy balance error | — | `0.0083%` | Target `< 1.0%` (**PASS**) |

---

## Table 2: Stage 2 — 3-Level Mesh Convergence Study (`600` iters, nominal)

| Level | Hex Cells | Wall Time [s] | Disk [MB] | $T_{\max}$ [°C] | $T_{\text{out}}$ [°C] | $\Delta P$ [Pa] | $R_{\text{th}}$ [K/W] | Energy Err |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `coarse` | `12,000` | `4.33` | `88.4` | `56.2378` | `39.8156` | `212.140` | `0.042476` | `0.0057%` |
| **`medium` (selected)** | **`46,800`** | **`19.06`** | **`121.2`** | **`56.4014`** | **`39.8155`** | **`219.246`** | **`0.042803`** | **`0.0083%`** |
| `fine` | `153,900` | `124.65` | `243.9` | `56.4834` | `39.8153` | `222.836` | `0.042967` | `0.0118%` |

- **Medium → Fine convergence:** `|ΔT_max| = 0.0820 K` (`< 0.5 K`, **PASS**), `|Δ(ΔP)| = 1.611%` (`< 2.0%`, **PASS**).
- All 3 regions (`water`, `spreader`, `coldplate`) passed `checkMesh -allRegions -allGeometry -allTopology` with `0` errors on nominal and all `4` parametric width/height edits (`12/12` checks **PASS**).

---

## Table 3: Stage 2 — Axial Non-Uniform Hotspot Study (`medium` mesh)

Total power conserved at `500 W` (`50%` concentrated in a `10 mm` band for hotspot cases).

| Case | Band [mm] | $q_{\text{peak}}$ [W/cm²] | $T_{\max}$ [°C] | $T_{\text{mean}}$ [°C] | $T_{\text{out}}$ [°C] | $\Delta P$ [Pa] | $R_{\text{th}}$ [K/W] | Energy Err |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| `uniform` | `0–50` | `20.00` | `56.401` | `53.573` | `39.816` | `219.25` | `0.04280` | `0.0083%` |
| `inlet_hotspot` | `5–15` | `50.40` | `60.242` | `54.341` | `39.815` | `219.25` | `0.05049` | `0.0115%` |
| `outlet_hotspot` | `35–45` | `50.40` | `63.672` | `52.745` | `39.816` | `219.25` | `0.05734` | `0.0057%` |

- **Outlet vs. inlet penalty:** `+3.430 K` hotter peak when the hotspot sits downstream (warmer coolant + thicker thermal boundary layer).

---

## Table 4: Stage 3 — 54-Case Steady DoE & Facility View

- **DoE coverage:** `1` nominal + `8` extreme corners + `45` random-cd Latin Hypercube samples (`rng=42`), `Re_ch ∈ [154.63, 773.16]` (all laminar `< 1500`).
- **Sweep quality:** **`54/54` converged** in `352.6 s` (~`5.9 min`, 4 workers), `max mass_err = 0.0000%`, `max energy_err = 0.0315%`, `max residual = 9.99e-09`, `T_max ∈ [32.24, 109.27] °C` (`1/54 > 85 °C`).
- **Hydraulic impedance fit:** $\Delta P = 128.4\,\dot{V} + 11.8\,\dot{V}^2$ (`Pa`, $\dot{V}$ in `L/min`).

| Facility View Metric (healthy `k_TIM = 5.0`, `T_limit = 85 °C`) | `1.5 L/min/plate` (`48 L/min` rack) | `2.5 L/min/plate` (`80 L/min` rack) |
|---|---:|---:|
| Max inlet coolant temp $T_{\text{in,max}}$ @ `500 W` | `63.78 °C` | `66.19 °C` |
| Max inlet coolant temp $T_{\text{in,max}}$ @ `700 W` | `55.29 °C` | `58.66 °C` |
| 32-plate rack active-channel pump elec. ($\eta_p = 50\%$) | `0.351 W` | `1.053 W` |

*(Severe fouling raises 32-plate active-channel rack pump elec. to `1.26 W`; excludes rack/CDU piping.)*

---

## Table 5: Stage 3 — Dedicated OpenFOAM Fault Anchors (`500 W`, `35.0 °C`)

| Anchor ID | $\dot{V}$ [L/min] | $k_{\text{TIM}}$ [W/m·K] | $W_{\text{ch}}$ [mm] | $T_{\max}$ [°C] | $\Delta T$ vs. Healthy [K] | $\Delta P$ [Pa] | $\Delta(\Delta P)$ vs. Healthy [Pa] | Energy Err |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `healthy_ref` | `1.5` | `5.0` | `0.80` | `56.4014` | `+0.0000` | `219.246` | `+0.000` | `0.0083%` |
| `fault_tim_mild` | `1.5` | `2.5` | `0.80` | `60.3032` | `+3.9018` | `219.246` | `+0.000` | `0.0083%` |
| `fault_tim_severe` | `1.5` | `1.0` | `0.80` | `72.0690` | `+15.6676` | `219.246` | `+0.000` | `0.0082%` |
| `fault_fouling_mild` | `1.5` | `5.0` | `0.65` | `57.4125` | `+1.0111` | `383.613` | `+164.367` | `0.0041%` |
| `fault_fouling_severe` | `1.5` | `5.0` | `0.50` | `57.9205` | `+1.5191` | `787.469` | `+568.223` | `0.0027%` |
| `fault_flow_drop_mild` | `1.0` | `5.0` | `0.80` | `59.0157` | `+2.6143` | `140.142` | `-79.104` | `0.0138%` |
| `fault_flow_drop_severe` | `0.5` | `5.0` | `0.80` | `65.5233` | `+9.1219` | `66.984` | `-152.262` | `0.0315%` |

---

## Table 6: Stage 4 — Frozen-Test Surrogate Ablation & CPU Latency

Frozen splits (`split_manifest.json`, zero leakage): `steady_train=38`, `steady_val=8`, `steady_test_frozen=8` (incl. `109.27 °C` stress corner `doe_002`), `transient_train=2`, `transient_test_frozen=1`, `fault_replay=7`.

| Target / Model | Kernel | RMSE | P95 Err | Max Err | $\pm 2\sigma$ Coverage |
|---|---|---:|---:|---:|---:|
| $T_{\max}$ [°C] — Poly Deg-2 | RidgeCV | `6.1509 K` | `11.7147 K` | `12.1626 K` | — |
| $T_{\max}$ [°C] — Raw 4D GP | `rbf` | `3.8938 K` | `7.6641 K` | `8.3818 K` | `50.0%` |
| **$T_{\max}$ [°C] — PHYS GP** | **`matern52`** | **`0.00057 K`** | **`0.00110 K`** | **`0.00155 K`** | **`100.0%`** |
| $\Delta P$ [Pa] — Raw 4D GP *(Poly: `0.0703`)* | `matern52` | `0.00069 Pa` | `0.00116 Pa` | `0.00121 Pa` | `100.0%` |
| $T_{\text{out}}$ [°C] — Raw 4D GP *(Poly: `1.800`)* | `matern52` | `0.05116 K` | `0.10220 K` | `0.12862 K` | `100.0%` |
| $R_{\text{th}}$ [K/W] — Raw 4D GP *(Poly: `0.00583`)* | `matern52` | `0.00040 K/W` | `0.00076 K/W` | `0.00114 K/W` | `87.5%` |
| Transient $T_{\max}$ — 2-Node RC (`trans_burst_test_unseen`) | `w1=0.05, τ1=0.163 s, τ2=1.798 s` | **`0.1258 K`** | `0.2614 K` | `0.5534 K` | — |

| Platform | Mean Latency [ms/step] | P95 / P99 [ms/step] | Speedup vs. OpenFOAM (`19.06 s`) | Target (`< 10 ms`) |
|---|---:|---:|---:|---|
| Local Laptop CPU (Ryzen 7) | `0.1629` | — | `~117,000×` | **PASS** |
| **`dbzserver` (`python:3.14-slim` Docker, i7-4785T)** | **`1.1538`** | **`1.1675 / 1.1828`** | **`16,519×`** | **PASS** |

---

## Table 7: Stage 5 — Fault Detection (Held-Out Test) & Live `dbzserver` Deployment

- **Validation-tuned frozen thresholds** (`5` trials/mode, `t_onset = 20 s`, `seed = 101`): **`k_sigma = 3.5`**, **`debounce_M = 7`** (`sample_FAR = 0.00000`, `min_corr = 100%`, `mean_delay = 9.51 s`).
- **Held-out test suite** (`10` trials/mode + `10` healthy = `40` runs, `t_onset = 24 s`, calibration drift `±0.30 K / ±5 Pa`, `seed = 2026`): **`FAR (sample / run) = 0.00000 / 0.00%`**.

| Fault Mode | Correct First Alarm | Mean Delay [s] | Mean Lead Time [s] | Mean $T$ at Alarm [°C] | Margin to `85 °C` [K] | Post-Alarm $k_{\text{TIM}}$ Diagnosis |
|---|---:|---:|---:|---:|---:|---|
| `fault_tim` | `100%` | `16.12` | `63.88` | `58.14` | `26.86` | `0.999 W/(m·K)` *(true `1.0`)* |
| `fault_fouling` | `100%` | `6.30` | `73.70` | `56.49` | `28.51` | Flagged via `r_dP > 0` |
| `fault_flow_drop` | `100%` | `3.02` | `12.98` | `59.81` | `25.19` | Flagged via `r_dP < 0` + window mean |

- **Live persistent Docker deployment (`dbzserver`, SSH alias `dbz_ubuntu26`):** `coldplate-twin:latest` (`f090af0f5d58`), **`Up 25 seconds (healthy)`**, port `8080`, `--restart unless-stopped`, `GET /health` → `status=ok`, `steps=117`, `alerts=1`, `mean_step_ms=3.9983 ms`, live `ALERT #1 [fault_flow_drop t=7.2s]`, persistent JSONL logs in `~/coldplate_twin/logs/{telemetry,alerts}.jsonl`.

---

## Table 8: Stage 6 — Automated Verification Suite

- Command: `.venv/bin/python -m pytest -v`
- Result: **`9 passed in 2.20s`** (`3` Stage 1 hand-calc unit tests + `6` Stage 6 end-to-end pipeline verification tests covering DoE/fault integrity, zero train/val/test/fault leakage, Stage 4 accuracy & calibration bounds, Stage 5 held-out fault metrics, deterministic replay, and `service.py --once` JSONL smoke test).

---

## Table 9: Extension B — Full 29-Fin Wavy Plate (`woody` MPI) & Strong Scaling

Geometry: Latest Tab 5 Onshape CAD (`coldplate_wavy_all_fillets`, `1,161,247` pure tets: `water 591,952`, `coldplate 557,531`, `spreader 11,764`, `0` failed `checkMesh` checks). Solver: `openfoam/2506`, `kOmegaSST` (`Re_port = 7,325`), `GAMG` solid conduction, `500 W / 35.0 °C / 1.5 L/min / k_TIM = 5.0`.

| Metric | Straight 31-Ch MVP (`46.8k` hex) | **Full 29-Fin Wavy Plate (`1.16M` tet, `w2513`)** | Change |
|---|---:|---:|---:|
| Peak $T_{\max}$ | `56.401 °C` | **`52.365 °C`** | **`-4.037 K`** |
| Mean heat-source $T_{\text{mean}}$ | `53.573 °C` | **`50.892 °C`** | `-2.681 K` |
| Thermal resistance $R_{\text{th}}$ | `0.04280 K/W` | **`0.03473 K/W`** | **`-18.9%`** |
| Pressure drop $\Delta P$ | `219.25 Pa` *(active ch only)* | **`1,067.29 Pa`** *(incl. `Ø6 mm` ports & plenums)* | `4.87×` (`W_pump = 26.68 mW`) |
| Mass / Energy balance error | `0.0000%` / `0.0083%` | **`0.00018%` / `0.090%`** | **PASS** |
| Runtime / Peak RAM (`JOBID 13497593`) | `19.06 s` (1 core) | **`00:03:53` / `4.0 GiB`** (`32` `icx` cores) | `ExitCode 0:0` |

| MPI Ranks (`JOBID 13497666`, `w2201`, `100` iters, `GAMG`) | `ExecutionTime` [s] | Speedup (vs. `8c`) | Parallel Efficiency | Cells / Rank |
|---:|---:|---:|---:|---:|
| `8` | `66.85` | `1.00×` | `100.0%` | `145,156` |
| `16` | `41.76` | **`1.60×`** | **`80.0%`** | `72,578` |
| `32` | `27.21` | **`2.46×`** | **`61.4%`** | `36,289` |

---

## Table 10: Extension C — PyTorch `32×32` Temperature-Field Surrogate (`tinyx` RTX 3080 GPU)

Dataset: `54` zero-leakage `32×32` `heat_source` temperature maps (`max |T_max_grid - T_max_csv| = 0.0001 K`, frozen `38/8/8` splits). Slurm job: **`JOBID 1931208`** (`tg085`, `NVIDIA GeForce RTX 3080` `10240 MiB`, `PyTorch 2.6.0`, `work`, `5m` backfill).

| Metric | Verified Value |
|---|---:|
| Architecture / Parameters | `PhysicsFieldNet` (`112,180` params) |
| Training Time / Elapsed / Peak RAM / VRAM | `8.15 s` (`2,500` ep) / `00:00:19` / `1.4 GiB` / `304 MiB` |
| Best Validation Pixel RMSE | `0.03304 K` |
| **Frozen Test `32×32` (`8,192` px) RMSE** | **`0.02156 K`** |
| Frozen Test `32×32` P95 / Max Pixel Err | `0.06005 K` / **`0.08753 K`** |
| Derived $T_{\max}$ RMSE / Max Err | `0.03409 K` / `0.07777 K` |
| Single-Field Latency (RTX 3080) | **`0.3713 ms/field`** (`51,333×` faster than OpenFOAM `19.06 s`) |

---

## Table 11: Full-Plate A/B Trade Study — Design A (`wavy_all_fillets`) vs. Design B (`strongwave`)

Identical operating point (`500 W`, `T_in = 35.0 °C`, `1.5 L/min`, `k_TIM = 5.0 W/(m·K)`), `openfoam/2506` (`kOmegaSST`, `GAMG`), identical Gmsh `0.42 mm / 1.30 mm` sizing, `32` `icx` cores on NHR@FAU `woody` (`$WORK` cleaned). Full report: `output/reports/design_b_strongwave/design_a_vs_b_comparison.md`.

| Metric | Straight 31-Ch MVP (`46.8k` hex) | Design A (`wavy_all_fillets`, ~3.5 waves) | **Design B (`strongwave`, ~7 waves)** | B vs. A |
|---|---:|---:|---:|---:|
| Mesh cells (`0` failed checks) | `46,800` hex | `1,161,247` tets | `1,321,859` tets | `+13.8%` |
| Peak $T_{\max}$ [°C] | `56.401` | `52.365` | **`52.000`** | **`-0.365 K`** |
| Mean $T_{\text{mean}}$ [°C] | `53.573` | `50.892` | **`50.579`** | **`-0.313 K`** |
| Spread $T_{\max} - T_{\text{mean}}$ [K] | `2.828` | `1.472` | **`1.421`** | **`-0.051 K`** |
| Thermal resistance $R_{\text{th}}$ [K/W] | `0.04280` | `0.03473` | **`0.03400`** | **`-2.10%`** |
| Pressure drop $\Delta P$ [Pa] | `219.25` *(active ch)* | **`1,067.29`** | `1,121.86` | `+54.57 Pa` (`+5.11%`) |
| Pumping power $W_{\text{pump}}$ [mW] | `5.48` *(active ch)* | **`26.68`** | `28.05` | `+1.36 mW` |
| Mass / Energy balance error | `0.0000%` / `0.0083%` | `0.00018%` / `0.090%` | `0.00037%` / `0.24%` | **PASS** |
| Slurm job / node / time / RAM | `19.06 s` (1 core) | `13497593` / `w2513` / `00:03:53` / `4.0 GiB` | `13497929` / `w2410` / `00:04:29` / `4.3 GiB` | `ExitCode 0:0` |
