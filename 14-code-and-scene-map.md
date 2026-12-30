# 14 — Code and scene map

A quick-reference index generated from the actual `.cs` files and `.unity` scene filenames under `Assets/`. *(Scene files were catalogued by path only and not inspected internally.)*

---

## C# source map (`Assets/`)

### Runtime — Kernel & Gate G1 (`Assets/Holoforge/Runtime/`)
| File | Primary class | Role |
|---|---|---|
| `Assets/Holoforge/Runtime/KernelHost.cs` | `KernelHost` | QuickJS host for `plan-kernel.js` + `hf-bridge.js` |
| `Assets/Holoforge/Runtime/KernelBenchmark.cs` | `KernelBenchmark` | 3-room / 30-room timing harness with Z & winding flip |

### Runtime — Auth & Intro (`Assets/Holoforge/Runtime/Auth/`)
| File | Primary class | Role |
|---|---|---|
| `Assets/Holoforge/Runtime/Auth/AuthGate.cs` | `AuthGate` | Auto-init splash + `Login.unity` gate, ray input, deep-link listener, logout |
| `Assets/Holoforge/Runtime/Auth/OidcAuth.cs` | `OidcAuth` | OAuth 2.0 Authorization Code + PKCE client (`accounts.shortcircuit.company`) |
| `Assets/Holoforge/Runtime/Auth/IntroBackdrop.cs` | `IntroBackdrop` | Animated rings, image, GIF, or 360° equirectangular image/GIF/video sphere |
| `Assets/Holoforge/Runtime/Auth/GifReader.cs` | `GifReader` | Pure C# (no Unity refs) GIF/LZW decoder |

### Runtime — Building, Interaction, UI & Assets (`Assets/Holoforge/Runtime/Corridor/`)
| File | Primary class(es) | Role |
|---|---|---|
| `Assets/Holoforge/Runtime/Corridor/Building.cs` | `Building` | Auto-init multi-scene loader/switcher, sample generator, day/night, fade transitions |
| `Assets/Holoforge/Runtime/Corridor/BuildingLayout.cs` | `BuildingLayout` | Global `eyeOffset` setting for the building |
| `Assets/Holoforge/Runtime/Corridor/Place.cs` | `Place` | Room / site walking bounds + Gizmo |
| `Assets/Holoforge/Runtime/Corridor/Door.cs` | `Door` | Scene target + arrival point / spawn data |
| `Assets/Holoforge/Runtime/Corridor/Solid.cs` | `Solid` | Collision marker blocking player walking |
| `Assets/Holoforge/Runtime/Corridor/SurfaceMarker.cs` | `SurfaceMarker`, `SurfaceKind` | `Floor` / `Ceiling` / `Wall` tagging (with `byNormal` mode for large meshes) |
| `Assets/Holoforge/Runtime/Corridor/LampMarker.cs` | `LampMarker`, `Palette` | 12 lamp types, 6 colours, `Emitters()`, URP light builder, cached materials |
| `Assets/Holoforge/Runtime/Corridor/HungMeshes.cs` | `HungMeshes` | Cached procedural `Shade` and `Chain` meshes for hung lamps |
| `Assets/Holoforge/Runtime/Corridor/CorridorInteractor.cs` | `CorridorInteractor` | Dual-side XR rays, locomotion, jump, teleport, near/far grab, bounce ambient |
| `Assets/Holoforge/Runtime/Corridor/CorridorMenu.cs` | `CorridorMenu`, `Tool` | 5-page scrollable VR menu with Follow/Fixed drag, resize, model paging |
| `Assets/Holoforge/Runtime/Corridor/Placed.cs` | `Placed` | Placeable primitives, gravity, `KeepInside()`, `trunkOnly` collider |
| `Assets/Holoforge/Runtime/Corridor/Look.cs` | `Look` | Procedural textures, custom `Resources/Floors`, `Spawn()` / `Fit()` |
| `Assets/Holoforge/Runtime/Corridor/ModelStore.cs` | `ModelStore` | Runtime GLB downloader/cache (glTFast), triangle check, GPU instancing |
| `Assets/Holoforge/Runtime/Corridor/Atmosphere.cs` | `Atmosphere` | Outdoor Exp2 fog, 128 px reflection probe, night light shaft cones |
| `Assets/Holoforge/Runtime/Corridor/ShadowManager.cs` | `ShadowManager` | Auto-init 6-shadow cap (by object distance) + 64×64 contact shadow blobs |

