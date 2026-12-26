# Progress & Results — Data-Center Cold-Plate Thermal CHT CFD & Digital Twin (Simulation)

Date: `21.12.2026`  
Active Workflow: `project_workflow_02.md` (v0.2, OpenFOAM-primary)  
Status: **MVP 100% + Extensions B & C + Design A vs. B Trade Study COMPLETE (21.12.2026)** — *Simulation & software only (`€0` additional spend, no physical hardware test rig); `28` verified figures.*

---

## 1. Architecture Overview

```text
config/spec.yaml (single source of truth)
   └─► 1D Analytical Hand Model (Shah–London) + pytest (3/3 PASS)
   └─► Gmsh 5.0.0 Conformal Hex Unit-Channel Mesh (46,800 hexes, 0 errors)
   └─► OpenFOAM v2606 3D CHT (chtMultiRegionSimpleFoam / chtMultiRegionFoam)
         ├─► Stage 2: Conservation, 3-level mesh study, axial hotspots, ParaView 6.2.1
         ├─► Stage 3: 54-case parallel DoE + 6 steady fault anchors + Facility View
         └─► Stage 4: Frozen split_manifest.json + 4 transient OpenFOAM CHT runs
               └─► Physics-Informed GP (R_th(1/V, 1/k_TIM)) + 2-Node Foster RC Twin
                     └─► Stage 5: Live Dockerized Service (dbzserver, :8080, JSONL logs)
                           └─► Stage 6: 9/9 pytest Suite + Portfolio Report (100%)
```

---

## 2. Executive Key Results

*(Full numerical breakdowns in [`output/reports/summary_tables.md`](output/reports/summary_tables.md).)*

