# 10 — Login, server and sync

## Login — OAuth 2.0 Authorization Code + PKCE (implemented)
Implemented in `Assets/Holoforge/Runtime/Auth/OidcAuth.cs`, `AuthGate.cs`, and `Assets/Holoforge/Editor/DeepLinkManifest.cs`:

1. `OidcAuth.Login()` fetches `/.well-known/openid-configuration`, generates cryptographic `state`, `nonce`, and `code_verifier`, and persists them to `PlayerPrefs` (so the session survives if Quest pauses/kills the app while the browser is open).
2. Opens the account center in the system browser with `code_challenge_method=S256`.
3. Browser redirects back to `holoforgexr://callback` (`DeepLinkManifest.cs` sets `launchMode="singleTask"` and adds the `VIEW`/`DEFAULT`/`BROWSABLE` intent filter during Android Gradle export; `AuthGate` listens to `Application.deepLinkActivated` and checks `Application.absoluteURL`).
4. `OidcAuth.Callback()` validates `state`, posts `code` + `code_verifier` to `token.php`, which adds the confidential client secret server-side.
5. Validates `aud`, `iss`, and `nonce` claims on the ID token; stores `auth.refresh` and `auth.name`.
6. On launch, `AuthGate` calls `OidcAuth.Refresh()`. **Offline start preserves the session**; only an `invalid_grant` response or explicit `Logout()` clears tokens.

### Current configured endpoints (`OidcAuth.cs`)
| Setting | Current value |
|---|---|
| `Issuer` | `https://accounts.shortcircuit.company` |
| `ClientId` | `TwRbhr31SDK6M08N3gzeSA` (public PKCE client id; no secret in APK) |
| `TokenProxy` | `https://shortcircuit.company/holologin/token.php` |
| `Redirect` | `holoforgexr://callback` (post-logout: `holoforgexr://logout`) |
| `Scope` | `openid profile email offline_access` |

### `Login.unity` stage & `IntroBackdrop`
- Menu `11` (`LoginSceneTools.cs`) creates `Assets/Holoforge/Login/Login.unity` with `LoginScreen`, `Logo`, `Title`, `Backdrop` (`IntroBackdrop`), and `Buttons` (`LoginButton`, `SkipButton`, `Status`).
- If `Login.unity` is not in Build Settings, `AuthGate` builds a procedural fallback login panel with `IntroBackdrop`.
- `IntroBackdrop` supports animated turning rings, a static `Texture2D`, an animated GIF (`*.gif.bytes` decoded purely in C# by `GifReader.cs`), or a **360° equirectangular** image, GIF, or `VideoClip` sphere with adjustable `turn360`.
- `SkipButton` and the `Enter` key shortcut are compiled/active **only inside the Unity Editor**.

## Runtime 3D model sync (`ModelStore.cs` — implemented)
`Assets/Holoforge/Runtime/Corridor/ModelStore.cs` already syncs GLB objects at runtime from the live `holologin/` server (full PHP contract in **[17 — Web API & `.hfpack` contract](17-web-api-and-hfpack-contract.md)**):
- Endpoint: `https://shortcircuit.company/holologin/models/`
- Calls `GET list.php` (**currently unauthenticated** `glob('*.glb')`), expects a JSON array of `{ "name": "...", "size": 12345 }`.
- Server-side uploads go through `models/upload.php` (password + CSRF protected, GLB 2.0 header check, 200 MB cap). **Cleanup:** remove `models/hash.php` from production web roots and consolidate duplicate `models/search/*`.
- Downloads missing or size-changed `.glb` files to `Application.persistentDataPath/models/` via `DownloadHandlerFile` + atomic `.tmp` swap (guards against concurrent `Sync()` calls).
- Caches one `GLTFast.GltfImport` per local file path so multiple placed copies share meshes and textures.
- Counts triangles on load: disables shadows above `20,000` triangles, displays `(heavy)` warning above `30,000`, and enables `enableInstancing` on all materials.

## Security status & hardening checklist
- **No client secret in the APK:** kept in `token.php` config outside the web root and out of Git.
- **HTTPS required** for IdP, `token.php`, and model hosting.
- **Planned fixes & architecture blueprint:** see **[16 — Security, encryption & offline auth](16-security-encryption-and-offline-access.md)** for:
  - Non-blocking instant **offline launch** (fixing the current up-to-20 s startup timeout in `AuthGate`/`OidcAuth`).
  - Token lifetime tracking + background **online verification** + **project-level block/revocation detection** without false offline lockouts.
  - **`.hfe` AES-256-GCM encryption** (Android Keystore-wrapped CEK) for downloaded GLB object models and cached room bundles — decrypted in RAM only (`glTFast.LoadGltfBinary`).
  - Encrypted local last-state persistence (`*.state.hfe`) with optional server upload (`baseRevision` + `409` handling).
- **Server-side:** rate-limit `token.php` and code redemption; keep audit logs; remove `.env` files before sharing archives.

## Planned project & edit sync API (not yet implemented in `Assets/`)
| Endpoint | Purpose |
|---|---|
| `GET /vr/projects` | projects assigned to the user |
| `POST /vr/redeem {code, deviceId}` | single-use code, returns a device token for one project |
| `GET /vr/projects/{id}/package` | download `.hfpack` with `ETag` and range support |
| `POST /vr/projects/{id}/edits {baseRevision, edits}` | upload edit log |

- **Package format (`.hfpack`):** zip containing `manifest.json` (format, version, size & SHA-256 per file), `scene.json`, and optional `environment.glb`. Currently imported in the Editor by `HfpackImporter.cs` (menu `14`) without hash/signature verification yet.
- **Conflicts:** send the edit log, not the whole project; server rejects stale `baseRevision` with `409`; uploaded edits arrive as a proposal for approval on the web.
