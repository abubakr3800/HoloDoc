# 07 — World: rooms, doors, windows, exterior

## Current implementation: one `.unity` scene per place
Today the Quest app uses a **multi-scene additive architecture** orchestrated by `Building.cs`, `Place.cs`, and `Door.cs`:
- Build Settings index `0` is the project's main `CorridorTest.unity` (rig, `CorridorInteractor`, optional `BuildingLayout`).
- Build Settings indices `1+` (excluding `Login.unity`) are individual **place** scenes (`Outside.unity`, plus every room scene).
- At startup `Building.Open()` loads all place scenes additively, deactivates them, locates `Walls` and `Floors` materials so the headset menu can repaint/retexture them live, finds the directional `Sun` in `Outside`, applies `BuildingLayout.eyeOffset`, and enters `Outside` at its `Start` child transform.
- Only **one place is active at a time**. Entering a `Door` triggers a hinge swing animation, black fade quad transition, `Building.Stash()` (parenting newly placed lamps and objects under the place you are leaving so they persist during the session), and `Switch()` to the target place.

### Component roles
| Component | Purpose |
|---|---|
| `Place` | Defines room/site walking bounds (`halfWidth`, `length`, `height`, `back`) with a green Scene-view Gizmo box. |
| `Door` | Lives on the `Door ...` root (use menu `10` to tidy legacy scenes). Stores `target` scene name, `arrivalPoint` (e.g. `Door X (id)/Arrive` or `Arrive from Y`), fallback `spawn`, and `yaw`. Custom `DoorEditor` provides dropdowns for scenes & arrival points. |
| `BuildingLayout` | Optional component in `CorridorTest.unity` storing `eyeOffset` (`-0.6` to `1.0` m). |
| `SurfaceMarker` | Tags `Floor`, `Ceiling`, or `Wall`. `byNormal = true` derives surface kind from hit normal (`normal.y > 0.7` = Floor, `< -0.7` = Ceiling, else Wall) for single-mesh 3D models. |
| `Solid` | Blocks player capsule movement regardless of `SurfaceKind`. Used on door panels, window glass, and tree trunk colliders. |

## Three ways to create a world today

### 1. Sample 2-floor building (menu `8`)
- `BuildingScenes` (`BuildingCapture.cs`) calls `Building.CreateForEditor()` to generate `Outside`, `Ground hall`, `Upper hall`, `Living room`, `Office`, `Bedroom`, and `Studio`, creates `Arrive from ...` points, saves shared `Walls`/`Floors` materials to `Assets/Holoforge/Scenes/Materials/`, and writes `.unity` files to `Assets/Holoforge/Scenes/`.
- **Menu `13` (`RealisticEnvironment`)** upgrades the sample building with procedural 512×512 PBR Grass/Road/Plaster textures, normal relief on `Walls`/`Floors`, `Exp2` fog stripping settings, and a single-mesh 2,500-tuft grass patch (7,500 triangles, 1 draw call).

### 2. Import from `.hfpack` (menu `14` & `15`)
`HfpackImporter.cs` reads a `.hfpack` zip (`scene.json`) directly in the Editor and builds an isolated project under `Assets/Holoforge/Projects/<name>/`:
- Copies the active `CorridorTest.unity` into the project folder so the template stays untouched.
- **Handedness conversion:** plan Z is negated (`new Vector3(x, 0, -z)`), and triangle winding is flipped to match the requested facing normal.
- Generates **ear-clipped polygon floors and ceilings**, cut walls with openings (`Wall()`), and glass window panes (`Solid` + translucent material).
- Generates an **`Outside.unity` shell** placing exterior walls and top-level roofs at their true multi-floor elevations.
- Links interior and ground-floor exterior doors bidirectionally, automatically adds **Stairs up / Stairs down** doors on the widest free wall per level (preferring rooms named `Corridor` or `Lobby`), and spawns ceiling/pendant `LampMarker`s (including `drop` and `yaw`).
- **Menu `15`** moves `Outside`'s `Start` marker 3 m in front of the selected door.

### 3. Build from 3D models with `ProjectBuilder` (menu `20`) & `SiteImporter` (menu `19`)
- **`ProjectBuilder`** (`EditorWindow`): creates a new project folder under `Assets/Holoforge/Projects/<name>/`, copies `CorridorTest.unity`, embeds the chosen GLB/FBX into `Outside.unity` via `SiteImporter.Put()`, lets you open any scene, add **box rooms** or **3D-model rooms** (with automatic `byNormal` `SurfaceMarker` and ceiling raycast height detection), and **link bidirectional doors** (with child `Arrive` transforms that move with the door) straight from the Scene view pivot.
- **`SiteImporter`** (menu `19`): replaces `Outside`'s generated `Shell` with a large GLB/FBX using `Holoforge/SiteLit`, attaches `SiteLights`, detects vertex-colour baked lighting, optionally loads lamp CSV layouts from `Resources/Facade/<name>.csv` (or the built-in `Arabian` layout for 72×48 m buildings), and aligns `Door`s and `Start` (honouring a child named `"Door"` if present).

## Per-project scene management
- **`ProjectScenes.cs`** (`[InitializeOnLoad]`) saves a `<main>.scenes.txt` next to each project's `CorridorTest.unity` and automatically restores `EditorBuildSettings.scenes` whenever you open that project's main scene.
- **Menu `16`** wraps legacy project folders with a `CorridorTest.unity` + `.scenes.txt`.
- **Menu `18` (`PrepareApk.cs`)** populates Build Settings with **only** the open project's `CorridorTest.unity`, its room scenes, and the shared `Login.unity` (or single scene + `Login.unity` for `FacadeSystem`).

## Exterior & atmosphere
- Procedural `Sky.mat` (`Skybox/Procedural`, created by menu `6`), directional `Sun` in `Outside`, day/night toggle (`Look.Night` + `Building.ApplyDaylight()`) updating sun intensity/colour, sky exposure, `Building.OutdoorAmbient`, fog, and outdoor floor-lamp light shafts.
- `Atmosphere.cs` adds exponential squared fog outdoors (`0.022` night / `0.012` day; overridden by `SiteLights` to `0.004` / `0.002` for large sites) and renders a `128` px scripted `ReflectionProbe` once on entering each place.

## Planned evolution: runtime `.hfpack` & portal visibility
- **Gate G1 (`plan-kernel` on device):** `KernelHost.cs` + `KernelBenchmark.cs` are implemented to benchmark `plan-kernel.js` inside QuickJS on Quest 3 (`boot`, `build`, `transfer`, `mesh` ms for 3 and 30 rooms). Fallback: port needed functions to pure C# with `WallCutter`.
- **Handedness note:** Holoforge/three.js is right-handed, Unity left-handed (`Z` negated, triangle winding reversed). glTFast negates `X`, so GLB content placed into kernel geometry needs a 180° Y turn (and `SiteImporter` / `LargeModelImporter` rotate imported `.glb`s 180° around Y to face the `-Z` viewer).
- **Portals (planned):** future runtime rooms may keep up to 2 adjacent rooms active across open/glass doors using `Visibility.Rooms` instead of fading between single active scenes.
- **Schema additions (planned):** door kind (`solid` vs `glass`), glass transmission, explicit entrance door, and exterior facade metadata.
