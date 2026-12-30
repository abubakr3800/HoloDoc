# 03 — Unity project setup

Steps marked **Editor** are manual clicks. Steps marked **Script** are automated by menu items under **`Holoforge/`** in `Assets/Holoforge/Editor/`.

| # | Step | How |
|---|---|---|
| 1 | New project, Unity 6.3 LTS, **3D URP** template | Editor (Hub) |
| 2 | Install registry packages (`xr.management`, `openxr`, `meta-openxr`, `inputsystem`, `gltfast`, `newtonsoft-json`, `burst`, `collections`, `mathematics`) | Script: **Holoforge / 1 - Install Unity packages** |
| 3 | Build Profiles > **Meta Quest** > Switch Platform | Editor |
| 4 | IL2CPP, ARM64, Linear, Vulkan, ASTC | Script: **Holoforge / 2 - Apply Quest player settings** |
| 5 | Import Meta XR All-in-One SDK | Editor (Asset Store) |
| 6 | PuerTS (Gate G1): *Add package from disk*, **core before quickjs**, release `.tar.gz` assets | Editor |
| 7 | XR Plug-in Management: OpenXR for Android and Standalone | Editor |
| 8 | Meta > Tools > Project Setup Tool > **Fix All** | Editor |
| 9 | Build template `CorridorTest.unity` + `Forward+` + `CorridorAssets/*.mat` | Script: **Holoforge / 3 - Build corridor test scene** |
| 10 | Add Building Blocks: **Hand Tracking**, **Controller Tracking** to `CorridorTest.unity` (rig is already placed) | Editor |
| 11 | OVRManager > Quest Features: **Hand Tracking Support = Controllers And Hands**; Tracking Origin = **Floor Level** | Editor (also forced at runtime) |
| 12 | Enable additional light shadows (2048 atlas, soft, 20 m distance) | Script: **Holoforge / 5 - Enable lamp shadows** |
| 13 | Create `Resources/Sky.mat`, `Resources/Floors/`, `Resources/Objects/` | Script: **Holoforge / 6 - Create sky and model folders** |
| 14 | Preserve glTFast shaders in player builds (`glTF-pbrMetallicRoughness`, `glTF-unlit`) | Script: **Holoforge / 7 - Keep glTF shaders in build** |
| 15 | Create shared `Assets/Holoforge/Login/Login.unity` | Script: **Holoforge / 11 - Create login scene** |
| 16 | Package name `com.shortcircuit.holoforgexr` | Editor |
| 17 | With PuerTS: **Tools > Generate il2cpp > Reflection Mode** before building | Editor |

## Complete Editor Menu Reference
| Menu item | Script | Purpose |
|---|---|---|
| `Holoforge/1 - Install Unity packages` | `HoloforgeSetup.cs` | Adds required Unity registry packages |
| `Holoforge/2 - Apply Quest player settings` | `HoloforgeSetup.cs` | Sets IL2CPP, ARM64, Linear, Vulkan, ASTC |
| `Holoforge/3 - Build corridor test scene` | `CorridorSceneBuilder.cs` | Builds `CorridorTest.unity` & switches URP renderers to `Forward+` |
| `Holoforge/5 - Enable lamp shadows` | `ShadowSettings.cs` | Enables soft additional light shadows (2048 px, 20 m) |
| `Holoforge/6 - Create sky and model folders` | `SkySetup.cs` | Creates `Sky.mat`, `Resources/Floors`, `Resources/Objects` |
| `Holoforge/7 - Keep glTF shaders in build` | `GltfShaders.cs` | Saves glTFast shader materials under `Resources/Gltf/` |
| `Holoforge/8 - Create building scenes` | `BuildingCapture.cs` (`BuildingScenes`) | Writes sample 2-floor building to `Assets/Holoforge/Scenes/` |
| `Holoforge/9 - Make tree from selected image` | `TreeMaker.cs` | Generates 4 m crossed-quad cutout tree from selected PNG |
| `Holoforge/10 - Tidy doors in all scenes` | `HoloforgeInspectors.cs` (`DoorTidy`) | Moves `Door` component from inner cube onto `Door ...` root |
| `Holoforge/11 - Create login scene` | `LoginSceneTools.cs` | Creates `Assets/Holoforge/Login/Login.unity` and appends to Build Settings |
| `Holoforge/12 - Block only the trunk of selected` | `LoginSceneTools.cs` | Replaces colliders with a 0.25 m radius `CapsuleCollider` + `Solid` |
| `Holoforge/13 - Realistic environment` | `RealisticEnvironment.cs` | Generates PBR Grass/Road/Plaster maps, 2500 grass tufts, `Exp2` fog stripping |
| `Holoforge/14 - Import hfpack` | `HfpackImporter.cs` | Imports `.hfpack` zip into `Assets/Holoforge/Projects/<name>/` |
| `Holoforge/15 - Set selected door as main entrance` | `HfpackImporter.cs` | Moves `Start` in `Outside.unity` 3 m in front of selected door |
| `Holoforge/16 - Open a project folder` | `ProjectScenes.cs` | Migrates/opens legacy project folder with `.scenes.txt` |
| `Holoforge/17 - Import large model` | `LargeModelImporter.cs` | Creates standalone `LargeModels/<name>/CorridorTestScene.unity` (`FacadeSystem`) |
| `Holoforge/18 - Prepare this to APK` | `PrepareApk.cs` | Sets Build Settings to open project + its rooms + shared `Login.unity` |
| `Holoforge/19 - Put large model in Outside` | `SiteImporter.cs` | Embeds large GLB/FBX into open project's `Outside.unity` (`SiteLights`) |
| `Holoforge/20 - Project builder` | `ProjectBuilder.cs` | Editor window: new designs, add box/model rooms, link bidirectional doors |
| `Tools/SC/Add Leaf Wind To Selected Tree` | `Assets/Editor/SCLeafWindSetup.cs` | Assigns `SC/LeafWind` shader materials to `Leaf*`/`Branch*` slots |
| `Tools/Split Trees` | `Split_Trees.cs` | Splits a multi-tree GLB into 3 tree prefabs under `Assets/SplitTrees/` |
| `Tools/Tree Info` | `TreeInfo.cs` | Logs vertex, submesh, UV2, and material/shader info for selected object |

