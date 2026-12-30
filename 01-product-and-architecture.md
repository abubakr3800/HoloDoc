# 01 — Product and architecture

## Product
- **Web (Holoforge)** is the authoring tool: import DWG/DXF, define rooms, openings, stairs, fixtures and materials, and export `.hfpack` packages.
- **Headset app** is the review and editing tool: log in, enter an exterior or room scene, switch and dim lights, add/move/scale fixtures and 3D objects, change finishes, toggle day/night, and inspect large building facades.
- **Current vs target workflow:**
  - *Implemented now:* `.hfpack` packages and GLB/FBX building models are imported in the Unity Editor into multi-scene projects (`Assets/Holoforge/Projects/<name>/`) and bundled into APKs via `PrepareApk` (menu 18). Custom furniture GLBs are already synced at runtime from the server via `ModelStore`.
  - *Planned:* runtime `.hfpack` download, offline edit logs, and server-side edit sync/approval.
- **Access** is by company OIDC login (`OidcAuth` + `token.php`). Single-use project codes and server project assignment are planned.

## Components (current & planned)
```mermaid
flowchart LR
  DWG[DWG / DXF] --> WEB[Holoforge Web]
  WEB -->|Export .hfpack| PKG[.hfpack package]
  PKG -->|Implemented: Editor menu 14| IMP[HfpackImporter]
  IMP --> SCENES[Per-room + Outside scenes]
  SCENES -->|Menu 18 PrepareApk| APK[Quest 3 APK]
  GLB[GLB / FBX Models] -->|Menu 17 / 19 / 20| SCENES
  MODELS[Server GLB Host] -->|Implemented: ModelStore| APK
  APK -->|System browser PKCE| IDP[accounts.shortcircuit.company]
  APK --> PROXY[holologin/token.php] --> IDP
  PKG -.->|Planned: runtime download| APK
  APK -.->|Planned: edit log sync| API[API + MySQL]
```

## Layers inside the app
| Layer | Current implementation (`Assets/Holoforge/`) | Target pure/modular split | Status |
|---|---|---|---|
| Pure C# / Kernel | `Auth/GifReader.cs` (zero Unity refs); `KernelHost.cs` + `KernelBenchmark.cs` (QuickJS `plan-kernel`) | `Core/` (plan data, IES, lux, wall cutting, portals, edits, `.hfpack` reader) | Partial / Planned |
| Engine / World | `Corridor/Building.cs`, `Place.cs`, `Door.cs`, `Solid.cs`, `SurfaceMarker.cs`, `Look.cs`, `Atmosphere.cs`, `HungMeshes.cs`, `Placed.cs` | `Engine/` generated from data | Implemented (scene-based) |
| Lighting | `Corridor/LampMarker.cs`, `ShadowManager.cs`; `Large/SiteLights.cs`, `Large/FacadeSystem.cs` | Photometric `DirectLight` + on-device/server lightmaps | Implemented (real-time + GPU clustered) |
| XR & UI | `Corridor/CorridorInteractor.cs`, `CorridorMenu.cs` (`OVRInput`, `OVRHand`, `OVRCameraRig`) | Unified `Pointers` + tool/edit layer | Implemented |
| Auth & Network | `Auth/AuthGate.cs`, `OidcAuth.cs`, `IntroBackdrop.cs`; `Corridor/ModelStore.cs`; `Editor/DeepLinkManifest.cs` | Keystore-encrypted auth + project/edit sync API | Implemented (auth + GLB sync) |
| Editor Tooling | `Editor/*.cs` (menus `1–20`, custom inspectors, `Tools/*`), `Assets/Editor/SCLeafWindSetup.cs` | Keep for setup, authoring, and QA | Implemented |

Dependencies in the target architecture point downward only. Today, most runtime scripts sit in the default assembly and communicate through lightweight static hooks (`Building`, `LampMarker.All`, `SiteLights.Current`, `AuthGate`, `ModelStore`, `Look`, `Palette`).

## Architectural rules
1. **Data is the source of truth.** Target: rebuild the scene from data at any time. *(Currently `.unity` scenes are authored/imported in the Editor and bundled into APKs; `Building.cs` also retains a procedural generator fallback.)*
2. **Every change is an `Edit` record.** *(Planned — runtime edits are currently live scene mutations, except `FacadeSystem` which writes `_v4.json`.)*
3. **The downloaded package is read only.** *(Planned — edits will be stored beside `.hfpack`.)*
4. **Illumination never depends on camera distance.** *(Implemented in `ShadowManager`: shadow lamps are chosen strictly by distance to `Placed` objects, never to the camera.)*
5. **Numbers shown to a user come from the Core calculation,** not from rendered pixels. *(Planned — photometric lux is not yet computed at runtime.)*

## Decisions to take before planning
1. Largest expected project: floors, rooms, fixtures.
2. Visual preview only, or lux values that will be relied on?
3. Distribution: internal sideload or a Meta release channel?
4. Who publishes projects and approves uploaded edits?
