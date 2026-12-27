# 08 — Lighting

## Two separate things
| | Calculated values | Rendered picture |
|---|---|---|
| Source | Core `IesProfile` + `DirectLight` | URP lights and lightmaps |
| Unit | candela, lux | screen colour |
| May be quoted to a client | direct lux, with its limits stated | no |

URP does not compute photometric units for you. Direct-only lux ignores reflected light; do not present it as total illuminance, and use DIALux for design verification.

## IES
Unity's IES import works at edit time, so files that arrive after the build need `IesProfile` (Type C, TILT=NONE; other files raise an error). `FixtureLight.Cookie` converts a profile to a spot-light cookie. A spot covers less than a hemisphere; up-lights need a second light aimed up.

## Calibration
`IntensityPerCandela` and tone mapping set the link between candela and brightness. Calibrate once: one room, one fixture, known mounting height; compare with a DIALux render; then freeze the value.

## Real-time limits
On mobile URP, at most **32 lights are visible per camera in Forward+** (including the main light); in Forward the additional-light limit is 32 and each object takes at most 8. Lights beyond the limit are dropped.

## Target design: three tiers
| Tier | Role |
|---|---|
| Per-room lightmap computed on device | all fixtures, direct light with shadows |
| A few real-time lights | moving objects, highlights (do not add the same light twice) |
| Emissive fixture geometry (unlit) | shows which lamps are on |

Unity's lightmapper is an Editor feature, so on-device baking is own code: texel positions per surface, `DirectLight.Bake` moved to Burst jobs or a compute shader, result in a texture sampled by a custom shader. Re-bake only the edited room and rooms that see it. Keep one layer per control group if memory allows, so dimming is instant. Store neighbour contributions separately, so a door state is a blend.

**Gate G2 — baking.** One room of agreed size with 200 fixtures.
Pass: result within an agreed tolerance of `DirectLight`, no leaking through walls, re-bake time acceptable, 72 Hz held.
Fallback: bake on the server when publishing; edits preview with real-time lights until re-published.

## Indirect light
Start with a per-room ambient term (flux × average reflectance / room surface area). Label it an approximation. A radiosity pass is a later option.

## Shadows
Real-time shadows are expensive: give them to a few lights chosen by nearness to objects, never to the camera. Add a soft contact shadow sprite under each object.

## Colour
CCT to RGB for appearance only. Keep CRI and spectrum as catalogue data; the renderer does not simulate them.
