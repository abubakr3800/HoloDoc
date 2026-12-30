# 08 — Lighting

## Three lighting paths currently implemented
The codebase now supports **three distinct lighting pipelines** depending on the scene type:

| Path | Scripts / Shaders | Best for | Max lamps | Light representation |
|---|---|---|---|---|
| **1. Indoor / Standard URP** | `LampMarker`, `HungMeshes`, `ShadowManager`, `Atmosphere` | Rooms, halls, small exteriors | ~32 visible per camera (warns > 32) | Real URP `LightType.Spot` + procedural fixture geometry |
| **2. Large-site Integrated** | `SiteLights` + `SiteImporter` (`Holoforge/SiteLit`) | Large buildings inside `Outside.unity` (keeps doors, menu, day/night) | **1,000** `LampMarker`s (**2,000** emitters) | 3D spatial cell grid (`GraphicsBuffer`, 8 sources/cell) + instanced fixture bodies/glows |
| **3. Large-site Standalone** | `FacadeSystem` + `LargeModelImporter` (`FacadeLit` / `FacadeBaked`) | Fast facade-lighting testbed scenes | **1,000** facade lamps | 3D spatial cell grid (`GraphicsBuffer`, 8 lamps/cell) + instanced cubes |

---

## Path 1 — Indoor & standard URP (`LampMarker.cs`)

### 12 implemented lamp types (`LampMarker.Types`)
| Id | Name | Mount | Outer° / Inner° | Power | Range (m) | Size (m) | Bounce flux |
|---|---|---|---|---|---|---|---|
| 0 | Downlight | Ceiling | 140 / 20 | 9 | 6 | 0.22 | 1.0 |
| 1 | Spot | Ceiling | 45 / 25 | 18 | 6 | 0.13 | 0.5 |
| 2 | Panel | Ceiling | 165 / 30 | 6 | 5 | 0.45 | 1.0 |
| 3 | Up/Down | Wall | 70 / 30 | 7 | 4 | 0.12 | 1.0 |
| 4 | Sconce | Wall | 110 / 40 | 7 | 4 | 0.16 | 0.6 |
| 5 | Washer | Wall | 150 / 60 | 8 | 4 | 0.40 | 0.8 |
| 6 | Bollard | Floor | 160 / 60 | 5 | 4 | 0.16 | 0.4 |
| 7 | Pole | Floor | 140 / 50 | 40 | 9 | 0.35 | 0.6 |
| 8 | Dome | Hung (ceiling) | 120 / 40 | 9 | 6 | 0.36 | 0.8 |
| 9 | Linear | Hung (ceiling) | 150 / 60 | 9 | 6 | 1.20 | 1.0 |
| 10 | Linear W | Hung (ceiling) | 150 / 60 | 9 | 6 | 1.20 | 1.0 |
| 11 | High bay | Hung (ceiling) | 100 / 40 | 30 | 10 | 0.40 | 1.0 |

- **6 colours/CCTs:** `3000K`, `4000K`, `6500K`, `Red`, `Green`, `Blue`.
- **Per-lamp parameters:** `brightness` (`0.1–3`), `reach` (`0.3–3`), `drop` (`0.2–6` m suspension length for hung types `8–11`), `yaw` (`-180°` to `180°` for linear bars). Global multiplier: `LampMarker.Dim` (`0.2–2.0`).
- **Suspended geometry (`HungMeshes.cs`):** caches double-sided revolved shades (`Dome`, `High bay`), oval-linked chains (`High bay`, up to 200 links), and wire harnesses (`Linear`, `Linear W`).
- **Approximate indirect bounce:** `CorridorInteractor.UpdateBounce()` sums `Tint * flux * 0.012 * Dim * wallReflectance + OutdoorAmbient` into `RenderSettings.ambientLight` only when `LampMarker.Dirty` is true (skipped on `SiteLights` scenes so hundreds of facade lamps do not wash out the scene).
- **Outdoor light shafts:** at night (`Look.Night`), `Atmosphere.Shaft()` adds a soft 16-sided additive cone beneath outdoor Floor lamps (`Bollard`, `Pole`).

