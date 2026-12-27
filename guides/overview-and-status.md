# Current System Status & Rebuild Plan

**Short Circuit Company · Meta Quest 3 · Documentation Date: 26 December 2026**

*English structured edition of [HOLOFORGE_QUEST_DOCUMENTATION.md](../../HOLOFORGE_QUEST_DOCUMENTATION.md), preserving all implementation details, exact package versions, benchmarks, lamp tables, troubleshooting items, technical debt, and the rebuild roadmap.*

---

## 1. Concept & Current Status

**The web app (Holoforge) is the authoring tool; the headset app is the review and editing tool.** The app is offline-first: a project is downloaded once and runs locally.

| Area | Status |
|---|---|
| Quest 3 build, locomotion, hands & controllers | Tested on headset |
| Menu and fixture types | Tested |
| Account center login via `token.php` | Tested and working |
| Updated gravity, shadows, animated intro (v4) | Integrated; no detailed headset verification yet |
| Two-story building with doors and windows | Tested and working |
| v5: floor fixtures, collision, jump, sky, floors, external models | **Not tested yet** |
| Running `plan-kernel` on headset (PuerTS) | Code written; tested on QuickJS on PC only |
| Opening `.hfpack` inside the app | **Not implemented** |
| Saving edits, uploading edits, project download codes | **Not implemented** |
| Real IES, lightmaps, portals (seeing adjacent rooms), MR | **Not implemented** |

> **Important Notice:** Current lighting is **visual-only and not photometric**. Intensity and beam angles are tuned by eye, and bounce light is an approximation. Do **not** use it for lighting design decisions or present it to clients as calculated illuminance.

---

## 2. System Architecture

```mermaid
flowchart LR
  DWG[DWG / DXF] --> WEB[Holoforge Web<br/>plan-kernel + three.js]
  WEB -->|save| API[PHP / Laravel API + MySQL]
  WEB -->|export| PACK[.hfpack]
  PACK -. planned .-> QUEST[Quest App<br/>Unity 6.3 URP]
  QUEST -->|browser OAuth| IDP[Account Center]
  QUEST -->|code / refresh| PROXY[token.php] --> IDP
```

---

## 3. Environment & Installed Versions

### 3.1 Tools

| Tool | Version | Purpose |
|---|---|---|
| Unity Editor | **6.3 LTS (6000.3.31f1)** | With Android Build Support, OpenJDK, SDK/NDK |
| Node.js | 22 | Web app and bundling `plan-kernel` |
| Meta XR Simulator | v210 | Testing without a headset (does not measure performance) |
| Meta Quest Developer Hub / adb | — | Installation and logs |
| PHP + cURL | 8.1+ | API and token proxy |
| MySQL / MariaDB | — | Database |
| Blender | 4.5 LTS | Server-side GLB → FBX conversion and model cleanup |
| ODA File Converter | — | DWG → DXF conversion |

### 3.2 Unity Packages

| Package | Package ID | Version | Source | Used In |
|---|---|---|---|---|
| Universal RP | `com.unity.render-pipelines.universal` | 17.3.0 | Template | All rendering and lighting |
| XR Plug-in Management | `com.unity.xr.management` | 4.7.0 | Registry | XR startup |
| OpenXR | `com.unity.xr.openxr` | Bundled with Unity | Registry | Headset runtime |
| Unity OpenXR: Meta | `com.unity.xr.meta-openxr` | 2.7.1 | Registry | Future MR support |
| Meta XR All-in-One SDK | `com.meta.xr.sdk.all` | 210.0.0 | Asset Store | `OVRCameraRig`, `OVRInput`, `OVRHand`, Building Blocks |
| Meta XR Core / Interaction / MRUK | Inside All-in-One | 210.0.0 | — | Currently using **Core only** |
| Input System | `com.unity.inputsystem` | — | Registry | Editor testing |
| glTFast | `com.unity.cloud.gltfast` | 6.22.0 | By name | GLB import (Editor currently) |
| Newtonsoft JSON | `com.unity.nuget.newtonsoft-json` | — | By name | Login and kernel |
| Burst / Collections / Mathematics | `com.unity.burst`, ... | — | Registry | Installed for lighting; **not used yet** |
| PuerTS Core + QuickJS | `com.tencent.puerts.core`, `.quickjs` | 3.0.4 | GitHub release tarball | Running `plan-kernel` |
| Holoforge Importer | `com.sc.holoforge-importer` | 0.1.0 | Local | Importing `.hfpack` in Editor only |
| RTLTMPro | — | — | GitHub | Proposed for Arabic; **not used yet** |

