# 06 — Unity C# layer

This document is divided into:
- **Part A — Implemented Unity C# Layer (`Assets/Holoforge/` & `Assets/Editor/`)**: the live code currently powering the Quest app and Editor pipeline.
- **Part B — Planned Reference Scripts (`src/Unity/` & `src/Server/`)**: early design references kept for future migration to a pure-data runtime loader (`RoomBuilder`, `SceneRouter`, `FixtureLight`, `Pointers`, `SaveStore`).

---

## Part A — Implemented Unity C# Layer

### Runtime Lifecycle
```mermaid
flowchart TD
  LOAD[App launches main CorridorTest.unity] --> AUTH["AuthGate [RuntimeInitializeOnLoadMethod]"]
  LOAD --> SHAD["ShadowManager [RuntimeInitializeOnLoadMethod]"]
  LOAD --> BLD["Building [RuntimeInitializeOnLoadMethod]"]
  AUTH --> HID[Hide active roots + save camera clear flags]
  HID --> LOGSCN["Load Login.unity additively (if present) or build fallback panel"]
  LOGSCN --> OIDC["Intro 3.5s -> OidcAuth.Callback + Refresh"]
  OIDC -->|Logged in / Editor Skip| SHOW[Restore roots + camera flags]
  SHOW --> OPEN["Building.Open(): load Build Settings scenes index 1+ (except Login), or Generate()"]
  OPEN --> OUTSIDE["Switch to Outside (at Start transform)"]
  OUTSIDE --> LOOP["Frame loop: CorridorInteractor + CorridorMenu + ShadowManager + SiteLights (when Outside has large model)"]
  LOOP -->|Trigger on Door| FADE["Building.Enter(door): hinge swing -> fade -> Stash() -> Switch(target)"]
```

*(Note: standalone `FacadeSystem` scenes created by menu 17 skip `Building` and run their own self-contained `Update()` loop.)*

### Runtime Scripts (`Assets/Holoforge/Runtime/`)

