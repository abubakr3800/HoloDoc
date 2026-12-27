# 09 — Interaction and UI

## Controls
| Action | Controller | Hand |
|---|---|---|
| Use current tool (add, delete, open door, teleport) | trigger | index pinch |
| Grab and drag | grip | middle pinch |
| Move / turn | left stick / right stick (30° steps) | teleport |
| Jump | A | — |
| Menu | B or Y | menu gesture (`OVRInput.Button.Start`) |
| While holding: distance / size | stick | menu buttons |

One `Pointers.Read` call returns the same state for both input types.

## Tools
Select, Add fixture, Add object, Delete. A tool receives pointer state and emits `Edit` records; it never changes data directly.

Placement rules: ceiling fixtures on ceilings, wall fixtures on walls (aligned to the normal), floor fixtures on floors. Snap to 5 cm; show a preview before placing.

## Movement and collision
Test a capsule (radius 0.2 m, from knee to head) at the target before moving. Block on walls, objects and fixture posts. Only the rig moves; never move the tracked camera. Keep acceleration off and offer teleport for comfort.

## Gravity
Objects have their pivot at the base and a gravity flag. A downward cast finds the floor or another object, **ignoring the object's own colliders**; call `Physics.SyncTransforms` after moving transforms by script.

## Menu
Pages: Fixtures, Objects, Edit, Room, Project. Lists come from the catalogue and **page or scroll**, so new items always have a place. Modes: **Follow** (follows head yaw with a dead zone of about 40°, ignores pitch) and **Fixed**. Build with world-space UI and Meta ray/poke interactors, or simple collider buttons for prototypes. Arabic needs right-to-left shaping (for example RTLTMPro with uGUI).

## Brand
Red `#eb1b26`, black `#000000`, grey `#cccccc`, dark background `#0a0a0a`. Anton for headlines, Poppins for text, IBM Plex Sans Arabic for Arabic. Startup: logo over a light 3D backdrop, then login.

## Mixed reality
Tabletop model (scaled) for layout is the natural first MR mode. Placing virtual light on a real room is only approximate and does not remove the real lighting.