XR Interaction Toolkit is not used (one interaction system is enough), and HDRP is not used (unsuitable for Quest).

### 3.3 Web & Server Libraries

| Part | Libraries |
|---|---|
| `packages/plan-kernel` | `clipper2-js ^1.2.4`, `earcut 3.0.2`; dev: `typescript`, `vitest`, `fast-check` |
| `apps/web` | `three 0.187.0` (includes `fflate`), `immer 11.2.9`, `vite 8.3.6`, `vitest`, `typescript ^5.9` |
| `apps/api-php` | Plain PHP (no Composer), MySQL |
| `apps/api` | Laravel 12, Sanctum, Horizon, `opis/json-schema`, Tinker |
| `workers/blender-convert` | Python 3.12, Flask, Gunicorn, Blender 4.5 |
| `workers/dwg-convert` | Python (Flask blueprint) + ODA File Converter, hosted on Railway |

---

## 4. Holoforge Web System

### 4.1 `plan-kernel` — Core Engine

Browser-independent TypeScript modules:
`model`, `plan`, `edit`, `rooms`, `walls`, `openings`, `stairs`, `levels`, `building`, `mesh`, `fixtures`, `ies`, `materials`, `reflectance`, `environment`, `walk`, `models`, `graph`, `geometry/`.

### 4.2 Data Model (`holoforge.environment/1`)

- Units are metres; floor plan lies on X/Z, height is Y.
- Shared `vertices`; each `Room.ring` defines the inner boundary counter-clockwise.
- `Level`: `rooms`, `openings` (`door` / `window`: width, height, sill, hinge, swing direction), `stairs` (`straight` / `L` / `U`), `props`.
- `Plan`: `wallThickness`, `materials`, `fixtures` (numeric rows grouped by type), `ies`, `models` (GLB as data URL), `environment` (sky, sun, time), `player`, `start`.
- **Missing:** glass door type and transmission ratio. Currently only `door` and `window` exist.

### 4.3 `.hfpack` Package Format

ZIP archive containing:

| File | Contents |
|---|---|
| `manifest.json` | `format: hfpack`, `version: 1`, `units: m`, plus byte size and SHA-256 hash per file |
| `scene.json` | Complete `Plan` (including IES profiles and embedded models) |
| `environment.glb` | Geometry with `KHR_lights_punctual` lights |

Generated in the browser (`apps/web/src/export/hfpack.ts`) and downloaded locally. **No server upload exists yet.** The GLB is merged per level by material, so it cannot separate individual rooms; per-room splitting must happen in `mesh.ts` or by rebuilding from `scene.json` on the headset.

### 4.4 Web API Endpoints

`/capabilities`, `/auth/login`, `/auth/logout`, `/me`, `/workspaces`, `/workspaces/{id}/builder-projects`, `/builder-projects/{id}` (`GET` with `ETag`, `PUT` with `base` revision), `/duplicate`, `/revisions`, `/convert/dwg`.
Reference document: `docs/API_BUILDER.md`.

---

## 5. From DWG to Headset

Current building assets are **exterior facades only (image textures) with no interiors**, so Holoforge bridges the gap:

