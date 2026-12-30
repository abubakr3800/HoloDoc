# 04 — What depends on Unity, on C#, on the server and on art

## Legend
- **Text** — can be produced entirely as source files (by a developer or an AI assistant) and reviewed in Git.
- **Editor** — needs clicks in Unity (or runs through a `Holoforge/` menu script).
- **Device** — can only be judged on a Quest.
- **Art** — needs a modelling or texturing tool.

## Responsibility matrix (with current status)
| Area | Pure C# | Unity C# | Unity Editor | Server/Web | Art | Current state |
|---|---|---|---|---|---|---|
| Plan data, validation | planned | `HfpackImporter` | menu 14 | schema | — | Editor import implemented |
| IES and lux | planned | planned | — | — | IES files | Planned |
| Walls and openings | planned | `HfpackImporter` ear clipping | menu 14 | `plan-kernel` | — | Editor import + G1 benchmark |
| Indoor rendering of lights | — | `LampMarker`, `ShadowManager` | `ShadowSettings` | — | — | Implemented (URP Forward+) |
| Large-site facade lighting | — | `SiteLights`, `FacadeSystem` | menu 17 / 19 | — | vertex colours / CSV | Implemented (GPU clustered) |
| Lightmap baking | planned | planned (jobs/shaders) | — | optional | — | Planned (Gate G2) |
| Rooms, doors, switching | — | `Building`, `Door`, `Place` | menu 8, 10, 15, 20 | — | — | Implemented (additive scenes) |
| Hands and controllers | — | `CorridorInteractor`, `AuthGate` | Building Blocks | — | — | Implemented |
| In-VR Menu | — | `CorridorMenu` | — | — | optional fonts/icons | Implemented (5 scrollable pages) |
| Object & floor catalogue | — | `Look`, `Placed`, `ModelStore` | `GltfShaders`, `SkySetup` | `models/list.php` | ● | Implemented (runtime GLB + built-in) |
| Undo, edit log and save | planned | `FacadeSystem` (`_v4.json` only) | — | planned | — | Partial / Planned |
| Login & intro | `GifReader` | `OidcAuth`, `AuthGate`, `IntroBackdrop` | `LoginSceneTools`, `DeepLinkManifest` | `token.php`, IdP | logo / GIF / 360° | Implemented (Keystore TODO) |
| Project download, upload | planned | planned | — | planned | — | Planned |
| Textured exterior & trees | — | `Atmosphere`, `Look` | `RealisticEnvironment`, `TreeMaker`, `Split_Trees`, `SCLeafWindSetup` | — | ● | Implemented |

## What can be written as text and what cannot
| Task | Text | Editor | Device |
|---|---|---|---|
| Pure C# helpers (`GifReader`, planned `Core/`) | ● | | |
| Gameplay scripts, Editor menu tools, custom inspectors | ● | compile check | behaviour |
| Procedural rooms, furniture, shades, chains, grass tufts | ● | | look, speed |
| Server endpoints (`token.php`, `list.php`), web export | ● | | |
| Importing SDKs, Building Blocks, signing | | ● | |
| Prefabs, materials, URP tuning, lighting looks | partly | ● | ● |
| Comfort, hand accuracy, frame rate | | | ● |
| Realistic models and textures | | import | ● |

## Where the risk is
1. **Device performance** — lights (>32 indoor URP lights), shadows, draw calls, heavy GLBs (>30k tris).
2. **Photometric credibility** — current lamp powers and `SiteLights` beams are visual approximations; IES/DIALux calibration is still ahead.
3. **Security hardening** — `OidcAuth` tokens currently sit in `PlayerPrefs` (needs Android Keystore before release), and `ModelStore` downloads GLBs without auth or hash verification.
4. **Third-party change** — Unity and Meta SDK upgrades. Freeze versions during a milestone.
5. **Content** — slow model production blocks visual quality long before code does.

## Unity Editor or C#?
Put in **C#**: anything generated from project data (rooms, lights, menu lists, GPU buffers), rules, save, sync.
Put in the **Editor**: project settings, SDK blocks, scene assembly/importers (`HfpackImporter`, `SiteImporter`, `ProjectBuilder`), hand-made prefabs, materials, and lighting tweaks.
Long-term goal: move generated rooms and fixtures from pre-built `.unity` scenes to runtime loading from `.hfpack`, because downloaded projects arrive after the APK is built.
