# 01 — Product and architecture

## Product
- **Web (Holoforge)** is the authoring tool: import DWG/DXF, define rooms, openings, stairs, fixtures and materials.
- **Headset app** is the review and editing tool: walk, switch and dim lights, add or move fixtures and objects, change finishes.
- **Offline first.** A project is downloaded once, stored on the headset and works without a network. Edits upload when a connection exists.
- **Access** is by company login. A project is assigned to a user or granted by a single-use code.

## Components
```mermaid
flowchart LR
  DWG[DWG / DXF] --> WEB[Holoforge Web]
  WEB <--> API[API + MySQL]
  WEB -->|Publish| PKG[.hfpack on server]
  PKG -->|download once| APP[Quest app]
  APP -->|edit log| API
  APP -->|system browser| IDP[Account center]
  APP --> PROXY[token.php] --> IDP
```

## Layers inside the app
| Layer | Contents | May depend on |
|---|---|---|
| Core | plan data, IES, lux, wall cutting, portals, edits, package reading | .NET only |
| Engine | meshes, lights, scenes, materials, physics | Core, Unity |
| XR | head, hands, controllers, passthrough | Engine, Meta SDK |
| App | login, menu, tools, sync | all of the above |

Dependencies point downward only.

## Rules
1. **Data is the source of truth.** The scene is generated from data and can be rebuilt at any time.
2. **Every change is an `Edit` record.** Undo, save, upload and conflict handling use the same records.
3. **The downloaded package is read only.** Edits are stored beside it.
4. **Illumination never depends on camera distance.** Lights must not appear or disappear as the user walks.
5. **Numbers shown to a user come from the Core calculation,** not from rendered pixels.

## Decisions to take before planning
1. Largest expected project: floors, rooms, fixtures.
2. Visual preview only, or lux values that will be relied on?
3. Distribution: internal sideload or a Meta release channel?
4. Who publishes projects and approves uploaded edits?
