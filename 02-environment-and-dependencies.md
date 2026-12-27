# 02 — Environment and dependencies

## Tools
| Tool | Version | Purpose |
|---|---|---|
| Unity Editor | 6.3 LTS (6000.3) | with Android Build Support, OpenJDK, SDK and NDK |
| Meta XR Simulator | matching the Meta SDK | input and logic checks without a headset; not for performance |
| Meta Quest Developer Hub / adb | current | install, logs |
| OVR Metrics Tool, RenderDoc | current | performance |
| .NET SDK | 8 | run the Core tests |
| Node.js | 22 | web app and bundling `plan-kernel` |
| PHP with cURL, MySQL | 8.1+ | API and token proxy |
| Blender | 4.5 LTS | model cleanup and conversion |
| ODA File Converter | current | DWG to DXF |

## Unity packages
| Package | Id | Source | Used by |
|---|---|---|---|
| Universal RP | `com.unity.render-pipelines.universal` | 3D URP template | rendering |
| XR Plug-in Management | `com.unity.xr.management` | Unity registry | XR startup |
| OpenXR | `com.unity.xr.openxr` | Unity registry | headset runtime |
| Unity OpenXR: Meta | `com.unity.xr.meta-openxr` | Unity registry | passthrough, MR |
| Meta XR All-in-One SDK (210) | `com.meta.xr.sdk.all` | Asset Store | camera rig, hands, input, Building Blocks |
| Input System | `com.unity.inputsystem` | registry | editor input |
| glTFast (6.x) | `com.unity.cloud.gltfast` | by name | GLB import, including at run time |
| Newtonsoft JSON | `com.unity.nuget.newtonsoft-json` | by name | plan and server JSON |
| Burst, Collections, Mathematics | `com.unity.burst`, `.collections`, `.mathematics` | registry | lightmap baking jobs |
| PuerTS Core + QuickJS (3.0.4) | `com.tencent.puerts.core`, `.quickjs` | release tarballs | only if `plan-kernel` runs on device (gate G1) |

Choose HDRP or XR Interaction Toolkit for nothing here: HDRP does not target this device, and Meta's input APIs already cover interaction.

## Dependencies by feature
| Feature | Unity packages | Own code | Server |
|---|---|---|---|
| Room geometry | URP | Core `WallCutter` or `plan-kernel` | — |
| Lighting | URP, Burst | Core `IesProfile`, `DirectLight` | — |
| Hands, controllers | Meta SDK, OpenXR | `Pointers` | — |
| Scenes, portals | — | Core `Visibility`, `SceneRouter` | — |
| Login | Newtonsoft | `OidcAuth` | `token.php`, account center |
| Projects | — | Core `HfPack` | API |
| Runtime models | glTFast | catalogue | file hosting |

## Web and server libraries
| Part | Libraries |
|---|---|
| `packages/plan-kernel` | `clipper2-js ^1.2.4`, `earcut 3.0.2`; dev: TypeScript, Vitest, fast-check |
| `apps/web` | `three 0.187.0` (includes `fflate`), `immer 11.2.9`, `vite 8.3.6`, Vitest |
| `apps/api-php` | plain PHP, MySQL, no Composer |
| `apps/api` | Laravel 12, Sanctum, Horizon, `opis/json-schema` |
| `workers/blender-convert` | Python 3.12, Flask, Gunicorn, Blender |
| `workers/dwg-convert` | Python/Flask with ODA File Converter |

Pin every version in source control (`Packages/manifest.json`, `packages-lock.json`). Keep local tarballs in a shared folder inside the repository, not in a personal Downloads folder.
