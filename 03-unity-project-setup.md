# 03 — Unity project setup

Steps marked **Editor** are manual clicks. Steps marked **Script** can be a menu command (`src/Unity/Editor/HoloforgeSetup.cs`).

| # | Step | How |
|---|---|---|
| 1 | New project, Unity 6.3 LTS, **3D URP** template | Editor (Hub) |
| 2 | Install registry packages | Script |
| 3 | Build Profiles > **Meta Quest** > Switch Platform | Editor |
| 4 | IL2CPP, ARM64, Linear, Vulkan, ASTC | Script |
| 5 | Import Meta XR All-in-One | Editor (Asset Store) |
| 6 | PuerTS (only after gate G1): *Add package from disk*, **core before quickjs**, using the release `.tar.gz` assets, not "Source code" | Editor |
| 7 | XR Plug-in Management: OpenXR for Android and Standalone | Editor |
| 8 | Meta > Tools > Project Setup Tool > **Fix All** | Editor |
| 9 | Scene: Building Blocks **Camera Rig**, **Hand Tracking**, **Controller Tracking** | Editor |
| 10 | OVRManager > Quest Features: **Hand Tracking Support = Controllers And Hands**; Tracking Origin = **Floor Level** | Editor |
| 11 | URP asset: MSAA 4x, HDR off, additional light shadows on, **Light Cookies** on | Editor or script |
| 12 | Renderer: **Forward+**; no on-tile post-processing feature | Editor or script |
| 13 | Package name `com.shortcircuit.holoforgexr` | Editor |
| 14 | With PuerTS: **Tools > Generate il2cpp > Reflection Mode** before building | Editor |

## Repository
```
UnityProject/
  Assets/Holoforge/
    Core/        copy of src/Core/*.cs, with an .asmdef that has "No Engine References"
    Engine/  XR/  App/
    Catalog/     FixtureDefinition and object assets
    Editor/
  Packages/      manifest.json and local tarballs
```
Use Git with LFS for models and textures. Set *Asset Serialization = Force Text* and *Visible Meta Files*. Never commit keystores or secrets.

## Build and install
1. Save scenes and check the Scene List.
2. **Build** (APK outside `Assets`).
3. Install with `adb install -r app.apk` (adb is under the Editor's `AndroidPlayer/SDK/platform-tools`), or publish to a Meta release channel.
4. Logs: `adb logcat -s Unity`.

## Common setup errors
| Symptom | Cause and fix |
|---|---|
| `Newtonsoft` or `Puerts` namespace not found | package missing before the scripts were added |
| PuerTS "invalid dependencies" | the source folder was added; use release assets |
| `Puerts_il2cpp.cpp not found` | generate il2cpp files |
| No hands | Hand Tracking block or OVRManager setting missing |
| Play mode cannot move | XR Simulator not activated |
