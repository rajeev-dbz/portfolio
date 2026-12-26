# Full-Plate 3D CHT A/B Trade Study — Design A (`coldplate_wavy_all_fillets`) vs. Design B (`coldplate_strongwave`)

Date: `21.12.2026`  
Status: **COMPLETE** — *Simulation and software only (`€0` additional spend, no physical hardware test rig).*

---

## 1. Operating Point & Fairness Guarantee

Both full-plate 3D Conjugate Heat Transfer (CHT) CFD runs were executed under identical physical conditions, boundary conditions, turbulence modeling, solver settings, mesh-sizing rules, and HPC hardware:

- **Heat load & coolant:** `500 W` uniform on `50 × 50 mm` heat spreader, `T_in = 35.0 °C` (`308.15 K`), `1.5 L/min` (`2.5e-5 m³/s`) water, `k_TIM = 5.0 W/(m·K)` (`0.1 mm` thin-layer baffle).
- **Outer envelope & ports:** Identical `56 × 68 mm` outer plate, `50 × 62 mm` inner pocket, `Z: 0 → 2.0 → 2.1 → 7.1 → 8.6 mm`, and `Ø6.0 mm` inlet/outlet ports (`Re_port = 7,325`).
- **Solver & mesh sizing:** `openfoam/2506` (`chtMultiRegionSimpleFoam`), `kOmegaSST` (`wallDist meshWave`), `GAMG` (`GaussSeidel`, `relTol 0.01`) on `coldplate`, `limited 0.5`, Gmsh `5.0.0` conformal sizing (`0.42 mm` water / `1.30 mm` outer solid, `Algorithm3D = 10` HXT).
- **Compute node:** NHR@FAU `woody` (`32` Ice Lake `icx` MPI ranks, `1,000` steady iterations).
- **Folder isolation:** Design A files under `openfoam/wavy_full_plate/` and `output/plots/` remained untouched; all Design B artifacts are isolated under `*/design_b_strongwave/`.

---

## 2. 3-Design Quantitative Comparison

| Metric | Straight 31-Ch MVP (`1/29th`, `46.8k` hex) | Design A (`coldplate_wavy_all_fillets`, ~3.5 waves) | **Design B (`coldplate_strongwave`, ~7 waves)** | Design B vs. A |
|---|---:|---:|---:|---:|
| Mesh cells (all `checkMesh OK`) | `46,800` hex | `1,161,247` tets | `1,321,859` tets | `+13.8%` |
| Wetted copper–water faces | — | — | `267,672` conformal | Higher fin area |
| Peak die temp $T_{\max}$ [°C] | `56.401` | `52.365` | **`52.000`** | **`-0.365 K`** (`-4.401 K` vs. MVP) |
| Mean die temp $T_{\text{mean}}$ [°C] | `53.573` | `50.892` | **`50.579`** | **`-0.313 K`** |
| Hotspot spread $T_{\max} - T_{\text{mean}}$ [K] | `2.828` | `1.472` | **`1.421`** | **`-0.051 K`** (more uniform) |
| Total thermal resistance $R_{\text{th}}$ [K/W] | `0.04280` | `0.03473` | **`0.03400`** | **`-2.10%`** (`-20.6%` vs. MVP) |
| Pressure drop $\Delta P$ [Pa] | `219.25` *(active ch only)* | **`1,067.29`** | `1,121.86` | `+54.57 Pa` (`+5.11%`) |
| Hydraulic pumping power $W_{\text{pump}} = \dot{V}\Delta P$ [mW] | `5.48` *(active ch only)* | **`26.68`** | `28.05` | `+1.36 mW` (negligible) |
| Outlet bulk temp $T_{\text{out}}$ [°C] | `39.816` | `39.812` | `39.804` | Identical heat removal |
| Mass / Energy balance error | `0.0000%` / `0.0083%` | `0.00018%` / `0.090%` | `0.00037%` / `0.24%` | **PASS** (`< 0.1%` / `< 1%`) |
| `woody` Slurm job / node | `19.06 s` (1 core local) | `13497593` (`w2513`) | `13497929` (`w2410`) | `ExitCode 0:0` |
| Elapsed runtime / Peak RAM | — | `00:03:53` / `4.0 GiB` | `00:04:29` / `4.3 GiB` | Both `$WORK` cleaned |

