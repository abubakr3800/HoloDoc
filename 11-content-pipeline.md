# 11 — Content pipeline

## Building interiors
Where only exterior images of a building exist, Holoforge is where interiors are designed.

1. Import DWG (ODA to DXF) or draw.
2. Clean the drawing: closed rooms, shared walls, door arcs.
3. Define rooms, openings (solid or glass), stairs, entrance door.
4. Place fixtures and attach IES files; assign materials.
5. Check scale against two known dimensions.
6. Publish `.hfpack`.

## Exterior from images
Straighten each facade photo, crop to its real width and height, apply to a simple box following the plan footprint. Do not place real lights on a texture that already contains baked lighting.

## Existing 3D building models
In Blender: apply transforms, metres, one object per room (`Room_<id>`), one per door (`Door_<roomA>_<roomB>`), origin at room floor centre, merge by material, reduce triangles, export GLB per room. A model without interiors or clean separation is faster to redraw in Holoforge.

## Objects and textures
| Item | Budget (starting point) |
|---|---|
| Object | ≤ 30 000 triangles, 1–2 materials |
| Texture | 1024 px, 2048 for hero surfaces, ASTC |
| Room | ≤ 100 000 triangles |

Use only assets whose licence allows commercial use (for example CC0 libraries). Record source and licence per asset.

## Adding content after the build
- **GLB:** loaded with glTFast at run time. Its shaders and variants must be included in the build (materials in `Resources`, or shader build settings), otherwise they are missing or magenta on device. Test this in a player build, not only in the Editor.
- **IES:** parsed by `IesProfile`.
- **Images:** `Texture2D.LoadImage` for floors and walls; limit the size.

A server manifest lists files with size and hash; the app downloads once and caches.

## Adding a fixture type inside Unity
1. Copy `name.ies` into `Catalog/` as `name.ies.txt`.
2. Assets > Create > Holoforge > Fixture.
3. Set id, name, mount, colour temperature, IES, body prefab (no Light component, pivot at the mounting point).
4. Add the asset to the catalogue list; the menu builds itself from it.
