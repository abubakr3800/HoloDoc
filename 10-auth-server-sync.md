# 10 — Login, server and sync

## Login (authorization code with PKCE)
1. App creates `state`, `nonce`, `code_verifier` and saves them.
2. Opens the account center in the system browser.
3. Browser returns to `holoforgexr://callback` (`DeepLinkManifest.cs` adds the intent filter; `Application.deepLinkActivated` receives it).
4. App checks `state`, sends code and verifier to `token.php`, which adds the client secret.
5. App checks `aud`, `iss`, `nonce`; stores the refresh token.
6. Offline start is allowed with a stored session; `invalid_grant` or Logout ends it.

Client registration: redirect `holoforgexr://callback`, post-logout `holoforgexr://logout`, scopes `openid profile email offline_access`. Set `Issuer`, `ClientId`, `TokenProxy` in `OidcAuth.cs`. The account center must advertise `S256` in `code_challenge_methods_supported`.

## Security requirements
- No secret in the APK. The config file stays outside the web root and out of Git.
- HTTPS with a trusted certificate.
- Encrypt tokens with an Android Keystore key before release.
- Rate-limit `token.php` and code redemption; keep audit logs.
- Remove `.env` files before sharing project archives; rotate any that were shared.

## Projects and codes
| Endpoint | Purpose |
|---|---|
| `GET /vr/projects` | projects assigned to the user |
| `POST /vr/redeem {code, deviceId}` | single-use code, returns a device token for one project |
| `GET /vr/projects/{id}/package` | download with `ETag` and range support |
| `POST /vr/projects/{id}/edits {baseRevision, edits}` | upload |

Codes are short-lived, single use, without look-alike characters, and marked used only after the download is confirmed. A downloaded project cannot be withdrawn from a headset that never reconnects; use an expiring licence if that matters.

## Package
`.hfpack` = zip of `manifest.json` (format, version, units, size and SHA-256 per file), `scene.json` (the plan) and `environment.glb`. `HfPack.Read` verifies hashes. Hashes detect damage, not forgery: add a server signature over the manifest.

The web app needs a **Publish** action that uploads the package and records the revision.

## Upload and conflicts
Send the edit log, not the project. The server rejects a stale `baseRevision` with 409; the app then shows the newer revision and lets the user re-apply. Uploaded edits arrive as a proposal that someone approves on the web. Validate every edit server side (ids exist, values in range).
