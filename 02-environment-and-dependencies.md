# 02 — Environment and dependencies

## Tools
| Tool | Version | Purpose |
|---|---|---|
| Unity Editor | 6.3 LTS (6000.3) | with Android Build Support, OpenJDK, SDK and NDK |
| Meta XR Simulator | matching the Meta SDK | input and logic checks without a headset; not for performance |
| Meta Quest Developer Hub / adb | current | install, logs |
| OVR Metrics Tool, RenderDoc | current | performance |
| .NET SDK | 8 | run planned Core unit tests |
| Node.js | 22 | web app and bundling `plan-kernel` |
| PHP with cURL, MySQL | 8.1+ | API, `token.php`, and GLB `list.php` |
| Blender | 4.5 LTS | model cleanup and conversion |
| ODA File Converter | current | DWG to DXF |

## Unity packages (referenced by `HoloforgeSetup.cs` and C# imports)
| Package | Id | Source | Used by (confirmed in `.cs`) |
|---|---|---|---|
| Universal RP | `com.unity.render-pipelines.universal` | 3D URP template | `CorridorSceneBuilder`, `ShadowSettings`, `Palette`, shaders (`SiteLit`, `FacadeLit`, `FacadeBaked`, `SC/LeafWind`) |
| XR Plug-in Management | `com.unity.xr.management` | `HoloforgeSetup` menu 1 | XR startup |
| OpenXR | `com.unity.xr.openxr` | `HoloforgeSetup` menu 1 | headset runtime |
| Unity OpenXR: Meta | `com.unity.xr.meta-openxr` | `HoloforgeSetup` menu 1 | passthrough, MR |
| Meta XR All-in-One SDK | `com.meta.xr.sdk.all` | Asset Store | `OVRCameraRig`, `OVRManager`, `OVRInput`, `OVRHand`, `OVRPlugin` (`AuthGate`, `CorridorInteractor`, `FacadeSystem`, `Building`) |
| Input System | `com.unity.inputsystem` | `HoloforgeSetup` menu 1 | Editor Enter shortcut in `AuthGate` |
| glTFast (6.x) | `com.unity.cloud.gltfast` | `HoloforgeSetup` menu 1 | `ModelStore` runtime GLB loading; `GltfShaders` (menu 7) |
| Newtonsoft JSON | `com.unity.nuget.newtonsoft-json` | `HoloforgeSetup` menu 1 | `OidcAuth`, `ModelStore`, `KernelBenchmark`, `HfpackImporter` |
| Burst, Collections, Mathematics | `com.unity.burst`, `.collections`, `.mathematics` | `HoloforgeSetup` menu 1 | reserved for future baking jobs |
| PuerTS Core + QuickJS | `com.tencent.puerts.core`, `.quickjs` | release tarballs | `KernelHost` / `KernelBenchmark` (Gate G1) |

Built-in .NET / Unity modules also used directly in code:
- `System.IO.Compression` (`ZipArchive` in `HfpackImporter`)
- `System.Security.Cryptography` (`SHA256`, `RandomNumberGenerator` in `OidcAuth`)
- `UnityEngine.Networking` (`UnityWebRequest` in `OidcAuth`, `ModelStore`)
- `UnityEngine.Video` (`VideoPlayer` in `IntroBackdrop` 360° video)
- `UnityEditor.Android` (`IPostGenerateGradleAndroidProject` in `DeepLinkManifest`)

Do not use HDRP or XR Interaction Toolkit here: HDRP does not target Quest, and Meta's input APIs cover interaction.

## Dependencies by feature
| Feature | Unity packages / APIs | Code in `Assets/Holoforge/` | Server / External |
|---|---|---|---|
| Multi-scene building | `SceneManager`, URP | `Building`, `Place`, `Door`, `HfpackImporter`, `ProjectBuilder` | exported `.hfpack` (Editor) |
| Indoor lighting & shadows | URP Forward+, `Light`, `ReflectionProbe` | `LampMarker`, `HungMeshes`, `ShadowManager`, `Atmosphere` | — |
| Large-site facade lighting | `GraphicsBuffer`, `RenderMeshInstanced` | `SiteLights` (`SiteLit`), `FacadeSystem` (`FacadeLit`/`FacadeBaked`) | optional `Resources/Facade/*.csv` |
| Hands & controllers | Meta SDK, OpenXR | `CorridorInteractor`, `AuthGate`, `FacadeSystem` | — |
| In-VR menu & editing | URP Unlit, `TextMesh`, `Physics` | `CorridorMenu`, `Placed`, `Look`, `SurfaceMarker`, `Solid` | — |
| Login & intro backdrop | Newtonsoft, `UnityWebRequest`, `VideoPlayer` | `OidcAuth`, `AuthGate`, `IntroBackdrop`, `GifReader`, `DeepLinkManifest` | `accounts.shortcircuit.company`, `holologin/token.php` |
| Runtime GLB catalogue | glTFast, Newtonsoft, `UnityWebRequest` | `ModelStore`, `GltfShaders` | `shortcircuit.company/holologin/models/` |
| Kernel trial (Gate G1) | PuerTS + QuickJS, Newtonsoft | `KernelHost`, `KernelBenchmark` | `Resources/plan-kernel.js`, `hf-bridge.js` |

## Web and server libraries (from platform architecture)
| Part | Libraries |
|---|---|
| `packages/plan-kernel` | `clipper2-js ^1.2.4`, `earcut 3.0.2`; dev: TypeScript, Vitest, fast-check |
| `apps/web` | `three 0.187.0` (includes `fflate`), `immer 11.2.9`, `vite 8.3.6`, Vitest |
| `apps/api-php` | plain PHP, MySQL, no Composer |
| `apps/api` | Laravel 12, Sanctum, Horizon, `opis/json-schema` |
| `workers/blender-convert` | Python 3.12, Flask, Gunicorn, Blender |
| `workers/dwg-convert` | Python/Flask with ODA File Converter |

Pin every version in source control (`Packages/manifest.json`, `packages-lock.json`). Keep local tarballs in a shared folder inside the repository, not in a personal Downloads folder.