- **Analytical & Mesh Verification (Stage 1):** Laminar straight-channel unit slice (`31 × 0.8 × 4.0 × 50 mm`, `Re_ch = 463.90 < 1500`). Conformal pure-hexahedral mesh (`46,800` hexes, `51,240` nodes, `non-ortho = 0`, `skew ≤ 6.62e-14`) passed `checkMesh -allRegions -allGeometry -allTopology` across nominal + `4` parametric width/height edits (`12/12` checks **PASS**).
- **Coupled 3D CHT Verification (Stage 2):** Nominal `500 W / 35.0 °C / 1.5 L/min / k_TIM = 5.0` gave `T_max = 56.4014 °C`, `T_out = 39.8155 °C`, `ΔP = 219.246 Pa`, `R_th = 0.042803 K/W`, `mass_err = 0.000000%`, `energy_err = 0.0083%`. Medium→Fine convergence: **`|ΔT_max| = 0.0820 K`** (`< 0.5 K`), **`|Δ(ΔP)| = 1.611%`** (`< 2.0%`). Outlet-side hotspot penalty: **`+3.430 K`** hotter than inlet-side hotspot.
- **DoE, Fault Anchors & Facility View (Stage 3):** **`54/54` steady runs converged** in `352.6 s` (`max E_err = 0.0315%`, `max res = 9.99e-09`, `T_max ∈ [32.24, 109.27] °C`). Six dedicated fault anchors cleanly separated TIM (`+T, 0 ΔP`), fouling (`+T, +ΔP`), and flow drop (`+T, -ΔP`). 32-plate rack active-channel electrical pump power (`η = 50%`): `0.351 W` (`48 L/min`) / `1.053 W` (`80 L/min`) / `1.26 W` (severe fouling).
- **Zero-Leakage Digital Twin (Stage 4):** Modeling $T_{\max} = T_{\text{in}} + P \cdot R_{\text{th,GP}}(1/\dot{V}, 1/k_{\text{TIM}})$ reduced frozen-test error by **`6,800×`** vs. a black-box 4D GP: Poly Deg-2 `6.1509 K` → Raw 4D GP `3.8938 K` (`±2σ = 50%`) → **PHYS GP `0.00057 K` (`max = 0.00155 K`, `±2σ = 100%`)**. 2-node Foster RC unseen transient: **`RMSE = 0.1258 K`**. CPU latency on `dbzserver` Docker: **`1.1538 ms/step`** (**`16,519×` faster** than OpenFOAM `19.06 s`).
- **Honest Fault Detection & Live Service (Stage 5):** Validation-tuned **`k_sigma = 3.5, debounce_M = 7`** (with `r_dp_hist` window mean disambiguation to reject OpenFOAM's 4-sample deceleration pressure bump) achieved **`0.00%` sample/run false-alarm rate** and **`100%` correct first-alarm classification** across all 3 fault modes on `40` held-out replay runs (`fault_tim` `k_TIM` diagnosis = **`0.999 W/(m·K)`** vs. true `1.0`). Live persistent container `coldplate-twin:latest` (`f090af0f5d58`) is running **`healthy`** on `dbzserver:8080` (`mean_step_ms = 3.9983 ms`, live `ALERT #1 [fault_flow_drop]`, persistent JSONL logs).
- **Automated Verification (Stage 6):** `.venv/bin/python -m pytest -v` → **`9 passed in 2.20s`**.
- **Extension B — Full 29-Fin Wavy Plate MPI on NHR@FAU `woody` (`JOBID 13497593` & `13497666`):** Meshed latest Tab 5 Onshape CAD (`coldplate_wavy_all_fillets`, **`1,161,247` pure tets**, `0` failed checks). Solved with `kOmegaSST` (`Re_port = 7,325`) in **`3m 53s` (`4.0 GiB` RAM, `32` `icx` cores)**: **`T_max = 52.365 °C`** (**`-4.037 K` cooler** than straight MVP), **`R_th = 0.03473 K/W` (`-18.9%`)**, **`ΔP = 1,067.29 Pa`** (full plate incl. `Ø6 mm` ports & plenums), `mass_err = 0.00018%`, `energy_err = 0.090%`. Pure MPI strong scaling (`100` iters): `8c → 16c` **`1.60×` (`80.0%` eff)**, `8c → 32c` **`2.46×` (`61.4%` eff)**. ParaView slices & 3D streamlines revealed real **manifold flow maldistribution** (central port jet + `1.3 mm` side-wall bypass starving intermediate channels).
- **Extension C — PyTorch `32×32` Temperature-Field Surrogate on NHR@FAU `tinyx` GPU (`JOBID 1931208`):** Exported `54` zero-leakage `32×32` `heat_source` maps (`max |ΔT_max| = 0.0001 K`). Trained `PhysicsFieldNet` (`112,180` params) on **`NVIDIA GeForce RTX 3080`** (`PyTorch 2.6.0`, `8.15 s` train, `304 MiB` VRAM, `19 s` total): frozen-test **`8,192`-pixel RMSE = `0.02156 K`** (`max = 0.08753 K`), derived `T_max RMSE = 0.03409 K`, **`0.3713 ms/field`** (**`51,333×` faster** than OpenFOAM). Both `woody` & `tinyx` `$WORK` directories cleaned after archiving outputs.
- **Full-Plate A/B Trade Study — Design B (`coldplate_strongwave`) Beats Design A (`JOBID 13497929`):** Solved Design B (`1,321,859` pure tets, `267,672` conformal wetted faces, `0` failed checks) on `woody` (`w2410`, `32` `icx` cores, `00:04:29`, `4.3 GiB` RAM, `$WORK` cleaned) at the identical `500 W / 35.0 °C / 1.5 L/min / k_TIM = 5.0` `kOmegaSST` operating point. **Design B wins:** **`T_max = 52.000 °C`** (`-0.365 K` vs. Design A; `-4.401 K` vs. straight MVP), `T_mean = 50.579 °C`, spread `1.421 K` (`-0.051 K`), **`R_th = 0.03400 K/W` (`-2.10%`)**, **`ΔP = 1,121.86 Pa` (`+54.57 Pa`, `+1.36 mW` pump power)**, `mass_err = 0.00037%`, `energy_err = 0.24%`. ParaView midplane slices show ~7 vs. ~3.5 wavelengths throttling outer side-wall bypass jets (`~0.55–0.65` → `~0.30–0.38 m/s`) and driving stronger Dean mixing.

---

## 3. Verified Figure Gallery (`output/plots/`)

| Stage | Figure | Description |
|---|---|---|
| Stage 1 | [`stage1_unit_channel_mesh.png`](output/plots/stage1_unit_channel_mesh.png) | Annotated 2-panel conformal hex unit-channel mesh (`46,800` hexes, Z `Bump 0.6`) |
| Stage 2 | [`stage2_mesh_convergence.png`](output/plots/stage2_mesh_convergence.png) | Coarse / Medium / Fine convergence of $T_{\max}$ and $\Delta P$ (`0.082 K`, `1.61%`) |
| Stage 2 | [`stage2_hotspot_comparison.png`](output/plots/stage2_hotspot_comparison.png) | Uniform vs. inlet (`5–15 mm`) vs. outlet (`35–45 mm`) hotspot comparison (`+3.43 K`) |
| Stage 2 | [`stage2_paraview_T_slice.png`](output/plots/stage2_paraview_T_slice.png) | Headless ParaView 6.2.1 temperature slice showing TIM baffle jump & lid spreading |
| Stage 2 | [`stage2_paraview_U_slice.png`](output/plots/stage2_paraview_U_slice.png) | Headless ParaView 6.2.1 velocity slice showing hydrodynamic entrance development |
| Stage 3 | [`stage3_pareto_and_impedance.png`](output/plots/stage3_pareto_and_impedance.png) | Thermal-hydraulic Pareto frontier & quadratic impedance fit (`dP = 128.4·V + 11.8·V²`) |
| Stage 3 | [`stage3_facility_view.png`](output/plots/stage3_facility_view.png) | Warm-water $T_{\text{in,max}}$ headroom & 32-plate rack active-channel pump power |
| Stage 4 | [`stage4_parity_plots.png`](output/plots/stage4_parity_plots.png) | Frozen-test 3-way $T_{\max}$ ablation (incl. `doe_002` `109.27 °C`) & $\Delta P$ parity |
| Stage 4 | [`stage4_transient_tracking.png`](output/plots/stage4_transient_tracking.png) | Unseen `trans_burst_test_unseen` overlay (`RMSE = 0.126 K`, `max = 0.553 K`) |
| Stage 5 | [`stage5_fault_detection_timeline.png`](output/plots/stage5_fault_detection_timeline.png) | Held-out residual timelines & alarm markers for all 3 fault modes (`k=3.5, M=7`) |
| Ext B | [`extB_wavy_T_midplane.png`](output/plots/extB_wavy_T_midplane.png) | Full 29-fin wavy plate midplane temperature (`z = 5.1 mm`, `500 W`) |
| Ext B | [`extB_wavy_U_midplane.png`](output/plots/extB_wavy_U_midplane.png) | Full-plate midplane velocity revealing central jet & side-wall bypass maldistribution |
| Ext B | [`extB_wavy_T_heatsource.png`](output/plots/extB_wavy_T_heatsource.png) | 2D spreader heat-source temperature footprint (`max 52.36 °C`) |
| Ext B | [`extB_3d_view1_iso_cutaway_T.png`](output/plots/extB_3d_view1_iso_cutaway_T.png) | Annotated 3D isometric cutaway (`z <= 6.8 mm`) exposing all 29 wavy copper fins |
| Ext B | [`extB_3d_view2_section_stack_T.png`](output/plots/extB_3d_view2_section_stack_T.png) | Annotated 3D longitudinal half-section (`x <= 0`) showing full stack & `Ø6 mm` ports |
| Ext B | [`extB_3d_view2b_transverse_cut_T.png`](output/plots/extB_3d_view2b_transverse_cut_T.png) | Annotated 3D transverse section (`y >= 0`) showing all 29 fins side-by-side |
| Ext B | [`extB_3d_view3_streamlines_U.png`](output/plots/extB_3d_view3_streamlines_U.png) | **Cover image:** Annotated ghosted copper + 3D velocity streamline tubes (`Inlet`/`Outlet`) |
| Ext B | [`extB_3d_view4_bottom_spreader_3d.png`](output/plots/extB_3d_view4_bottom_spreader_3d.png) | Annotated 3D underside heat spreader showing twin hot lobes |
| Ext C | [`extC_pytorch_field_heatmaps.png`](output/plots/extC_pytorch_field_heatmaps.png) | Frozen-test OpenFOAM vs. PyTorch RTX 3080 `32×32` heatmaps (`RMSE = 0.0216 K`) |
| A/B Study | [`design_a_vs_b_comparison.png`](output/plots/design_b_strongwave/design_a_vs_b_comparison.png) | **Head-to-head comparison:** Design A vs. B midplane `|U|`, spreader `T`, and 3-design bars |
| A/B Study | [`designB_U_midplane.png`](output/plots/design_b_strongwave/designB_U_midplane.png) | Design B (`strongwave`) midplane velocity (`z = 5.1 mm`, throttled side-wall bypass) |
| A/B Study | [`designB_T_midplane.png`](output/plots/design_b_strongwave/designB_T_midplane.png) | Design B midplane solid + fluid temperature (`z = 5.1 mm`, `500 W`) |
| A/B Study | [`designB_T_heatsource.png`](output/plots/design_b_strongwave/designB_T_heatsource.png) | Design B spreader heat-source temperature footprint (`max 52.00 °C`) |
| A/B Study | [`designB_3d_view1_iso_cutaway_T.png`](output/plots/design_b_strongwave/designB_3d_view1_iso_cutaway_T.png) | Annotated Design B 3D isometric cutaway (`z <= 6.8 mm`, strong-wave fins) |
| A/B Study | [`designB_3d_view2_section_stack_T.png`](output/plots/design_b_strongwave/designB_3d_view2_section_stack_T.png) | Annotated Design B 3D longitudinal half-section (`x <= 0`, vertical stack & `Ø6 mm` ports) |
| A/B Study | [`designB_3d_view2b_transverse_cut_T.png`](output/plots/design_b_strongwave/designB_3d_view2b_transverse_cut_T.png) | Annotated Design B 3D transverse section (`y >= 0`, strong-wave fins side-by-side) |
| A/B Study | [`designB_3d_view3_streamlines_U.png`](output/plots/design_b_strongwave/designB_3d_view3_streamlines_U.png) | Annotated Design B ghosted copper + 3D velocity streamline tubes (`Inlet`/`Outlet`) |
| A/B Study | [`designB_3d_view4_bottom_spreader_3d.png`](output/plots/design_b_strongwave/designB_3d_view4_bottom_spreader_3d.png) | Annotated Design B 3D underside assembly (`50 × 50 mm` heat spreader) |

---

## 4. Explicit Limitations (Honest Scope)

1. **Simulation and software only:** No physical cold plate, sensors, pump loop, or laboratory validation rig was used; real-world contact resistance and sensor drift can differ.
2. **Single-phase, constant-property water:** Evaluated at nominal reference properties (`994 kg/m³`, `4178 J/(kg·K)`, `7.2e-4 Pa·s`, `k = 0.623 W/(m·K)`). No temperature-dependent viscosity $\mu(T)$, no two-phase boiling, and no glycol coolant blend.
3. **Symmetric straight unit-channel slice:** MVP captures 1 periodic straight channel (`31`-channel scaling); inlet/outlet plenums, manifold flow maldistribution, bends/ports, rack headers, and CDU heat-exchanger losses are excluded (full 29-fin wavy plate CAD is ready for optional Extension B).
4. **Thin-layer TIM baffle approximation:** The `0.1 mm` TIM is modeled as a 1D conductive resistance (`thicknessLayers`/`kappaLayers`) with zero lateral spreading or thermal capacitance inside the grease layer.
5. **Replayed OpenFOAM telemetry with synthetic sensor noise:** Stage 5 slow faults interpolate verified Stage 3 steady fault anchors, and fast flow drop uses the Stage 4 transient OpenFOAM run, each with injected Gaussian noise and random calibration bias rather than field-captured server sensors.
6. **Minor optional plot polish:** Stage 1 left-panel annotations sit close to axes, and Stage 3 Pareto has a small vertical tie stub at `67 Pa`.

---

## 5. Draft Verified CV Bullets *(Use Only After Review & Approval)*

- *Built a coupled 3D liquid cold-plate Conjugate Heat Transfer (CHT) CFD pipeline in OpenFOAM v2606 and Gmsh (`46,800` conformal hexes, `0.082 K` / `1.61%` mesh convergence, `0.008%` energy error, ParaView 6.2.1 slices), automating a 54-case DoE and 6 fault-anchor runs to quantify thermal resistance, outlet-hotspot penalty (`+3.43 K`), and rack-level pump power for a simulated `500 W` accelerator.*
- *Developed a zero-leakage Physics-Informed Gaussian Process and 2-node Foster RC transient digital twin (`0.00057 K` frozen-test $T_{\max}$ RMSE with `100%` $\pm 2\sigma$ coverage, `0.126 K` unseen transient RMSE, `1.15 ms/step` CPU latency — `16,519×` faster than OpenFOAM), containerized in Docker on Ubuntu Linux to detect simulated TIM aging (`k_TIM = 0.999` vs. `1.0 W/m·K`), channel fouling, and pump-flow faults with `0%` false alarms and `100%` classification accuracy.*

---

## 6. Completed & Remaining Optional Extensions

- **Extension B (COMPLETE, `21.12.2026`):** Full 29-fin Onshape wavy cold plate (`1.16M` tets) MPI CHT + strong scaling on NHR@FAU `woody` (`32` `icx` cores, `$WORK` cleaned) + 8 annotated ParaView 6.2.1 renders.
- **Extension C (COMPLETE, `21.12.2026`):** PyTorch `32×32` die-interface temperature-field surrogate (`PhysicsFieldNet`) trained on NHR@FAU `tinyx` (`RTX 3080`, `$WORK` cleaned).
- **Remaining Optional Extensions:** Extension A (Simscape Fluids rack/CDU loop), Extension D (COMSOL 6.4 cross-solver check, 3–5 anchors), or Extension E (Telegram alert notifications).