| Folder / File | Class(es) | Key Responsibilities & Notable Details |
|---|---|---|
| `KernelHost.cs` | `KernelHost` | Wraps PuerTS `BackendQuickJS`; loads `Resources/plan-kernel.js` & `hf-bridge.js`; exposes `Call(expr)` over string boundary. |
| `KernelBenchmark.cs` | `KernelBenchmark` | Gate G1 harness: `sample()` (3 rooms) or `grid(6, 5)` (30 rooms); flips Z and triangle winding; logs & shows `boot`/`build`/`transfer`/`mesh` ms. |
| `Auth/AuthGate.cs` | `AuthGate` | Auto-bootstraps via `[RuntimeInitializeOnLoadMethod]`; hides scene roots (except `Login`, `OVRCameraRig`, `ScreenLog`); runs 3.5 s logo splash; drives `LoginButton` / Editor-only `SkipButton` with right controller or hand ray; handles `Application.deepLinkActivated` and `Logout()`. |
| `Auth/OidcAuth.cs` | `OidcAuth` | OAuth 2.0 Authorization Code + PKCE (`S256`); discovers `.well-known/openid-configuration`; checks `state`, `aud`, `iss`, `nonce`; stores session in `PlayerPrefs`; refreshes offline-safely (clears only on `invalid_grant`); revokes & opens `end_session_endpoint` on logout. |
| `Auth/IntroBackdrop.cs` | `IntroBackdrop` | `[ExecuteAlways]` animated spinning rings behind logo; optional static image, animated GIF (decoded via `GifReader`), or 360° equirectangular image/GIF/video sphere (`VideoPlayer` to `2048x1024` `RenderTexture`, `turn360`). |
| `Auth/GifReader.cs` | `GifReader` | Zero-Unity pure C# GIF/LZW decoder returning RGBA frames + frame durations (max 2048 px, 120 frames). |
| `Corridor/Building.cs` | `Building` | Auto-bootstraps; loads additive place scenes from Build Settings (skipping `Login`) or generates 2-floor sample building; creates live `Walls`/`Floors` material instances; applies `BuildingLayout.eyeOffset`; manages `Sky.mat`, `Sun`, `ApplyDaylight()`; handles `Enter(door)` hinge swing + fade + `Stash()` + `Switch()`. |
| `Corridor/BuildingLayout.cs` | `BuildingLayout` | Holds `eyeOffset` (`-0.6` to `1.0` m) applied to `rig.trackingSpace.localPosition.y`. |
| `Corridor/Place.cs` | `Place` | Defines room/site walking bounds (`halfWidth`, `length`, `height`, `back`) and draws a green wireframe Gizmo in Scene view. |
| `Corridor/Door.cs` | `Door` | Links to target scene (`target`), optional child/root `arrivalPoint`, fallback `spawn` + `yaw`. |
| `Corridor/Solid.cs` | `Solid` | Empty marker component: any collider with `Solid` stops walking in `CorridorInteractor.Blocked()`. |
| `Corridor/SurfaceMarker.cs` | `SurfaceMarker` | Tags colliders as `Floor`, `Ceiling`, or `Wall`. When `byNormal` is true, classifies single-mesh models via `normal.y > 0.7` (Floor) / `< -0.7` (Ceiling) / else Wall. |
| `Corridor/LampMarker.cs` | `LampMarker`, `Palette` | Defines **12 lamp types** (`0–11`), **6 colours** (`3000K`, `4000K`, `6500K`, `Red`, `Green`, `Blue`), `brightness`, `reach`, `drop`, `yaw`, global `Dim`. Builds procedural bodies/lights or defers wall/ceiling bodies+lighting to `SiteLights.Current`. `Emitters()` returns exact world emitter poses. `Palette` caches URP Lit/Unlit materials and provides `Kill()` / `Part()`. |
| `Corridor/HungMeshes.cs` | `HungMeshes` | Cached procedural double-sided `Shade(radius, height, highbay)` and oval-linked `Chain(length)` meshes (up to 200 links) for suspended lamps (`Dome`, `High bay`). |
| `Corridor/CorridorInteractor.cs` | `CorridorInteractor` | Dual-side (`LTouch`/`RTouch` + `OVRHand`) ray & scaled dot pointers, locomotion (`1.8` m/s indoors, `4` m/s site), 30° snap turn, jump (`A`), `GroundHeight()` sphere cast, `Blocked()` capsule test, teleport, near-grab (`0.12` m) & far-grab, stick distance/size/chain-drop editing, menu drag/scroll delegation, `UpdateBounce()` ambient approximation, >32 lamp warning. |
| `Corridor/CorridorMenu.cs` | `CorridorMenu`, `Tool` | World-space 5-page menu (`Lamps`, `Objects`, `Edit`, `Room`, `Models`), scrollable rows (`VisibleRows = 4`) + scrollbar + thumbstick scroll, Follow (40° dead zone) / Fixed drag mode, corner resize handle saved in `PlayerPrefs["menuScale"]`, live status header. |
| `Corridor/Placed.cs` | `Placed` | Marks user-placeable objects; builds 6 primitive kinds (`Sofa`, `Table`, `Chair`, `Plant`, `Cabinet`, `Column`); `gravity` raycast ignoring own colliders with `Physics.SyncTransforms()`; `KeepInside()` wall clamping; `castShadows`; `trunkOnly` + `trunkRadius` thin collider mode. |
| `Corridor/Look.cs` | `Look` | Procedural 256×256 textures (`Wood`, `Tile`, `Marble`, `Grass`, `Asphalt`, carpet fallback); `NextCustomFloor()` from `Resources/Floors`; `Spawn()` and `Fit()` computing combined bounds and single `Bounds` `BoxCollider`. |
| `Corridor/ModelStore.cs` | `ModelStore` | Downloads GLBs from `https://shortcircuit.company/holologin/models/` via `list.php` into `persistentDataPath/models`; atomic `.tmp` replace; caches `GLTFast.GltfImport` per path; counts triangles (disables shadows >20k, flags `heavy` >30k); enables material GPU instancing. |
| `Corridor/Atmosphere.cs` | `Atmosphere` | Exponential squared outdoor fog, 128 px scripted `ReflectionProbe` per place entry, and 16-sided additive night light `Shaft` cones under outdoor Floor lamps. |
| `Corridor/ShadowManager.cs` | `ShadowManager` | Auto-bootstraps; every 0.5 s assigns soft real-time shadows to the `6` lamps nearest `Placed` objects (never camera distance); updates soft 64×64 contact shadow sprites under each `Placed` object faded by height. |
| `Large/SiteLights.cs` | `SiteLights` | `[ExecuteAlways]` GPU clustered lighting inside `Outside.unity`: up to `1,000` `LampMarker`s / `2,000` sources, 3D cell grid (`PerCell = 8`, `Holoforge/SiteLit`), hash dirty-check, `Graphics.RenderMeshInstanced` fixture bodies/glows, baked vertex-colour `design` toggle, `farClipPlane >= 600`, adjusts outdoor fog. |
| `Large/FacadeSystem.cs` | `FacadeSystem` | `[ExecuteAlways]` standalone large-model lighting testbed: up to `1,000` editable facade lamps (6 types, 6 colours), `FacadeBaked` / `FacadeLit` swap on left trigger, `Arabian` CSV fallback, JSON save (`_v4.json`), direct VR controls. |

