# 15 — Scene Building, Rendering Pipeline & Speed Limits

This guide explains **how a Holoforge scene is built, created, and rendered** across **Web** and **Unity**, how to **speed up scene and lighting rendering on any project**, and the **boundaries and limits** you should design around on Meta Quest 3.

> **Status:** Documents current implemented behavior (`Assets/Holoforge/`) alongside target Web ↔ Unity architecture (`[Planned]`).

---

## 1. End-to-End Scene Creation Flow (Web → API → Unity)

```mermaid
flowchart LR
  subgraph WEB["Web Authoring (Planned full contract)"]
    CAD[DWG / DXF or manual draw] --> KERNEL["plan-kernel (clipper2 + earcut)"]
    KERNEL --> PLAN["scene.json (rooms, openings, fixtures, materials)"]
    PLAN --> PACK["Export .hfpack (manifest + scene.json + optional GLB/IES)"]
  end
  subgraph SERVER["API & Storage (Partial / Planned)"]
    PACK -.->|Publish [Planned]| API["Project API + Revision DB"]
    GLB["Object GLBs + list.php [Implemented]"] --> STORE["File Storage / CDN"]
  end
  subgraph UNITY["Unity Quest 3 App"]
    PACK -->|Editor menu 14 [Implemented]| IMP["HfpackImporter -> .unity scenes"]
    PACK -.->|Runtime download [Planned]| RT["Encrypted Cache + Runtime Builder"]
    EXT["External GLB/FBX"] -->|Menu 17 / 19 / 20 [Implemented]| IMP2["SiteImporter / ProjectBuilder"]
    STORE -->|ModelStore [Implemented]| CACHE["Local Cache (encrypt [Planned])"]
    IMP & IMP2 --> BUILD["PrepareApk (menu 18) -> Quest APK"]
  end
```

### What the Web side must produce for Unity
See **[17 — Web API & `.hfpack` contract](17-web-api-and-hfpack-contract.md)** for the full 13-column `fixtures.rows` format, the `environment.glb` writer/reader mismatch (`Lxsc.php` vs web exporter), and `apps/api-php/api/v1` endpoints *(under deployment)*.

| Artifact | Format | Key contents required by Unity | Status |
|---|---|---|---|
| `manifest.json` | JSON | `format: "hfpack"`, `version: 1`, `projectId`, `revision`, `units`, file list (`path`, `bytes`, `sha256`), optional server signature | `[Planned]` (not checked yet in Editor) |
| `scene.json` | JSON | `wallThickness`, `vertices` (map id → `[x, z]`), `levels[]` (`height`, `rooms[]` with CCW `ring` + `height` + `name.en`, `openings[]` with `id`, `room`, `edge`, `offset`, `width`, `sill`, `height`, `type`), `fixtures` (`types[]` + `rows[]`) | `[Implemented]` in Editor `HfpackImporter` |
| `environment.glb` | GLB | Optional pre-built textured exterior/interior shell matching plan coordinates | `[Planned]` for runtime `.hfpack` |
| Object catalogue API | JSON + `.glb` | `list.php` returning `[{ name, size }]` (target: add `id`, `version`, `sha256`, `triangles`, `license`, `encrypted`) | `[Implemented]` basic `ModelStore` |
| Photometry files | `.ies` | LM-63 Type C, `TILT=NONE`, referenced by fixture `type` | `[Planned]` |
| State / edit log API | JSON | `baseRevision` + ordered `edits[]` (`target`, `property`, `before`, `after`, `timestamp`, `userId`) | `[Planned]` |

### Coordinate & handedness rules (Web vs Unity)
- **Web (`three.js` / `plan-kernel`):** Right-handed, Y up, metres.
- **Unity:** Left-handed, Y up, metres.
- **Conversion (do in one place only):** negate `Z` (`(x, y, -z)`) and flip triangle winding (`(i0, i2, i1)`).
- **glTF / GLB:** `glTFast` negates `X` on import, so Editor importers (`SiteImporter`, `LargeModelImporter`) rotate imported `.glb`s **180° around Y** to face the viewer starting on `-Z`.

---

## 2. How a Scene Is Created & Rendered in Unity

