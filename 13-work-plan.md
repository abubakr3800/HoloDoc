# 13 — Work plan

## Roles (one person may hold several)
| Code | Role |
|---|---|
| LEAD | priorities, reviews, decisions |
| UNITY | app, scenes, interaction |
| GFX | lighting, shaders, performance |
| WEB | Holoforge and publishing |
| BE | API, auth, sync |
| ART | models, textures, catalogue |
| LE | lighting engineer: IES data, calibration, acceptance |

## Tasks (updated against current `Assets/` codebase)
Status legend: **Implemented** (working C# in `Assets/`), **Prototype / Partial** (exists in Editor, testbed, or missing production pieces), **Planned** (not yet built in `Assets/`).

| ID | Task | Role | Needs | Days | Status | Notes from codebase |
|---|---|---|---|---|---|---|
| T01 | Decisions in 01 | LEAD | — | 2 | Open | Needs sign-off on max project size, lux accuracy, distribution |
| T02 | Repository, Unity project, CI build | UNITY | T01 | 3 | Implemented | `HoloforgeSetup` (1–2), `CorridorSceneBuilder` (3), `PrepareApk` (18), `ProjectScenes` |
| T03 | Core into Unity with tests | UNITY | T02 | 2 | Partial | `GifReader.cs` is pure C#; `Core/` (`IesProfile`, `DirectLight`, `WallCutter`, `Portals`, `Commands`, `HfPack`) not yet integrated |
| T04 | **Gate G1** geometry source | UNITY | T02 | 5 | Prototype | `KernelHost.cs` + `KernelBenchmark.cs` ready; record Quest 3 pass/fallback decision |
| T05 | **Gate G2** baking | GFX | T03 | 10 | Planned | GPU clustered real-time facade lighting (`SiteLights`/`FacadeSystem`) built as major alternative for exteriors |
| T06 | Schema additions, Publish action | WEB | T01 | 8 | Partial | `.hfpack` export exists and imports via Editor menu 14; server Publish API still planned |
| T07 | Reference projects from DWG | WEB, LE | T06 | 5 | Partial | Example projects exist (`Test_Oidc.proj`, `NewDesign`, `NewDesign2`, `building_*`) |
| T08 | Package loading and room generation | UNITY | T04, T07 | 10 | Partial | **Editor-time** `HfpackImporter` (menu 14–15) implemented; **runtime** download/generation planned |
| T09 | Doors, portals, stairs, exterior | UNITY | T08 | 10 | Implemented (scene-based) | `Building`, `Door`, `Place`, `SurfaceMarker`, `Solid`, `ProjectBuilder`, `SiteImporter`, `Atmosphere`; live portals planned |
| T10 | Pointers, locomotion, collision | UNITY | T02 | 5 | Implemented | `CorridorInteractor` (hands + controllers, teleport, jump, near/far grab, capsule + `GroundHeight`, trunk colliders) |
| T11 | Menu with paging and catalogue | UNITY | T10 | 8 | Implemented | `CorridorMenu` (5 scrollable pages, Follow/Fixed drag, corner resize, live status, `My models` paging) |
| T12 | Edits, undo, save | UNITY | T08, T10 | 8 | Partial | Live session stash in `Building.Stash()`; JSON save in `FacadeSystem` only; unified `Edit` log + undo/redo planned |
| T13 | IES lights and calibration | GFX, LE | T05 | 8 | Planned | 12 visual `LampMarker` types + `HungMeshes` + `SiteLights` implemented; IES parsing & DIALux calibration next |
| T14 | Fixture and object catalogue | ART, LE | T11 | 15 | Partial | `Resources/Objects`, `Resources/Floors`, `ModelStore` GLB sync, tree tools (`Split_Trees`, `TreeMaker`, `SCLeafWindSetup`) |
| T15 | Login and token storage | BE, UNITY | T02 | 5 | Implemented (Keystore TODO) | `OidcAuth`, `AuthGate`, `IntroBackdrop`, `GifReader`, `DeepLinkManifest`, `Login.unity`; encrypt `PlayerPrefs` tokens before release |
| T16 | Projects, codes, download | BE, UNITY | T06, T15 | 8 | Blocked (API deploying) | `ModelStore` GLB sync live; **wait for confirmation** that `apps/api-php` (`builder-projects`, `?format=hfpack`) is live before integrating (see [17](17-web-api-and-hfpack-contract.md)) |
| T17 | Upload, conflicts, approval | BE, WEB, UNITY | T12, T16 | 10 | Blocked (API deploying) | `api-php` `PUT /builder-projects/{id}` already specifies `409 stale`; wait until deployed |
| T18 | Runtime GLB, IES, textures | UNITY | T11, T16 | 8 | Partial | **Runtime GLB** (`ModelStore` + `GltfShaders`) implemented; runtime IES & texture manifest download planned |
| T19 | Performance on largest project | GFX | T09, T13 | 8 | Partial | `ShadowManager`, `SiteLights`/`FacadeSystem` GPU binning + instancing, `RealisticEnvironment` tufts; verify 72 Hz on Quest 3 |
| T20 | Acceptance and release | LEAD, all | all | 5 | Planned | Run checklist in [12](12-performance-testing.md) |
| T21 | **Security & Keystore store** (`SecureStore`, `HfeCrypto`) | UNITY, BE | T15 | — | Planned | See [16](16-security-encryption-and-offline-access.md); Android Keystore + AES-256-GCM `.hfe` format |
| T22 | **Offline-first auth & project block fix** | UNITY, BE | T15, T21 | — | Planned | Instant offline open (30-day default grace, backend-configurable via `offlineGraceDays`), background `/access` check, revoke/block handling |
| T23 | **Encrypted GLB & room model cache** | UNITY, BE | T21, T22 | — | Planned | Upgrade `ModelStore` to `.hfe` + in-memory `glTFast.LoadGltfBinary()`, auth headers, SHA-256, then `.hfpack` room cache |
| T24 | **Local last-state save + optional server upload** | UNITY, BE | T12, T21 | — | Planned | Atomic `*.state.hfe` per user/project; optional upload to `/vr/projects/{id}/edits` with `409` handling |

## Milestones
| M | Outcome | Tasks |
|---|---|---|
| M1 | Risks settled | T01–T05 |
| M2 | A real project is walkable | T06–T10 |
| M3 | Editable and saved | T11–T14 |
| M4 | Connected | T15–T18 |
| M5 | Release | T19, T20 |

```mermaid
flowchart LR
  T01-->T02-->T03-->T05-->T13-->T19
  T02-->T04-->T08-->T09-->T19
  T01-->T06-->T07-->T08
  T02-->T10-->T11-->T14
  T08-->T12-->T17
  T02-->T15-->T16-->T17
  T16-->T18
  T19-->T20
```

Parallel tracks: **app** (T02–T12), **lighting** (T05, T13 + `SiteLights` refinement), **web/backend** (T06, T15–T17 + securing `ModelStore`), **content** (T14).

Later, separately planned: mixed reality, Arabic UI, multi-user sessions, server-side rendering of reports.

## Working agreement
Branch per task, review before merge, versions frozen per milestone, every build numbered and listed with its test result.
