# Holoforge XR — Project Documentation

A standalone Meta Quest 3 application for walking through a building at 1:1 scale, switching between indoor rooms and large outdoor building models, placing and editing light fixtures and 3D objects, and integrating with the Holoforge web platform. Short Circuit Company.

> **Documentation status:** Updated to reflect the current C# codebase in `Assets/Holoforge/` and `Assets/Editor/` (work in progress). Each doc clearly distinguishes between **Implemented** features (present in `Assets/`), **Prototype / Partial** work, and **Planned** architecture/target reference code.

| # | File | Read it to |
|---|---|---|
| 01 | [Product and architecture](01-product-and-architecture.md) | understand what is implemented, what is planned, and how layers connect |
| 02 | [Environment and dependencies](02-environment-and-dependencies.md) | install the right tools, Unity packages, and code-confirmed libraries |
| 03 | [Unity project setup](03-unity-project-setup.md) | set up the Editor, understand the `Assets/` layout, and use menu commands `1–20` |
| 04 | [Unity, C#, server and art](04-unity-vs-code.md) | split work between roles and see where current implementation lives |
| 05 | [Core C# library](05-core-csharp.md) | review current zero-Unity/kernel code (`GifReader`, `KernelHost`) and planned pure C# Core |
| 06 | [Unity C# layer](06-unity-csharp.md) | inspect the implemented `Runtime/` and `Editor/` architecture plus target references |
| 07 | [World: rooms, doors, windows](07-world-rooms.md) | understand multi-scene rooms, doors, `.hfpack` import, `ProjectBuilder`, and exteriors |
| 08 | [Lighting](08-lighting.md) | learn all three lighting paths (`LampMarker`, `SiteLights`, `FacadeSystem`) and IES plans |
| 09 | [Interaction and UI](09-interaction-ui.md) | review controls, locomotion, grabbing, menu pages, and editing tools |
| 10 | [Login, server and sync](10-auth-server-sync.md) | configure OIDC PKCE login, `AuthGate`/`Login.unity`, deep links, and `ModelStore` GLB sync |
| 11 | [Content pipeline](11-content-pipeline.md) | import `.hfpack`, large GLB/FBX sites, runtime models, floors, skies, and trees |
| 12 | [Performance and testing](12-performance-testing.md) | see implemented optimizations, Quest 3 budgets, benchmarks, and release checks |
| 13 | [Work plan](13-work-plan.md) | track current progress against milestones and remaining tasks |
| 14 | [Code and scene map](14-code-and-scene-map.md) | quickly look up every `.cs` script and `.unity` example scene path |
| 15 | [Rendering, speed & limits](15-rendering-limits-and-optimization.md) | understand Web→Unity scene building, optimization playbooks, and Quest 3 speed boundaries |
| 16 | [Security, encryption & offline auth](16-security-encryption-and-offline-access.md) | blueprint for `.hfe` encrypted caching, server save/upload, and the offline-first auth/block fix |
| 17 | [Web API & `.hfpack` contract](17-web-api-and-hfpack-contract.md) | live `holologin/` PHP scripts, `.hfpack` v1 format, and `apps/api-php` endpoints *(under deployment)* |

## Where the code lives
- **`Assets/Holoforge/Runtime/`** — active Unity runtime code (`Auth/`, `Corridor/`, `Large/`, plus `KernelHost.cs` and `KernelBenchmark.cs`).
- **`Assets/Holoforge/Editor/`** — Editor menu tools (`Holoforge/1` through `20`), custom inspectors, importers, build hooks, and `Tools/` tree utilities.
- **`Assets/Editor/`** — project-level Editor utility (`SCLeafWindSetup.cs`).
- **`src/` (referenced in design notes)** — early target architecture snippets kept in [05](05-core-csharp.md) and [06](06-unity-csharp.md) for future pure-C# extraction (not yet integrated as `Assets/Holoforge/Core/`).

**Gates.** Where a choice can only be settled on the device, the documents define a *gate*: a small prototype with a pass condition and a fallback. Do not build on a gated choice before its gate passes.