*(Menu number `4` is intentionally unused in the current codebase.)*

## Actual Repository Layout (`Assets/`)
```
Assets/
  Editor/
    SCLeafWindSetup.cs
  Holoforge/
    CorridorTest.unity           sample main scene & template for new projects
    Runtime/
      KernelHost.cs              QuickJS bridge (Gate G1)
      KernelBenchmark.cs         3-room / 30-room timing harness
      Auth/                      AuthGate, OidcAuth, IntroBackdrop, GifReader
      Corridor/                  Building, Place, Door, LampMarker, HungMeshes,
                                 CorridorInteractor, CorridorMenu, Placed, Look,
                                 ModelStore, Atmosphere, ShadowManager, Solid,
                                 SurfaceMarker, BuildingLayout
      Large/                     SiteLights, FacadeSystem
    Editor/                      Setup, importers, builders, custom inspectors,
                                 DeepLinkManifest, tree tools
    Login/                       Shared Login.unity + generated materials
    Scenes/                      Sample 2-floor building scenes (from menu 8)
    Projects/                    Imported .hfpack / ProjectBuilder designs
                                 (each has CorridorTest.unity + .scenes.txt)
    LargeModels/                 Standalone & SiteImporter model assets/scenes
    Resources/                   Sky.mat, Floors/, Objects/, Gltf/, sc-logo,
                                 optional Facade/*.csv, FacadeBaked,
                                 plan-kernel.js.txt, hf-bridge.js.txt
```
See [14 — Code and scene map](14-code-and-scene-map.md) for the complete file and `.unity` scene list.

## Build and install
1. Open any scene belonging to the target project.
2. Run **Holoforge / 18 - Prepare this to APK** (for `FacadeSystem` standalone scenes, `LargeModelImporter` intercepts Build automatically).
3. **Build** (APK outside `Assets`).
4. Install with `adb install -r app.apk` (adb is under the Editor's `AndroidPlayer/SDK/platform-tools`), or publish to a Meta release channel.
5. Logs: `adb logcat -s Unity`.

## Common setup errors
| Symptom | Cause and fix |
|---|---|
| `Newtonsoft` or `Puerts` namespace not found | package missing before the scripts were added |
| PuerTS "invalid dependencies" | the source folder was added; use release assets |
| `Puerts_il2cpp.cpp not found` | generate il2cpp files |
| No hands | Hand Tracking block or OVRManager setting missing |
| Play mode cannot move | XR Simulator not activated |
| Runtime GLBs render magenta / missing shaders | Run **Holoforge / 7 - Keep glTF shaders in build** |
| Wrong project scenes included in APK | Run **Holoforge / 18 - Prepare this to APK** before building |
| Fog missing on device | Run **Holoforge / 13 - Realistic environment** (sets `m_FogKeepExp2 = true`) |