### Shadows (`ShadowManager.cs` & `ShadowSettings.cs`)
- Menu `5` (`ShadowSettings`) enables additional light shadows (`2048` px atlas, soft shadows, `20` m distance).
- At runtime `ShadowManager` refreshes every `0.5` s and grants `LightShadows.Soft` (`shadowStrength = 0.85`, `shadowNearPlane = 0.1`) to at most **`MaxShadowLamps = 6`** lamps chosen strictly by **horizontal distance to `Placed` objects** — never camera distance — preventing shadow popping as the user walks.
- Every `Placed` object receives a soft `64×64` procedural **contact shadow** sprite faded by height above the floor.

---

## Path 2 — Integrated large-site GPU clustered lighting (`SiteLights.cs`)
Used inside `Outside.unity` when a large model is added via `SiteImporter` (menu `19`) or `ProjectBuilder` (menu `20`):
- Reads the project's existing **`LampMarker.All`** list directly via `LampMarker.Emitters()` (Up/Down fixtures emit 2 sources).
- Bins sources into a 3D uniform spatial grid (`cell >= 2 m`, target ~60,000 cells, **`PerCell = 8`** strongest sources kept per cell) stored in structured `GraphicsBuffer`s (`_SiteLamps` at 48 bytes/source, `_SiteCells`) for **`Holoforge/SiteLit`**.
- Uses a `HashCode` over lamp count, `Dim`, positions, rotations, and parameters so GPU buffers rebuild **only when something actually changes**.
- Wall and ceiling fixture bodies + glow strips are drawn in batched `Graphics.RenderMeshInstanced` calls instead of spawning child GameObjects. **Floor and Hung lamps still keep a real Unity `Light`** for loose nearby objects.
- Supports toggling `design` (shows night lighting baked into mesh vertex colours) from the headset menu (**Edit / Baked design**).
- Raises camera `farClipPlane` to at least `600` m and reduces outdoor fog density (`0.004` night / `0.002` day).
- Material auto-glow heuristics in `SiteImporter` (and `LargeModelImporter`): `lamp` (`1.0`), `warm`/`inner_lit` (`0.8`), `warmglass`/`curtain_lit` (`0.55`), `room`/`niche`/`glow` (`0.45`), `dome*` (`0.22`).

---

## Path 3 — Standalone facade lighting testbed (`FacadeSystem.cs`)
Created via `LargeModelImporter` (menu `17`) under `Assets/Holoforge/LargeModels/<name>/CorridorTestScene.unity`:
- Supports up to **1,000** editable facade lamps across 6 types (`Uplight`, `Washer`, `Spot`, `Accent`, `Niche`, `Column`) and 6 colours (`3000K`, `4000K`, `6500K`, `Red`, `Green`, `Blue`).
- Uses the same 3D spatial grid concept (`_Lamps`, `_Cells`, `PerCell = 8`, `Graphics.RenderMeshInstanced`).
- Loads `Resources/Facade/<model>.csv` on first run (or built-in `Arabian` layout for 72×48 m buildings); persists edits to `Application.persistentDataPath/<scene>_<name>_v4.json`.
- Left trigger toggles between baked vertex colours (`FacadeBaked` shader) and live editable lamps (`Holoforge/FacadeLit`).

---

## Planned photometric lighting (Core IES & Gate G2)
The current lamp intensities and GPU facade shaders are **visual previews** — they do not yet report calibrated photometric lux.

| | Planned calculated values | Current rendered picture |
|---|---|---|
| Source | Core `IesProfile` + `DirectLight` | URP spots / `SiteLights` / `FacadeSystem` |
| Unit | candela, lux | screen colour |
| Client-quotable? | direct lux only, with limits stated | no |

- **Real-time URP limits:** On mobile URP Forward+, at most **32 lights are visible per camera** (including the main light). `CorridorInteractor` already warns when non-site lamps exceed 32.
- **IES plan:** parse LM-63 Type C (`TILT=NONE`) at runtime via `IesProfile` and convert to spot cookies (with an upward second light for up-lights) once integrated.
- **Calibration:** calibrate `IntensityPerCandela` against a reference DIALux room and freeze the value.
- **Gate G2 — on-device baking:** prototype Burst/compute direct-lightmap baking for 200 fixtures in one room. Pass: matches `DirectLight`, no leaks, acceptable re-bake time, 72 Hz held. Fallback: bake on server at publish time.
- **Colour:** CCT to RGB is for appearance only; keep CRI and spectrum as catalogue metadata.
