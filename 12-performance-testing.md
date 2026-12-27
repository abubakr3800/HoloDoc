# 12 — Performance and testing

## Budgets (Meta guidance for Quest 3)
72 Hz minimum, under 200 draw calls and 1.5 million triangles per frame. Visible real-time lights: see 08.

## Techniques
Deactivate unseen rooms; merge static meshes per room and material; share materials (SRP Batcher); LODs for models; ASTC textures; MSAA 4x; foveated rendering; no heavy post-processing; no per-frame scene searches; recompute lighting only on change.

## Test levels
| Level | What | Where |
|---|---|---|
| Unit | Core | `dotnet run --project src/CoreTests` |
| Editor | generation from reference plans, save/load | Unity Test Framework |
| Simulator | tools, menu, doors, login screen | Meta XR Simulator |
| Device | frame rate, hands, comfort, deep link, offline | Quest 3 |

## Reference content
Keep in Git: a one-room calibration plan (with DIALux result), a small building, and the largest expected building.

## Acceptance checklist per release
- [ ] Holds 72 Hz in the heaviest room (OVR Metrics Tool)
- [ ] No light leaks through closed walls or doors
- [ ] Dimensions match the web within 1 cm
- [ ] Edits survive restarting the app
- [ ] Starts and opens a downloaded project in flight mode
- [ ] Login, logout, expired session
- [ ] Damaged or oversized package is refused
- [ ] Hands and controllers both complete every task
