# Corridor Test Scene — Setup & Controls

*English structured edition of the root [README-corridor.md](../../README-corridor.md).*

## Setup Steps

1. Copy the `Assets` folder into the Unity project (new files only).
2. Run **`Holoforge > 3 - Build corridor test scene`**.
3. Open **Meta > Tools > Building Blocks** and add:
   - **Hand Tracking**
   - **Controller Tracking**
   - *(Do **not** add Camera Rig — it is already in the scene.)*
4. Select `OVRCameraRig`, and in **OVRManager** set **Hand Tracking Support = Controllers And Hands**.
5. Open **Meta > Tools > Project Setup Tool > Android** and click **Fix All**.
6. Press **`Ctrl+S`**. In **Build Profiles (Meta Quest)**, verify that **`CorridorTest`** is enabled in the **Scene List**, then **Build And Run**.

## Controls

Primary action uses **Trigger** (controller) or **Index Pinch** (hand tracking):

| Target | Action |
|---|---|
| On a lamp | Drag to reposition. Release while pointing at the floor to **delete**. |
| On the ceiling | Create a **new lamp** (up to **40** lamps max). |
| On the floor | **Teleport** to that position. |