### Runtime — Large-Site GPU Clustered Lighting (`Assets/Holoforge/Runtime/Large/`)
| File | Primary class | Role |
|---|---|---|
| `Assets/Holoforge/Runtime/Large/SiteLights.cs` | `SiteLights` | Integrated `Outside.unity` GPU clustered lighting (1,000 `LampMarker`s / 2,000 sources) |
| `Assets/Holoforge/Runtime/Large/FacadeSystem.cs` | `FacadeSystem` | Standalone large-model GPU facade editor (1,000 lamps, `_v4.json` save) |

### Editor Tooling (`Assets/Holoforge/Editor/` & `Assets/Editor/`)
| File | Primary class | Menu item / hook |
|---|---|---|
| `Assets/Holoforge/Editor/HoloforgeSetup.cs` | `HoloforgeSetup` | `Holoforge/1 - Install Unity packages`, `2 - Apply Quest player settings` |
| `Assets/Holoforge/Editor/CorridorSceneBuilder.cs` | `CorridorSceneBuilder` | `Holoforge/3 - Build corridor test scene` |
| `Assets/Holoforge/Editor/ShadowSettings.cs` | `ShadowSettings` | `Holoforge/5 - Enable lamp shadows` |
| `Assets/Holoforge/Editor/SkySetup.cs` | `SkySetup` | `Holoforge/6 - Create sky and model folders` |
| `Assets/Holoforge/Editor/GltfShaders.cs` | `GltfShaders` | `Holoforge/7 - Keep glTF shaders in build` |
| `Assets/Holoforge/Editor/BuildingCapture.cs` | `BuildingScenes` | `Holoforge/8 - Create building scenes` |
| `Assets/Holoforge/Editor/TreeMaker.cs` | `TreeMaker` | `Holoforge/9 - Make tree from selected image` |
| `Assets/Holoforge/Editor/HoloforgeInspectors.cs` | `DoorEditor`, `LampEditor`, `PlaceEditor`, `DoorTidy` | Custom Inspectors + `Holoforge/10 - Tidy doors in all scenes` |
| `Assets/Holoforge/Editor/LoginSceneTools.cs` | `LoginSceneTools` | `Holoforge/11 - Create login scene`, `12 - Block only the trunk of selected` |
| `Assets/Holoforge/Editor/RealisticEnvironment.cs` | `RealisticEnvironment` | `Holoforge/13 - Realistic environment` |
| `Assets/Holoforge/Editor/HfpackImporter.cs` | `HfpackImporter` | `Holoforge/14 - Import hfpack`, `15 - Set selected door as main entrance` |
| `Assets/Holoforge/Editor/ProjectScenes.cs` | `ProjectScenes` | `[InitializeOnLoad]` `.scenes.txt` switcher + `Holoforge/16 - Open a project folder` |
| `Assets/Holoforge/Editor/LargeModelImporter.cs` | `LargeModelImporter` | Build handler + `Holoforge/17 - Import large model` |
| `Assets/Holoforge/Editor/PrepareApk.cs` | `PrepareApk` | `Holoforge/18 - Prepare this to APK` |
| `Assets/Holoforge/Editor/SiteImporter.cs` | `SiteImporter` | `Holoforge/19 - Put large model in Outside` |
| `Assets/Holoforge/Editor/ProjectBuilder.cs` | `ProjectBuilder` | `Holoforge/20 - Project builder` (`EditorWindow`) |
| `Assets/Holoforge/Editor/DeepLinkManifest.cs` | `DeepLinkManifest` | `IPostGenerateGradleAndroidProject` (`holoforgexr://`) |
| `Assets/Holoforge/Editor/Split_Trees.cs` | `SplitTrees` | `Tools/Split Trees` |
| `Assets/Holoforge/Editor/TreeInfo.cs` | `TreeInfo` | `Tools/Tree Info` |
| `Assets/Editor/SCLeafWindSetup.cs` | `SCLeafWindSetup` | `Tools/SC/Add Leaf Wind To Selected Tree` |

