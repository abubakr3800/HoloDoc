# Holoforge XR — Project Documentation

A standalone Meta Quest 3 application for walking through a building at 1:1 scale, placing and editing light fixtures and objects, and keeping that work in step with the Holoforge web system. Short Circuit Company.

| # | File | Read it to |
|---|---|---|
| 01 | [Product and architecture](01-product-and-architecture.md) | agree what is being built and how the parts connect |
| 02 | [Environment and dependencies](02-environment-and-dependencies.md) | install the right tools and libraries |
| 03 | [Unity project setup](03-unity-project-setup.md) | create the project in the Editor |
| 04 | [Unity, C#, server and art](04-unity-vs-code.md) | split work between roles |
| 05 | [Core C# library](05-core-csharp.md) | implement logic with no Unity dependency |
| 06 | [Unity C# layer](06-unity-csharp.md) | connect the core to the engine |
| 07 | [World: rooms, doors, windows](07-world-rooms.md) | generate and stream the building |
| 08 | [Lighting](08-lighting.md) | get correct values and good performance |
| 09 | [Interaction and UI](09-interaction-ui.md) | hands, controllers, tools, menu |
| 10 | [Login, server and sync](10-auth-server-sync.md) | authentication, downloads, uploads |
| 11 | [Content pipeline](11-content-pipeline.md) | DWG to Holoforge to headset, models and textures |
| 12 | [Performance and testing](12-performance-testing.md) | define "finished" |
| 13 | [Work plan](13-work-plan.md) | assign and schedule tasks |

`src/` holds the code referenced by these documents: `Core/` (pure C#), `CoreTests/`, `Unity/` and `Server/`.

**Gates.** Where a choice can only be settled on the device, the documents define a *gate*: a small prototype with a pass condition and a fallback. Do not build on a gated choice before its gate passes.