### Three supported scene pipelines
1. **Multi-scene building (`Building.cs` — standard):**
   - Index `0` = `CorridorTest.unity` (`OVRCameraRig`, `CorridorInteractor`, `BuildingLayout`).
   - Indices `1+` (excluding `Login.unity`) = individual `Place` scenes (`Outside.unity` + each room).
   - Startup loads all places additively, keeps them inactive, extracts live `Walls`/`Floors` materials, finds `Sun` in `Outside`, then activates **only one `Place` at a time**.
   - Door click → hinge swing → black fade → `Building.Stash()` (parents user-added objects/lamps under the leaving `Place`) → deactivate old `Place` → activate target `Place` → recompute `UpdateBounce()` + `Atmosphere.Reflect()`.
2. **Large-site integrated (`SiteLights.cs` inside `Outside.unity`):**
   - Replaces the generated exterior shell with a large GLB/FBX using `Holoforge/SiteLit`.
   - Keeps doors, menu, hands, and day/night from the main project.
   - Replaces per-lamp Unity `Light`s for wall/ceiling lamps with a **3D spatial cell grid** in GPU buffers.
3. **Large-site standalone (`FacadeSystem.cs`):**
   - Single-scene facade testbed (`LargeModels/<name>/CorridorTestScene.unity`) using `Holoforge/FacadeLit` / `FacadeBaked`.

### Frame render order (what actually costs time each frame)
1. **CPU scripts:** `CorridorInteractor` (rays, capsule/ground physics, menu), `ShadowManager` (updates contact shadow transforms; re-sorts shadows every 0.5 s), `SiteLights` (hash check; skips GPU upload if unchanged).
2. **Culling & batching:** Active `Place` only; `RenderMeshInstanced` batches wall/ceiling fixture bodies & glows; SRP Batcher groups shared URP materials (`Palette`).
3. **Shadow pass:** Main directional `Sun` outdoors (or up to **6** spot lights indoors chosen by distance to `Placed` objects — `2048` px atlas, `20` m distance).
4. **Opaque forward+ pass:** Evaluates URP Forward+ light clusters (max **32** visible lights/camera) OR `SiteLit` / `FacadeLit` GPU cell lookup (`8` sources/cell).
5. **Transparent & overlay pass:** Window glass quads, night light shaft cones (`Atmosphere.Shaft`), soft contact shadow sprites, pointer `LineRenderer`s, `TextMesh` signs/menu, fade quad.

---

## 3. How to Increase Scene Rendering Speed (Any Project)

Apply these in order of biggest impact per effort:

1. **Isolate rooms (biggest win):** Keep only the current room active (implemented in `Building.Switch()`). If using open doors/windows later, cap portal visibility depth to **1–2** adjacent rooms.
2. **Cut draw calls aggressively:**
   - Merge static geometry **by material** (never leave thousands of tiny separate cubes/panels). Example: `RealisticEnvironment.Tufts()` merges 2,500 grass blades into **1 mesh / 1 draw call**.
   - Share materials (`Palette.Get()` pattern) so the SRP Batcher keeps state switches low.
   - Enable `enableInstancing = true` for repeated props and fixtures (`ModelStore`, `SiteLights`).
3. **Control triangle count & colliders:**
   - Use **simple colliders** (`BoxCollider` / `CapsuleCollider`) instead of high-poly `MeshCollider`s for furniture and trees (see `Look.Fit()` and `trunkOnly`).
   - Use LODs on hero exterior models and decimate hidden back-faces / interior bolts in Blender before export.
   - Disable shadow casting on small/heavy objects (`ModelStore` auto-disables shadows > **20,000** tris).
4. **Reduce overdraw & transparency cost:**
   - Keep glass panes single-sided thin quads, not thick double-walled refractive meshes.
   - Avoid overlapping large transparent particles, grass alpha-blend cards, or full-screen post-processing (Quest uses tile-based mobile GPUs; alpha-clip cutout is expensive when stacked).
5. **Texture & shader hygiene:**
   - Use **ASTC** compression, mipmaps on, **1024 px** standard / **2048 px** hero only.
   - Keep materials on **URP/Lit**, **URP/Unlit**, or custom lightweight shaders (`SiteLit`, `FacadeLit`). Strip unused shader variants (but keep `Exp2` fog if using outdoor fog).
   - Ensure `GltfShaders` (menu `7`) keeps glTFast shaders in player builds.
