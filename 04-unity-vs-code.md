# 04 — What depends on Unity, on C#, on the server and on art

## Legend
- **Text** — can be produced entirely as source files (by a developer or an AI assistant) and reviewed in Git.
- **Editor** — needs clicks in Unity.
- **Device** — can only be judged on a Quest.
- **Art** — needs a modelling or texturing tool.

## Responsibility matrix
| Area | Pure C# | Unity C# | Unity Editor | Server/Web | Art | Heaviest dependency |
|---|---|---|---|---|---|---|
| Plan data, validation | ● | | | schema | | Holoforge schema |
| IES and lux | ● | | | | IES files | correct photometry data |
| Walls and openings | ● | mesh | | | | Core |
| Rendering of lights | | ● | URP settings | | | **Unity URP and the device** |
| Lightmap baking | maths | jobs, textures | | optional worker | | **custom code and the device** |
| Rooms, doors, portals | visibility | ● | | | | Unity scenes |
| Hands and controllers | | ● | Building Blocks | | | **Meta SDK** |
| Menu | | ● | optional prefabs | | icons | Unity UI |
| Fixture and object catalogue | model | loader | assets, prefabs | hosting | ● | **Art** |
| Undo and save | ● | file I/O | | | | Core |
| Login | | ● | manifest | proxy, IdP | logo | **account center** |
| Project download, upload | package | network | | ● | | **backend** |
| Textured exterior | | loader | import settings | | ● | **Art** |

## What can be written as text and what cannot
| Task | Text | Editor | Device |
|---|---|---|---|
| Core library and its tests | ● | | |
| Gameplay scripts, editor menu tools | ● | compile check | behaviour |
| Procedural rooms and furniture | ● | | look, speed |
| Server endpoints, web export | ● | | |
| Importing SDKs, Building Blocks, signing | | ● | |
| Prefabs, materials, URP tuning | partly | ● | ● |
| Comfort, hand accuracy, frame rate | | | ● |
| Realistic models and textures | | import | ● |

## Where the risk is
1. **Device performance** — lights, shadows, draw calls.
2. **Photometric credibility** — calibration against a reference.
3. **Third-party change** — Unity and Meta SDK upgrades. Freeze versions during a milestone.
4. **Content** — slow model production blocks the look long before code does.

## Unity Editor or C#?
Put in **C#**: anything generated from project data (rooms, lights, menu lists), rules, save, sync.
Put in the **Editor**: project settings, SDK blocks, hand-made prefabs, materials, the fixture catalogue.
Never hand-build in a `.unity` scene anything that comes from a project file, because downloaded projects arrive after the APK is built.