1. Import DWG (ODA to DXF, or the CAD service on Railway).
2. Construct rooms, doors, and windows (`roomsFromLines`, `doorsFromArcs`, `healGaps`, `shareWalls`).
3. Place fixtures, attach IES profiles, and assign materials.
4. Export `.hfpack`.
5. *(Required)* Build each room as a runtime scene and link them through doors.
6. Exterior facade: map the building photo as a texture onto a simple box matching the footprint, or use a lightweight GLB. Link the entrance door to the starting room.

**Web Checklist Before Rebuilding:**

- [ ] Successfully export a real project from DWG to `.hfpack`.
- [ ] Verify dimensions and door placements between adjacent rooms.
- [ ] Add glass door properties.
- [ ] Define the entrance door and attach the exterior facade.
- [ ] Add a **Publish** button to upload the pack to the server.

---

## 6. Unity Setup from Scratch (Current Prototype Sequence)

1. New **Unity 6.3 LTS** project using **3D URP** template.
2. Install Unity packages (or copy `Editor/HoloforgeSetup.cs` and run **Holoforge > 1**).
3. **Build Profiles > Meta Quest > Switch Platform**, then run **Holoforge > 2** (IL2CPP, ARM64, Linear, Vulkan, ASTC).
4. Install Meta XR All-in-One, then PuerTS: **`core` first, then `quickjs`** using release `.tar.gz` assets (not Source code).
5. XR Plug-in Management: enable OpenXR for Android and Standalone. Run **Meta > Tools > Project Setup Tool > Fix All**.
6. Run **Holoforge > 3 - Build corridor test scene** (creates `CorridorTest` and adds the rig).
7. Building Blocks: add **Hand Tracking** and **Controller Tracking**.
8. `OVRManager`: **Quest Features > Hand Tracking Support = Controllers And Hands**, **Tracking Origin = Floor Level**.
9. Run **Holoforge > 5** (shadows) and **Holoforge > 6** (sky & folders).
10. In `Assets/Settings/Mobile_Renderer`, disable **On Tile Post Process**.
11. Player Settings: Package Name `com.shortcircuit.holoforgexr`.
12. Before first build: **Tools > Generate il2cpp > Reflection Mode** (required for PuerTS).

---

## 7. Application Components (Current Prototype)

### 7.1 File Structure

```text
Assets/Holoforge/
  Editor/    HoloforgeSetup, CorridorSceneBuilder, DeepLinkManifest, ShadowSettings, SkySetup
  Runtime/
    Auth/      OidcAuth, AuthGate, IntroBackdrop
    Corridor/  CorridorInteractor, CorridorMenu, LampMarker, SurfaceMarker,
               ShadowManager, Building, Look
    KernelHost, KernelBenchmark
  Resources/   plan-kernel.js.txt, hf-bridge.js.txt, Sky.mat, sc-logo.png, Floors/, Objects/
```

### 7.2 `plan-kernel` on Headset — *PuerTS, Newtonsoft*

- Bundle command:
  ```bash
  npx esbuild packages/plan-kernel/src/index.ts --bundle --format=iife --global-name=HF --outfile=plan-kernel.js.txt
  ```
- `KernelHost` runs QuickJS and exchanges **strings only**. `hf-bridge.js` builds sample plans and calls `buildLevelMeshes`.
- `KernelBenchmark` converts handedness: negates Z and reverses triangle winding (right-handed → left-handed).
- **PC benchmark timings:** 3 rooms = **8 ms** build / **4 ms** JSON; 30 rooms = **102 ms** build / **32 ms** JSON. **Not yet measured on headset.**
- Note: glTFast negates X instead of Z, so combining GLB content with kernel geometry requires a 180° Y rotation.

### 7.3 Interaction & Locomotion — *OVRCameraRig, OVRInput, OVRHand, Physics*

`CorridorInteractor` casts a ray from each hand or controller using `Physics.Raycast`.