### Editor Scripts (`Assets/Holoforge/Editor/` & `Assets/Editor/`)
See [03 — Unity project setup](03-unity-project-setup.md) for the complete `Holoforge/1–20` menu table and [14 — Code and scene map](14-code-and-scene-map.md) for every file. Key automation classes:
- **Setup & settings:** `HoloforgeSetup` (`1–2`), `CorridorSceneBuilder` (`3`), `ShadowSettings` (`5`), `SkySetup` (`6`), `GltfShaders` (`7`), `DeepLinkManifest` (Android Gradle hook).
- **Scene & project authoring:** `BuildingScenes` (`8`), `HoloforgeInspectors` (`DoorEditor`, `LampEditor`, `PlaceEditor`, `DoorTidy` `10`), `LoginSceneTools` (`11–12`), `RealisticEnvironment` (`13`), `HfpackImporter` (`14–15`), `ProjectScenes` (`.scenes.txt` auto-switcher + `16`), `PrepareApk` (`18`), `ProjectBuilder` (`20`).
- **Large models:** `LargeModelImporter` (`17`, registers build handler), `SiteImporter` (`19`).
- **Vegetation / assets:** `TreeMaker` (`9`), `Split_Trees` (`Tools/Split Trees`), `TreeInfo` (`Tools/Tree Info`), `Assets/Editor/SCLeafWindSetup.cs` (`Tools/SC/Add Leaf Wind To Selected Tree`).

---

## Part B — Planned Target Reference Scripts (`src/` — Not Yet Integrated)

The following table summarizes the early reference architecture that remains valid as a **future target** if the team refactors from Editor-imported `.unity` scenes to pure runtime `.hfpack` generation with an `Edit` log and pure-C# `Core`:

| Target script | Role | Current equivalent in `Assets/Holoforge/` |
|---|---|---|
| `RoomBuilder.cs` | Runtime wall mesh cutting from `WallCutter` | `HfpackImporter.Wall()` (Editor-time) |
| `SceneRouter.cs` | Runtime `SceneManager.CreateScene` + portal visibility | `Building.cs` (additive pre-built scenes, one active place) |
| `FixtureDefinition.cs` | `ScriptableObject` fixture catalogue entry | `LampMarker.Types[]` array |
| `FixtureLight.cs` | Runtime IES → spot-light cookie | `LampMarker.Lamp()` (fixed spot angles, no IES yet) |
| `Pointers.cs` | Standalone pointer wrapper | `CorridorInteractor.TryReadPointer()` + `AuthGate.Update()` |
| `SaveStore.cs` | Atomic `Edit` log persistence per user/project | `FacadeSystem.Write()` (`_v4.json` only; indoor edits not saved yet) |
| `DeepLinkManifest.cs` | `holoforgexr://` intent filter | **Implemented** in `Assets/Holoforge/Editor/DeepLinkManifest.cs` |
| `HoloforgeSetup.cs` | Packages + Quest player settings | **Implemented** in `Assets/Holoforge/Editor/HoloforgeSetup.cs` |
| `OidcAuth.cs` | OAuth 2.0 PKCE client | **Implemented** in `Assets/Holoforge/Runtime/Auth/OidcAuth.cs` |

*(For the original `token.php` and `holoforge-auth.example.php` server contract, see [10 — Login, server and sync](10-auth-server-sync.md).)*