6. **Avoid per-frame allocations & scene searches:**
   - Prefer static registries (like `LampMarker.All`) over `FindObjectsByType` in `Update`.
   - Rebuild GPU buffers / meshes / reflection probes **only when dirty** (hash check pattern in `SiteLights`, event-driven `LampMarker.Dirty`, one-time `Atmosphere.Reflect()` on room entry).
7. **On the Web / `.hfpack` export side:**
   - Quantize/deduplicate shared vertices, simplify curved arcs before triangulation, bake repeated identical fixtures as **instances** (transform rows referencing one mesh id), and merge static materials in Blender/glTF-Transform before publishing.

---

## 4. How to Increase Lighting Rendering Speed

| Technique | Why it speeds up Quest 3 | Where used / planned |
|---|---|---|
| **Eliminate Unity `Light`s for dense scenes** | URP Forward+ caps at 32 visible lights/camera; GPU cell lookup handles hundreds of lamps in one shader pass | `SiteLights`, `FacadeSystem` |
| **3D spatial grid binning (`PerCell = 8`)** | Each pixel checks at most the **8 strongest** sources in its cell instead of looping all 1,000 lamps | `SiteLights.Bin()`, `FacadeSystem.Rebuild()` |
| **Cap real-time shadow casters** | Shadow map rendering re-draws scene geometry per light face | `ShadowManager` (`MaxShadowLamps = 6`, sorted by object distance) |
| **Use contact shadow blobs** | Nearly free visual grounding without rendering shadow maps | `ShadowManager` (64×64 sprite quads) |
| **Hash-gated buffer uploads** | Zero CPU/GPU upload cost on frames when no lamp changed | `SiteLights.Refresh()` |
| **Instanced fixture bodies/glows** | Hundreds of fixtures in 1–2 draw calls per colour | `SiteLights.Draw()` |
| **Approximate bounce ambient** | Avoids expensive real-time GI probes | `CorridorInteractor.UpdateBounce()` |
| **Offload static lighting to vertex colours / lightmaps** | Drops fragment lighting math to a single texture/color read | `FacadeBaked` / `SiteLit` `design` toggle; **Gate G2** lightmap baking `[Planned]` |
| **Separate control groups / layers** | Instant dimming without re-baking | `[Planned]` (see [08](08-lighting.md)) |

### Quick rules when lighting a new project
- **≤ 32 lamps in one small room?** Real-time URP spots (`LampMarker`) + `ShadowManager` (6 shadows max) work fine.
- **> 32 lamps or a whole building exterior?** Use **`SiteLights`** (`SiteImporter` menu `19`) with `Holoforge/SiteLit`, **or** bake static lamps into lightmaps/vertex colours and keep only a handful of dynamic lights for moving/interactive fixtures.
- **Never** turn on real-time shadows on all lamps, and **never** tie shadow selection to camera distance (causes popping & wasted GPU spikes).
- Remember: `SiteLights` currently keeps real Unity `Light`s for **Floor** and **Hung** lamps — keep those sparse on large sites, or move them into the GPU buffer if they exceed ~16–20.

---

## 5. Speed Boundaries & Limits Reference (Quest 3 Target: 72 Hz)

> **Frame time budget at 72 Hz:** `13.89 ms` total (aim for **≤ 10–11 ms** average to absorb spikes and thermal throttling; `11.1 ms` at 90 Hz).