| Input | Action |
|---|---|
| Trigger / Index pinch | Active tool (add, delete, open door, teleport on floor) |
| Grip / Middle pinch | Grab and drag lamp or object |
| Joystick while holding object | Up/Down: distance, Left/Right: scale |
| Left joystick | Walk at **1.8 m/s** |
| Right joystick | Snap turn **30°** |
| A | Jump (v5) |
| B, Y, or Menu button | Toggle menu |

`SurfaceMarker` tags `Floor` / `Ceiling` / `Wall`. Bounds are configured per area via `SetArea`.
**Collision (v5):** `OverlapCapsule` prevents walking into objects and lamp poles. Walls use numeric bounds (`Clamp`).

### 7.4 Fixtures (`LampMarker`) — *URP Spot Light*

`LampMarker` constructs geometry and lights from the `Types` table:

| Type | Mount | Outer / Inner Angle | Intensity | Range |
|---|---|---|---|---|
| Downlight | Ceiling | 140° / 20° | 9 | 6 |
| Spot | Ceiling | 45° / 25° | 18 | 6 |
| Panel | Ceiling | 165° / 30° | 6 | 5 |
| Up/Down | Wall (dual beam) | 70° / 30° | 7 | 4 |
| Sconce | Wall | 110° / 40° | 7 | 4 |
| Washer | Wall | 150° / 60° | 8 | 4 |
| Bollard | Floor | 160° / 60° | 5 | 4 |
| Pole | Floor | 140° / 50° | 40 | 9 |

- **CCT presets:** `3000K` / `4000K` / `6500K` (approximate RGB). Global dimming range: **20% to 200%**.
- The glowing lamp disc uses an **Unlit** material (emission on URP Lit was being stripped).
- `Palette` shares material instances.
- **Limits:** 40 lamps max in the prototype; mobile URP renders up to **32** visible lights per frame.

**Adding a fixture in Unity:** Inside `Hall` or `Room` in `Building.cs`, call `Lamp(t, x, z);`. To add a new type, add a row to `Types` and a button in `CorridorMenu` (note that the type index controls mounting: `>= 6` means floor-mounted).

### 7.5 Bounce Light Approximation (Ambient)

```text
ambient = 0.012 × Σ(lampColor × lampWeight) × dim × wallReflectance + outdoorLight
```

Recalculated only when lighting state changes.

### 7.6 Shadows — *URP Shadows, SpriteRenderer*

- Real-time shadows enabled on the **6** lamps closest to **objects** (not the camera, preventing popping as the user moves).
- Soft contact shadow sprite placed beneath each object.
- `ShadowSettings` enables additional light shadows with a **2048** atlas.
- Lower `MaxShadowLamps` to **3** if frame rate drops.

### 7.7 Objects

`Placed` inside `CorridorMenu.cs` spawns primitive furniture: `Sofa`, `Table`, `Chair`, `Plant`, `Cabinet`, `Column` (pivot at base).
Manual gravity (no `Rigidbody`): snaps down to the nearest object below or the floor.
Edit options: `Bigger`, `Smaller`, `Rotate`, `Raise`, `Lower`, `Gravity`.

**External models (v5):** GLB or prefab placed in `Resources/Objects/` (accessed via the **My models** button). Assets named `Car` appear outdoors. Target **< 30,000 triangles** and **1024 px textures**. Addable **before build time only**.

### 7.8 Menu

Built with cube buttons and `TextMesh` (no Canvas).
- **Tabs:** `Lamps`, `Objects`, `Edit`, `Room`.
- **Footer:** `Delete`, `Follow`, `Close`.
- **Follow mode** tracks head yaw only after a **40°** dead zone; **Fixed** mode stays anchored in place.

### 7.9 Building & Runtime Scenes — *SceneManager*

