# 07 — World: rooms, doors, windows, exterior

## Data to geometry
The plan (`holoforge.environment/1`) stores metres, X/Z on the floor, Y up; shared `vertices`; each `Room.ring` counter-clockwise; `Level.openings` (door or window with edge, offset, width, height, sill, hinge, swing); `stairs`; `fixtures`; `ies`; `models`.

For each room: floor and ceiling from the ring, one wall per edge with openings cut (`WallCutter`), door leaf and window glass as separate objects, one collider set. Give every generated object the id it came from.

**Gate G1 — geometry source.** Run `plan-kernel` on the device through PuerTS and build the largest reference project.
Pass: opening a project and editing one room are acceptable to users on a Quest 3 (agree the numbers first, for example 2 s and 0.3 s).
Fallback: port the needed `plan-kernel` functions to C# with its test cases.

Handedness: Holoforge/three.js is right-handed, Unity left-handed. Negate Z and reverse triangle order in one place only. glTFast converts by negating X, so GLB content placed into kernel geometry needs a 180° turn about Y. Add a test scene with asymmetric markers.

## Schema additions
| Field | Purpose |
|---|---|
| door kind: solid or glass | visibility and light through a closed door |
| glass transmission | how much light passes |
| entrance door | start point from the exterior |
| exterior facade | image or model for the outside |

## One scene per room
Create scenes at run time with `SceneManager.CreateScene`. A scene organises objects; **it does not isolate light**. Isolation comes from deactivating unseen rooms and, between visible rooms, from URP Rendering Layers or separate lightmaps.

## Portals
| Opening | Neighbour rendered | Light passes |
|---|---|---|
| Solid door, closed | no | none |
| Door open | yes | all |
| Glass door or window | yes | transmission |
| Window to outside | exterior | daylight |

`Visibility.Rooms` returns the active set, limited to two openings in depth. Preload a neighbour before its door starts to open. Because users see through open doors, rooms keep their true positions in the building.

## Doors as interaction
Point and select: rotate the leaf about its hinge (0.3–0.5 s), activate the neighbour, let the user walk or teleport through. A short fade is needed only when moving to a place that is not loaded next to the user (another floor by menu, or exterior).

## Stairs
Walk on a ramp collider along the flight; teleport is the comfortable alternative. Offer both.

## Exterior
A light shell: facade texture or low-poly model matching the plan footprint, ground, sky (`Skybox/Procedural` material kept in `Resources`), one directional sun. Indoor lamps are inactive outside. Day/night changes sun intensity, sky exposure and ambient so outdoor fixtures can be judged.
