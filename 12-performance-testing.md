# 12 — Performance and testing

## Budgets (Meta guidance for Quest 3)
- **72 Hz minimum**, under **200 draw calls**, and **1.5 million triangles** per frame.
- Mobile URP Forward+ visible real-time light limit: **32 lights per camera** (including main light). `CorridorInteractor` warns in the menu header when non-site lamps exceed `32`.
- For detailed optimization playbooks and **lighting / object / room speed boundaries**, see **[15 — Rendering, speed & limits](15-rendering-limits-and-optimization.md)**.

## Optimizations currently implemented in code
| Area | Optimization | Script |
|---|---|---|
| Real-time shadows | Hard cap of `MaxShadowLamps = 6` soft shadows; sorted by horizontal distance to `Placed` objects (never camera), refreshed every `0.5` s | `ShadowManager.cs` |
| Contact shadows | Soft `64×64` procedural sprite quads under every `Placed` object instead of extra shadow casters | `ShadowManager.cs` |
| Large-site lighting | 3D uniform spatial grid (`PerCell = 8` strongest sources) in `GraphicsBuffer`, eliminating per-lamp Unity `Light`s (up to `1,000` lamps / `2,000` sources) | `SiteLights.cs`, `FacadeSystem.cs` |
| Dirty-checking | `HashCode` over lamp state so `SiteLights` only re-bins & uploads GPU buffers when a lamp changes | `SiteLights.cs` |
| Fixture batching | Wall/ceiling bodies & glows drawn with `Graphics.RenderMeshInstanced` instead of individual GameObjects | `SiteLights.cs`, `FacadeSystem.cs` |
| Material & mesh caching | Shared URP materials (`Palette`), cached revolved shades & chains (`HungMeshes`), single `GLTFast.GltfImport` cache per GLB (`ModelStore`) | `LampMarker.cs`, `HungMeshes.cs`, `ModelStore.cs` |
| Runtime GLB guards | Disables shadows above `20,000` triangles, warns `(heavy)` above `30,000`, sets `enableInstancing = true` | `ModelStore.cs` |
| Indirect bounce | Recomputed only when `LampMarker.Dirty` is true; skipped on `SiteLights` scenes | `CorridorInteractor.cs` |
| Scene isolation | Only the active `Place` is enabled (`Building.Switch()`); unseen rooms incur zero rendering cost | `Building.cs` |
| Outdoor grass | 2,500 grass tufts merged into **1 mesh / 1 draw call** (7,500 triangles), shadow casting off | `RealisticEnvironment.cs` |
| Fog variant safety | `m_FogStripping = 1` and `m_FogKeepExp2 = true` prevent fog stripping in player builds | `RealisticEnvironment.cs` |
| URP setup | IL2CPP, ARM64, Linear, Vulkan, ASTC, Forward+, 2048 px additional shadow atlas | `HoloforgeSetup.cs`, `CorridorSceneBuilder.cs`, `ShadowSettings.cs` |

> **Minor performance note to watch:** `ShadowManager.Update()` calls `FindObjectsByType<Placed>` every `0.5` s (not per frame) and checks `blobs` / `items` every frame; `CorridorInteractor.Update()` checks `FindObjectsByType<OVRHand>` every `0.25` s. On very large scenes with many `Placed` objects, consider event-based registration (like `LampMarker.All`).

## Test levels
| Level | What | Where |
|---|---|---|
| Kernel benchmark (G1) | `plan-kernel` 3-room vs 30-room (`grid(6, 5)`) `boot`/`build`/`transfer`/`mesh` ms | `KernelBenchmark.cs` on Quest 3 |
| Unit (planned) | Pure C# Core (`IesProfile`, `DirectLight`, `WallCutter`, `Portals`, `Commands`, `HfPack`) | `dotnet run --project src/CoreTests` |
| Editor | `.hfpack` import, `ProjectBuilder`, `SiteImporter`, `PrepareApk` scene list | Unity Editor |
| Simulator | Menu, tools, doors, login stage (`Skip` / `Enter`) | Meta XR Simulator |
| Device | Frame rate, hands, deep link callback, offline login, GLB sync, large-site GPU shader | Quest 3 |

## Reference content
Keep in Git: a one-room calibration plan (with DIALux result), a small building, and the largest expected building. Current example scenes live under `Assets/Holoforge/Scenes/`, `Assets/Holoforge/LargeModels/`, and `Assets/Holoforge/Projects/` (see [14 — Code and scene map](14-code-and-scene-map.md)).

## Acceptance checklist per release
- [ ] Holds 72 Hz in the heaviest room and on the largest `SiteLights` model (OVR Metrics Tool)
- [ ] No light leaks through closed walls or doors
- [ ] Dimensions match the web within 1 cm
- [ ] Runtime edits survive restarting the app *(currently implemented only for `FacadeSystem`)*
- [ ] Starts and opens a bundled/downloaded project in flight mode
- [ ] Login, logout, deep-link return, offline refresh, and expired session (`invalid_grant`)
- [ ] Damaged or oversized `.hfpack` is refused *(Editor importer does not verify hashes yet)*
- [ ] Runtime GLB shaders render correctly (not magenta) in a Quest player build
- [ ] Hands and controllers both complete every task