`Building` procedurally creates at runtime: `Outside`, `Ground hall`, `Upper hall`, `Living room`, `Office`, `Bedroom`, `Studio`.
- Each space is its own **runtime scene** (`SceneManager.CreateScene`); only one is active at a time.
- All rooms are constructed at `y = 0`; the upper floor illusion lowers the exterior window view by **3.2 m**.
- `Door`: opens, fades, and transitions the player.
- User additions move with the room scene, **but are lost on app exit**.
- Glass: transparent quad using `Sprites/Default`. Exterior view uses Unlit materials.

> **Note:** Separate scenes do not isolate light on their own; isolation works here because inactive rooms are disabled. Seeing adjacent rooms requires **portals** (two active rooms + Rendering Layers or per-room lightmaps).

### 7.10 Appearance (`Look`)

Procedural floor textures: `Wood`, `Tile`, `Marble`, `Carpet`, plus grass and asphalt, and custom textures from `Resources/Floors/`.
Sky uses `Skybox/Procedural` from `Sky.mat` with a `Day / Night` toggle.

### 7.11 Brand Colors & Typography

- **Colors:** Red `#eb1b26`, Black `#000000`, Grey `#cccccc`, Dark background `#0a0a0a`.
- **Fonts:** `Anton` (headings), `Poppins` (body), `IBM Plex Sans Arabic` (Arabic). Loaded from `Resources` when present.

### 7.12 Optional Helper Tools

`ScreenLog.cs` (displays latest runtime error in headset) and `DesktopTest.cs` (mouse look/movement in Editor) were shared in chat notes and are not bundled inside the source package.

---

## 8. Authentication & Server — *UnityWebRequest, Newtonsoft, PHP cURL*

**Authorization Code + PKCE via system browser:**

1. Splash screen (`sc-logo.png` with `IntroBackdrop`).
2. `AuthGate` hides the scene and shows `LOGIN`.
3. `Application.OpenURL` opens the account center.
4. Redirect returns to `holoforgexr://callback` (`DeepLinkManifest` registers the Android intent filter).
5. App validates `state`, `nonce`, `aud`, and `iss`.
6. Code/token exchange goes through `https://shortcircuit.company/holologin/token.php`, which attaches the client secret server-side.
7. Stores the refresh token; allows offline launch; signs out on `invalid_grant` or explicit Logout.

- **Client config:** redirect `holoforgexr://callback`, post-logout `holoforgexr://logout`, scopes `openid profile email offline_access`.
- **In `OidcAuth.cs`:** `Issuer`, `ClientId`, `TokenProxy`.
- **On server:** `holoforge-auth.php` lives **outside** web root; never commit to Git or include in APKs.

**Security Improvements Required Before Distribution:**

- Encrypt refresh tokens with **Android Keystore**.
- Add rate limiting on `token.php`.
- Verify `S256` is listed in `code_challenge_methods_supported`.
- Strip `.env` files from any shared project ZIP archive, and rotate secrets if exposed.

---

## 9. Build & Installation

1. Press `Ctrl+S` and verify `CorridorTest` is in the Scene List.
2. **Build** the APK outside `Assets/`.
3. Install via `adb install -r app.apk` over USB, a Quest file manager, or a Meta release channel for distribution.
4. Profile with **OVR Metrics Tool**. Targets: **72 Hz**, **< 200 draw calls**, **< 1.5M triangles**.
5. Simulator FPS numbers do not reflect actual Quest hardware performance.

---

## 10. Troubleshooting Log

