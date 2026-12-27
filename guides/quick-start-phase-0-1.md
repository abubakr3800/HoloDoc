# Quick Start Guide — Phases 0 & 1

> **Important:** Add files strictly in this order because `KernelHost.cs` will not compile without PuerTS installed first.

*English structured edition of the root [README.md](../../README.md).*

## Phase 0 — Base Quest Project & Hand Tracking

1. Create a new **Unity 6.3 LTS** project using the **Universal 3D** template.
2. Copy **only** `Assets/Holoforge/Editor` and `Assets/Holoforge/Resources` into the project.
3. From the **Holoforge** menu, run **`1 - Install Unity packages`**.
4. Open **Build Profiles**, select **Meta Quest**, click **Switch**, then run **`Holoforge > 2 - Apply Quest player settings`**.
5. Download and import **Meta XR All-in-One SDK** from the Unity Asset Store.
6. Open **Project Settings > XR Plug-in Management > Android**, enable **OpenXR**, then apply the **Meta XR Project Setup Tool**.
7. Create a new scene, delete the **Main Camera**, and from **Meta > Tools > Building Blocks** add **Camera Rig** and **Hand Tracking**.
8. **Build and Run.**
   - **Success criteria:** Hands are visible on headset and performance holds steady at **72 Hz** (verify with **OVR Metrics Tool**).

## Phase 1 — PuerTS & Kernel Benchmark

1. From the **PuerTS releases page (`Unity_v3.0.4`)**, download **`PuerTS_Core`** and **`PuerTS_Quickjs`**, and extract them into a folder **outside `Assets/`**.
2. Open **Package Manager > Add package from disk**: install **`core` first**, then **`quickjs`**.
3. Copy `Assets/Holoforge/Runtime` into the project.
4. Create two materials:
   - `Wall` (`URP/Lit`)
   - `Glass` (`URP/Lit`, **Transparent**, alpha ≈ `0.3`)
5. Create an empty `GameObject`, attach the **`KernelBenchmark`** component, and assign the `Wall` and `Glass` materials to its slots.
6. **Build and Run**, and record/photograph the timing numbers displayed in front of you.
7. Enable **Stress Test** and repeat the measurement.

## Debugging Logs

View runtime errors with:

```bash
adb logcat -s Unity
```

## Notes

- `plan-kernel.js.txt` is the pre-bundled kernel output. Whenever the kernel changes, re-bundle it and replace the file.
- Lighting in this phase is temporary (one light per room with no shadows), so light may visibly leak between rooms.
- Collision and locomotion are not implemented in this phase; movement is by physically walking.
