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

## Tasks
Estimates are planning assumptions in working days for one person familiar with the tool. Re-estimate after gates G1 and G2.

| ID | Task | Role | Needs | Days | Done when |
|---|---|---|---|---|---|
| T01 | Decisions in 01 | LEAD | — | 2 | written and agreed |
| T02 | Repository, Unity project, CI build | UNITY | T01 | 3 | empty app runs at 72 Hz with hands |
| T03 | Core into Unity with tests | UNITY | T02 | 2 | tests pass |
| T04 | **Gate G1** geometry source | UNITY | T02 | 5 | decision recorded |
| T05 | **Gate G2** baking | GFX | T03 | 10 | decision recorded |
| T06 | Schema additions, Publish action | WEB | T01 | 8 | package on server |
| T07 | Reference projects from DWG | WEB, LE | T06 | 5 | three packages |
| T08 | Package loading and room generation | UNITY | T04, T07 | 10 | matches web dimensions |
| T09 | Doors, portals, stairs, exterior | UNITY | T08 | 10 | 12 checklist: leaks |
| T10 | Pointers, locomotion, collision | UNITY | T02 | 5 | hands and controllers |
| T11 | Menu with paging and catalogue | UNITY | T10 | 8 | new asset appears without code |
| T12 | Edits, undo, save | UNITY | T08, T10 | 8 | survives restart |
| T13 | IES lights and calibration | GFX, LE | T05 | 8 | agreed tolerance |
| T14 | Fixture and object catalogue | ART, LE | T11 | 15 | first release set |
| T15 | Login and token storage | BE, UNITY | T02 | 5 | Keystore, logout, offline |
| T16 | Projects, codes, download | BE, UNITY | T06, T15 | 8 | offline after first load |
| T17 | Upload, conflicts, approval | BE, WEB, UNITY | T12, T16 | 10 | 409 handled |
| T18 | Runtime GLB, IES, textures | UNITY | T11, T16 | 8 | works in player build |
| T19 | Performance on largest project | GFX | T09, T13 | 8 | budgets met |
| T20 | Acceptance and release | LEAD, all | all | 5 | checklist passed |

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

Parallel tracks from day one: **app** (T02–T12), **lighting** (T05, T13), **web/backend** (T06, T15–T17), **content** (T14).

Later, separately planned: mixed reality, Arabic UI, multi-user sessions, server-side rendering of reports.

## Working agreement
Branch per task, review before merge, versions frozen per milestone, every build numbered and listed with its test result.