### A. Lighting limits
| Metric | Hard limit (current code / engine) | Recommended safe target (72 Hz) | What breaks past the limit |
|---|---|---|---|
| Real-time URP Forward+ visible lights/camera | **32** (incl. main light) | **≤ 20–24** active in view | Extra lights are **dropped**; warning shown > 32 indoors |
| Real-time URP Forward lights/object | 8 (if not Forward+) | Use **Forward+** (set by menu `3`) | Light pop-in across meshes |
| Real-time shadow-casting lamps | `ShadowManager`: **6** | **2–4** soft shadows indoors + 1 Sun outdoors | Shadow atlas contention + heavy CPU/GPU draw pass |
| Additional light shadow atlas | `2048 × 2048` (`ShadowSettings`) | 2048 px, distance ≤ 20 m | Blurry shadows if too many lights share atlas |
| `LampMarker` indoors (`CorridorInteractor`) | `maxLamps = 40` | **≤ 32** | Lights > 32 dropped by URP |
| `SiteLights` / `FacadeSystem` total lamps | **1,000** lamps (**2,000** sources incl. Up/Down) | **50–300** typical; benchmark above 500 | Higher CPU bin time on edit + more `cellBuffer` memory |
| `SiteLights` / `FacadeSystem` sources per grid cell | **8** (`PerCell = 8`) | Keep ≤ 8 overlapping cones per cell | Weakest lamps in crowded cell get culled (`full` counter rises) |
| Spatial grid cell target | ~60,000 cells (`cell >= 2 m`) | Keep bounds tight around building | Huge empty bounds enlarge cell size → more false overlaps |
| `ReflectionProbe` capture | 128 px, scripted on room entry | 1 probe per room, never every frame | Frame hitch if updated per frame |

### B. Object & model limits
| Metric | Current code guard | Recommended safe target (Quest 3) | What breaks past the limit |
|---|---|---|---|
| Triangles per placed object | `ModelStore` shadows off > **20,000**; `(heavy)` warning > **30,000** | **5,000–15,000** (max **30,000** hero) | Rapid GPU vertex cost when duplicated |
| Materials per object | — | **1–2** materials | Each material splits draw calls |
| Total triangles per frame (all visible) | Quest guidance: **1.5 M** | **≤ 500k–1.0 M** for comfortable headroom | Dropped frames below 72 Hz |
| Draw calls per frame | Quest guidance: **< 200** | **≤ 120–160** | CPU submission bottleneck |
| Textures | ASTC, mipmaps | **512–1024 px** props; **2048 px** hero; ≤ 1–2 GB VRAM total | Memory pressure / crashes on Quest |
| Runtime GIF backdrop (`GifReader`) | Max **2048 px**, **120 frames** | ≤ 1024 px, ≤ 30–60 frames | High RAM usage (uncompressed RGBA textures) |
| Colliders on complex GLB | `Look.Fit()` uses 1 `BoxCollider`; `SiteImporter` uses `MeshCollider` | Box/Capsule for movable; simplified mesh for static | Physics CPU spikes on raycasts/overlaps |

### C. Room & building structure limits
| Metric | Current code behavior | Recommended safe target | What breaks past the limit |
|---|---|---|---|
| Rooms per `.unity` project | All places loaded additively at startup | **≤ 20–30** places in RAM (or stream on demand for larger buildings) | Load time + RAM footprint |
| Triangles per room | No hard code cap | **≤ 100,000** triangles | Frame drops in dense rooms |
| Walls / openings per floor | Editor ear clipping (`guard < 500` iterations) | Simple non-overlapping polygon rings, < 500 vertices | Complex/self-intersecting rings may fail triangulation |
| Camera far clip plane | Default indoors; `SiteLights` forces **≥ 600 m** | Match building footprint + margin (don't leave at 5,000 m) | Depth precision artifacts / Z-fighting |
| Scene-level fog (`Exp2`) | `0.022`/`0.012` indoors-sample; `0.004`/`0.002` `SiteLights` | Disable indoors, light `Exp2` outdoors | Washes out distant facades |
| Hung chain length (`HungMeshes`) | Clamped **1–200 links** | Short chains on low ceilings; instanced/simple rod for tall halls | Extra vertex count per chain |
| Runtime `Placed` count | Uncapped | Watch `ShadowManager` if **> 100** `Placed` objects | `FindObjectsByType` every 0.5 s + per-frame blob updates |

### Diagnostic checklist when a project feels slow
1. Check **OVR Metrics Tool**: GPU-bound (fillrate, shaders, overdraw, shadow maps, triangles) vs CPU-bound (draw calls, `FindObjectsByType`, `Rebuild()` binning).
2. Check menu header: `Lamps` count (is it `> 32` indoors?), `FPS`, and `ModelStore.Status` (`heavy` models?).
3. In `FacadeSystem` / `SiteLights`, check `Full` count (cells overflowing 8 lamps — tighten lamp ranges or reduce overlaps).
4. Use **RenderDoc** on Quest to inspect the heaviest pass, draw call count, and overdraw.