*Design B region cell breakdown (`output/reports/design_b_strongwave/checkMesh.log`): `water 715,499`, `coldplate 594,720`, `spreader 11,640` (`0` failed checks, max non-orthogonality `67.2°–74.1°`). Design B outlet heat check: `Q_out = 498.812 W` (`energy_err = 0.238%`).*

---

## 3. Physical Explanation (From Visually Verified ParaView Renders)

1. **Double wave frequency (~7 vs. ~3.5 wavelengths along 50 mm):** Comparing `designB_U_midplane.png` against `extB_wavy_U_midplane.png`, Design B packs twice as many sinusoidal bends across the same 50 mm active length. This breaks up the thermal boundary layer more frequently, drives stronger Dean secondary mixing, and enlarges the wetted copper–water heat-transfer area (`267,672` conformal faces).
2. **Throttled outer side-wall bypass:** In Design A, bright fast bypass jets (`~0.55–0.65 m/s`) short-circuit along the left and right outer side walls, starving intermediate channels and producing twin hot lobes. In Design B, the stronger wave resistance throttles those outer side-wall bypass jets down to `~0.30–0.38 m/s`, forcing more coolant through the middle microchannels and visibly lowering both peak temperature and spread on the `50 × 50 mm` heat spreader (`designB_T_heatsource.png`).

---

## 4. Engineering Verdict & When Each Design Wins

- **Overall winner: Design B (`coldplate_strongwave`).** For modern high-TDP data-center accelerators (`500 W+`), Design B delivers **`-0.365 K` lower peak temperature**, **`-2.10%` lower $R_{\text{th}}$**, and **better die temperature uniformity** (`-0.051 K` spread) at a hydraulic cost of only **`+54.57 Pa` (`+1.36 mW` per plate)** — more than an order of magnitude below typical rack cold-plate $\Delta P$ budgets (`10–35 kPa`).
- **When Design A (`coldplate_wavy_all_fillets`) would be chosen instead:** Only if ultra-low-$\Delta P$ passive/thermosyphon loops or simpler, lower-curvature CNC machining/tolerances are prioritized over peak thermal headroom.
- **Honest scope caveat:** Simulation only — no physical fouling, braze/machining tolerance, vibration, or hardware validation testing was performed.

---

## 5. Design B & Comparison Artifacts (`output/plots/design_b_strongwave/`)

- `design_a_vs_b_comparison.png` — Side-by-side midplane `|U|`, spreader heat-source `T`, and 3-design trade-off bar charts (`Straight MVP`, `Design A`, `Design B`).
- `designB_U_midplane.png` — Midplane coolant velocity magnitude (`z = 5.1 mm`, `1.5 L/min`).
- `designB_T_midplane.png` — Midplane solid + fluid temperature (`z = 5.1 mm`, `500 W`).
- `designB_T_heatsource.png` — Spreader heat-source temperature footprint (`z = 0.2 mm`, `max = 52.00 °C`).
- `designB_3d_view1_iso_cutaway_T.png` — Annotated 3D isometric cutaway (`z <= 6.8 mm`) exposing strong-wave copper fins.
- `designB_3d_view2_section_stack_T.png` — Annotated 3D longitudinal half-section (`x <= 0`) showing vertical stack & `Ø6 mm` ports.
- `designB_3d_view2b_transverse_cut_T.png` — Annotated 3D transverse cross-section (`y >= 0`) showing strong-wave fins side-by-side.
- `designB_3d_view3_streamlines_U.png` — Annotated ghosted copper housing + 3D velocity streamline tubes.
- `designB_3d_view4_bottom_spreader_3d.png` — Annotated 3D underside assembly (`50 × 50 mm` heat spreader).
