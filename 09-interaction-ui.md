# 09 — Interaction and UI

## Controls (implemented)

### Main app (`CorridorInteractor.cs`)
Both left and right hands/controllers work simultaneously via `TryReadPointer` (automatic fallback from `LTouch`/`RTouch` controller to tracked `OVRHand`):

| Action | Controller | Hand |
|---|---|---|
| Use active tool / open door / press menu / start teleport | Index trigger | Index pinch |
| Grab & drag far object/lamp (or near object) | Grip (hand trigger) | Middle pinch |
| Reach close into object (`0.12` m) & move in hand | Grip or trigger (except Delete) | Middle or index pinch |
| Move (1.8 m/s indoors, 4 m/s large site) | Left thumbstick | Teleport (trigger release on Floor) |
| Snap turn (30° steps) | Right thumbstick X | — |
| Jump (`4.3` m/s vertical velocity) | `A` button (`Button.One`) | — |
| Toggle menu | `B`, `Y`, or Start (`Button.Two` / `Four` / `Start`) | Menu gesture (`Start`) |
| While holding object: distance / scale | Held-side thumbstick Y / X | — |
| While holding hung lamp: chain length (`drop`) | Held-side thumbstick Y (`0.5` m/s) | — |
| While pointing at menu: scroll rows | Right thumbstick Y | — |

### Login screen (`AuthGate.cs`)
- Right controller trigger or any tracked hand index pinch activates `LOGIN` (or Editor-only `SKIP`).
- In the Unity Editor, pressing `Enter` skips login immediately.

### Standalone facade testbed (`FacadeSystem.cs`)
- **Left stick:** walk (or fly vertically while holding left grip) at `8` m/s; **right stick X:** 30° snap turn.
- **Left trigger:** toggle between baked vertex-colour design and live editable lamps.
- **Right trigger:** select nearby lamp, deselect, or place new lamp on building.
- **Right grip:** drag selected lamp along surface.
- **`A` / `B` (`One`/`Two`):** cycle colour / lamp type (selected or default).
- **`X` (`Three`):** delete selected lamp.
- **`Y` (`Four`):** copy selected lamp's colour and power to all lamps of the same type.
- **Right stick Y (selected):** adjust power (`0.1–4`).

## Tools & placement rules (`CorridorMenu` + `CorridorInteractor`)
Tools: `Tool.Lamp`, `Tool.Object`, `Tool.Delete`.
- **Lamp placement** matches `SurfaceMarker.At(normal)` to mount type: ceiling lamps on `Ceiling`, wall lamps on `Wall` (rotated to hit normal), floor lamps (`Bollard`, `Pole`) on `Floor`. Capped at `maxLamps = 40` indoors or `SiteLights.MaxLamps = 1000` on large sites.
- **Object placement** spawns on `Floor` (from built-in primitives, `Resources/Objects`, or downloaded `ModelStore` GLBs).
- **Door click** always takes priority over tool placement (after menu clicks).
- *(Planned: replace direct scene mutation with `Edit` records, undo/redo, 5 cm snapping, and placement previews.)*

## Movement, collision & gravity
- **Horizontal capsule block (`Blocked()`):** radius `0.2` m (`y + 0.35` to `y + 1.55`). Blocked by `Placed`, `Solid`, `SurfaceKind.Wall`, and `LampMarker.Floor`. Includes an escape guard (`!Blocked(target) || Blocked(head.position)`) so the user never gets trapped.
- **Vertical standing (`GroundHeight()`):** sphere cast (`radius = 0.15` m) lets you walk/stand on `Placed` objects or `byNormal` surfaces (stairs and roofs of large models) up to `+0.3` m step height. Teleporting on a large site also snaps rig Y to the floor/roof height.
- **Bounds clamping:** player stays inside `Place` bounds (`0.25` m margin); `Placed.KeepInside()` keeps grabbed/scaled objects within `Placed.Area`.
- **Gravity (`Placed.cs`):** pivot at base. Calls `Physics.SyncTransforms()`, raycasts down, ignores own colliders, lands on floor (`y = 0`) or highest `Placed` beneath.
- **Tree trunk mode (`trunkOnly`):** shrinks a `Placed` object's `Bounds` `BoxCollider` to a thin post (`trunkRadius = 0.25` m) so users can walk under foliage (matching Editor menu `12` for static scene trees).

## Menu (`CorridorMenu.cs`)
World-space panel with **5 pages** (`VisibleRows = 4` scrollable rows per page with ▲/▼ buttons, track/thumb, and right-stick scroll):

| Page | Controls |
|---|---|
| **Lamps** | 12 lamp types (`Downlight`, `Spot`, `Panel`, `Up/Down`, `Sconce`, `Washer`, `Bollard`, `Pole`, `Dome`, `Linear`, `Linear W`, `High bay`), 6 colours (`3000K`–`6500K`, `Red`, `Green`, `Blue`), `Dim -` / `Dim +`, `Apply all` (updates same-mount lamps) |
| **Objects** | 5 built-in primitives (`Sofa`, `Table`, `Chair`, `Cabinet`, `Column`; primitive `Plant` removed) + `My models` button |
| **Edit** | `Bigger` / `Smaller` / `Rotate` (30°), `Raise` / `Lower` / `Gravity`, `Me higher` / `Me lower` (`trackingSpace.y`), `Trunk only`, `Baked design` (toggles `SiteLights.design`) |
| **Room** | Wall paint (`White`, `Beige`, `Grey`, updating `wallReflectance` bounce), floor textures (`Wood`, `Tile`, `Marble`, `Carpet`, `My floor` from `Resources/Floors`), floor tints (`Light`, `Warm`, `Dark`), `Day / Night`, `Logout` |
| **My models** (page 4) | 6 slots per page (`< Prev`, `Sync`, `Next >`), lists downloaded `ModelStore.Local()` GLBs first, then `Resources/Objects` prefabs |

- **Persistent footer:** `Delete`, `Follow` (follows head yaw with 40° dead zone, ignores pitch), `Close`.
- **Fixed-mode drag & resize:** when `Follow` is off, grab the menu background or title to reposition it. Drag the red corner handle at any time to scale (`0.6–2.0`, saved in `PlayerPrefs["menuScale"]`).
- **Status header:** shows active tool, lamp count (+ `>32` warning indoors), live FPS, and `ModelStore.Status`.

## Brand
Red `#eb1b26`, black `#000000`, grey `#cccccc`, dark background `#0a0a0a`. Anton for headlines, Poppins for text, IBM Plex Sans Arabic for Arabic. Startup: logo + `IntroBackdrop` (rings, image, GIF, or 360° video), then login.

## Mixed reality & localization (planned)
- Tabletop scaled model for layout is the planned first MR mode.
- Arabic right-to-left UI (e.g. RTLTMPro + uGUI) is planned after the core UI migrates from `TextMesh` prototypes.