| Problem | Cause & Solution |
|---|---|
| `Newtonsoft` / `Puerts` not found | Packages were not installed before copying `Runtime` scripts |
| PuerTS `invalid dependencies` | Source archive used; install from GitHub **releases** tarballs |
| `quickjs: core not found` | Install `core` before `quickjs` |
| `Puerts_il2cpp.cpp not found` | Run **Tools > Generate il2cpp > Reflection Mode** |
| `adb` not recognized | Located at `PlaybackEngines/AndroidPlayer/SDK/platform-tools` |
| Hands not visible | Missing Building Blocks (Hand Tracking / Controller Tracking) |
| Play mode cannot move | Meta XR Simulator is not enabled |
| Black ceiling | Missing bounce light; ambient calculation was added |
| Lamp disc appears unlit | Switch material to **Unlit** |
| Floating objects | Colliders out of sync; call `Physics.SyncTransforms` and ignore self-colliders |
| On-Tile post processing error | Disable the Renderer Feature in `Mobile_Renderer` |
| Rebuilding scene deletes hands | Re-add the Building Blocks |

---

## 11. Known Technical Debt (Current Prototype)

- Prototype naming: `Corridor*` names are now misleading, and `Placed` lives inside the menu script.
- The building layout is hardcoded instead of data-driven.
- `FindObjectsByType` is called repeatedly in multiple scripts.
- No save system, no undo, and no automated Unity tests.
- Menu is English-only with no paging or scrolling.
- Single wall material shared across the entire building.
- No in-app file uploading/downloading.

---

## 12. Rebuild Plan

### 12.1 Requirements: Current vs. Target

| Requirement | Current Prototype | Rebuild Target |
|---|---|---|
| Rooms from Holoforge | Hardcoded building | Generated from `scene.json` |
| One scene per room | Present | Generated per `Room` |
| Transparent windows | Static view | Real exterior shell around building |
| Full editing like web | Lamps & objects | Rooms, doors, stairs via `plan-kernel` |
| IES profiles | No | Spot cookies, then lightmaps |
| Add fixtures / GLB post-build | No | Download from server & cache locally |
| Projects per profile + cache | No | Loaded after login |
| Single-use download code + edit upload | No | Device token, patches, revision, web approval |
| MR & tabletop mode | No | Later phase |
| Arabic UI | No | RTL shaping |

### 12.2 Proposed Folder Structure

```text
Assets/Holoforge/
  Core/      Bootstrap, AppState, Save
  Data/      HfPackReader, PlanModel
  Kernel/    PuerTS bridge
  World/     RoomBuilder, Door, Portal, Exterior
  Lighting/  FixtureCatalog (ScriptableObject), IES, Bake, Shadows
  Objects/   Catalog, Placement, Physics
  Editing/   Commands + Undo
  XR/        Input, Locomotion, Pointer
  UI/        Menu (pages), Toasts
  Auth/  Net/
Scenes: Core (static) + rooms generated at runtime
```

**Guiding Rules:** Data is the single source of truth; every change is a command (for undo, save, and upload); never call `FindObjectsByType` per frame; illumination never depends on camera distance.

### 12.3 Rebuild Phases

| # | Phase | Acceptance Criteria |
|---|---|---|
| 0 | Project setup & Core | Empty APK at 72 Hz with hands and controllers |
| 1 | `plan-kernel` decision | Acceptable timings on headset; otherwise port to C# |
| 2 | `.hfpack` reader + room builder | Dimensions and orientations match web |
| 3 | Doors, scenes & portals | No light leaks; smooth transitions |
| 4 | Save & undo | Edits survive app restart |
| 5 | Fixture catalogue + IES | Validated against DIALux in a reference room |
| 6 | Server object catalogue | GLB loads with materials without rebuilding APK |
| 7 | Login, projects & cache | Works offline after initial download |
| 8 | Upload edits | Conflicts surface cleanly instead of overwriting |
| 9 | Optimization on largest project | Meets Section 9 budgets |

**Start with Phases 1 and 5 as focused spikes**, as they represent the two highest risks: kernel performance and photometric accuracy.

### 12.4 Open Decisions Required

1. Largest expected project: how many floors, rooms, and fixtures?
2. Is the goal visual preview only, or reliable lux values?
3. Distribution method: internal sideload or Meta release channel?
4. Who uploads models/IES files and approves uploaded edits?