*(Non-core generated/template `.cs` files also present in `Assets/`: `Assets/Gen/ExtensionMethodInfos_Gen.cs` from PuerTS codegen, and `Assets/TutorialInfo/Scripts/Readme.cs` + `Editor/ReadmeEditor.cs` from the Unity URP template.)*

---

## Unity scene examples (`*.unity` filenames only)

### Root & template scenes
- `Assets/Scene1.unity`
- `Assets/Scenes/SampleScene.unity`

### Core Holoforge & shared scenes
- `Assets/Holoforge/CorridorTest.unity` *(main template scene)*
- `Assets/Holoforge/Login/Login.unity` *(shared additive login stage)*

### Sample 2-floor building (`Assets/Holoforge/Scenes/`, created by menu `8`)
- `Assets/Holoforge/Scenes/CorridorTest.unity`
- `Assets/Holoforge/Scenes/Outside.unity`
- `Assets/Holoforge/Scenes/Ground hall.unity`
- `Assets/Holoforge/Scenes/Upper hall.unity`
- `Assets/Holoforge/Scenes/Living room.unity`
- `Assets/Holoforge/Scenes/Office.unity`
- `Assets/Holoforge/Scenes/Bedroom.unity`
- `Assets/Holoforge/Scenes/Studio.unity`

### Standalone large-model lighting test scenes (`Assets/Holoforge/LargeModels/`, created by menu `17`)
- `Assets/Holoforge/LargeModels/building_dusk_v3/CorridorTestScene.unity`
- `Assets/Holoforge/LargeModels/building_dusk_v4/CorridorTestScene.unity`
- `Assets/Holoforge/LargeModels/building_dusk_v5/CorridorTestScene.unity`
- `Assets/Holoforge/LargeModels/building_night_v4/CorridorTestScene.unity`
- `Assets/Holoforge/LargeModels/building_night_v5/CorridorTestScene.unity`

### Imported & custom project folders (`Assets/Holoforge/Projects/`)
- **`NewDesign/`** (`ProjectBuilder` example with custom room):
  - `Assets/Holoforge/Projects/NewDesign/CorridorTest.unity`
  - `Assets/Holoforge/Projects/NewDesign/Outside.unity`
  - `Assets/Holoforge/Projects/NewDesign/Room 1.unity`
- **`NewDesign2/`** (`ProjectBuilder` example):
  - `Assets/Holoforge/Projects/NewDesign2/CorridorTest.unity`
  - `Assets/Holoforge/Projects/NewDesign2/Outside.unity`
- **`Test_Oidc.proj/`** (`.hfpack`-imported multi-room building example):
  - `Assets/Holoforge/Projects/Test_Oidc.proj/Outside.unity`
  - `Assets/Holoforge/Projects/Test_Oidc.proj/r1 Office.unity`
  - `Assets/Holoforge/Projects/Test_Oidc.proj/r2 Meeting room.unity`
  - `Assets/Holoforge/Projects/Test_Oidc.proj/r3 Corridor.unity`
  - `Assets/Holoforge/Projects/Test_Oidc.proj/r4 Lobby.unity`
  - `Assets/Holoforge/Projects/Test_Oidc.proj/r5 Office.unity`
  - `Assets/Holoforge/Projects/Test_Oidc.proj/r6 Meeting room.unity`
  - `Assets/Holoforge/Projects/Test_Oidc.proj/r7 Corridor.unity`
  - `Assets/Holoforge/Projects/Test_Oidc.proj/r8 Lobby.unity`

---

## Documentation maintenance note
When updating the project, regenerate or update this map whenever:
- A new `.cs` script or `Holoforge/` menu item is added or renamed.
- A new project folder is created under `Assets/Holoforge/Projects/` or `Assets/Holoforge/LargeModels/`.
- A planned feature moves from **Planned** to **Implemented** (update its status row in [06](06-unity-csharp.md) and [13](13-work-plan.md)).
