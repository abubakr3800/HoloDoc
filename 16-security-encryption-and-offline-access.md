# 16 — Security, File Encryption, Server Save & Offline-First Auth Blueprint

> **Purpose:** This document captures **required fixes and additional functions** before we implement them in C# and server code. Use it as the specification for turning these items into a concrete implementation plan. *(No `.cs` files have been modified for these items yet.)*

---

## 1. Current Gaps Found in the Codebase

| Area | Current behavior (from `.cs` read) | Risk / problem |
|---|---|---|
| **Offline launch speed** | `AuthGate.Start()` calls `OidcAuth.Refresh()` → `Discover()` (10 s timeout) + `Token()` (10 s timeout) | App can block **up to 20 s** on a dark screen when launched without internet |
| **Token lifetime & grace window** | `OidcAuth` only checks `PlayerPrefs.HasKey("auth.refresh")`; does not store `expires_at`, `last_verified_at`, or offline policy | No visibility into token expiry or how long the user has been offline |
| **Project block / revocation check** | `OidcAuth.Refresh()` only checks if the *account* refresh token is valid | Cannot detect when a user is **blocked from a specific project** after going back online |
| **Token storage** | Refresh token, name, nonce, state, verifier stored in plain **`PlayerPrefs`** | Readable on rooted/backup-accessible device |
| **Downloaded object models** | `ModelStore` saves raw `.glb` files in `Application.persistentDataPath/models/*.glb` | Any user can plug in USB / `adb` and copy raw GLB assets out of the headset |
| **Room model caching** | `.hfpack` is currently Editor-imported into the APK (no encrypted runtime room cache) | Future downloaded rooms/buildings would be exposed as plain zips/GLBs |
| **Model & package integrity** | `models/list.php` is unauthenticated `glob('*.glb')` returning only `name` + `size`; `.glb` files are served statically; `models/hash.php` is an unprotected hash helper | Vulnerable to tampering, unauthenticated scraping, and exposure of admin utilities (see [17](17-web-api-and-hfpack-contract.md)) |
| **Holoforge `api-php` deployment gate** | `apps/api-php/api/v1` (`builder-projects`, `revisions`, `format=hfpack`, `PUT` with `409 stale`) is **under deployment** | Do not wire Unity to those endpoints until confirmed live |
| **Local state & server save** | Only `FacadeSystem` saves locally (`_v4.json`); indoor edits only stay in memory (`Building.Stash()`) | Closing the app loses indoor/site edits; no optional server upload yet |

---

## 2. Saving & Loading a Scene on a Server (Web + API + Unity)

### Recommended storage model: **Immutable Base Package + Append-Only Edit Log**
Never overwrite the original published building file on every small edit. Split storage into two pieces:

| Piece | Immutable? | Stored on Server | Cached on Quest |
|---|---|---|---|
| **Base package** (`project_{id}_r{rev}.hfpack` or room `.glb`s) | Yes (per revision) | Object storage / CDN behind signed URL | Encrypted local cache (`*.hfe`) |
| **Edit log / saved state** (`edits[]` + optional snapshot) | Append-only / versioned | MySQL / API (`baseRevision`) | Encrypted local file (`*.state.hfe`) written atomically |

### Server API contract (needed for Web + Unity)
| Endpoint | Auth | Purpose |
|---|---|---|
| `GET /vr/projects` | User bearer token (or device token) | List projects assigned to user + per-project `accessStatus` (`active`, `blocked`, `expired`), `latestRevision`, `licenseExpiresAt` |
| `POST /vr/redeem {code, deviceId}` | Optional / signed | Redeem single-use code → project-scoped device entitlement |
| `GET /vr/projects/{id}/access` | Bearer + `deviceId` | Lightweight online check: `{ allowed, reason, minAppVersion, latestRevision, keyVersion, offlineGraceDays, serverTime }` |
| `GET /vr/projects/{id}/package?rev={r}` | Bearer | Returns signed/encrypted download or presigned short-lived URL + `manifest.json` (`sha256`, `signature`, `ETag`, range support) |
| `GET /vr/projects/{id}/models` | Bearer | Replaces unauthenticated `list.php`: returns `{ id, name, version, size, sha256, url, encAlgo, keyId }` |
| `POST /vr/projects/{id}/key` | Bearer + `deviceId` | Returns wrapped Content Encryption Key (**CEK**) scoped to this user/device/project (never hardcoded in APK) |
| `GET /vr/projects/{id}/state` | Bearer | Optional: fetch latest approved/draft saved state (`baseRevision`, `edits[]` or snapshot) |
| `POST /vr/projects/{id}/edits` | Bearer | Optional upload: `{ baseRevision, clientStateId, edits[] }` → `200` (accepted as proposal) or **`409`** (stale revision — prompt user to sync/merge) |

### Local last-state persistence (works 100% offline, optional upload)
1. Save **every committed change** (lamp add/move/type/CCT/dim, object spawn/move/scale/rotate/delete/trunkOnly, wall/floor finish, day/night) as a compact JSON state/edit log under `persistentDataPath/state/{projectHash}.state.hfe`.
2. Use **atomic writes**: write `.tmp` → encrypt → fsync/close → `File.Replace(tmp, target)` (prevents half-written corrupt saves on crash or battery loss).
3. Track dirty/sync metadata: `{ baseRevision, localSeq, dirty: true/false, lastSavedUtc, lastUploadedSeq }`.
4. **Optional server upload:** When the user taps **Save / Upload to Server** (or optional auto-sync when online), send only edits since `lastUploadedSeq` — never block offline editing if upload fails.

---

## 3. Protecting & Encrypting Downloaded Files (Preventing Extraction)

### Realistic threat model (important to understand)
- **What encryption *stops*:** Casual theft, copying `.glb`/`.hfpack` via USB or `adb pull`, browsing `persistentDataPath`, sharing cached files between headsets, modifying cached files offline.
- **What encryption *cannot* 100% stop alone:** A determined attacker with a rooted device/debugger dumping decrypted vertex buffers directly from RAM/GPU while rendered.
- **Defense in depth:** Encrypt at rest + bind keys to **Android Keystore** + fetch short-lived keys per authenticated user/project + verify server signatures + keep raw unencrypted files **never written to disk**.

### Recommended file encryption format (`.hfe` — Holoforge Encrypted Blob)
```text
[4 bytes]  Magic: "HFE1"
[1 byte]   Version: 0x01
[1 byte]   KeyId / Wrapping mode (0x01 = Device Keystore wrapped CEK)
[2 bytes]  Header length (uint16 LE)
[N bytes]  JSON metadata (projectId, assetId, revision, mime, sha256Plain, expiresUtc)
[12 bytes] AES-256-GCM Nonce (unique random per file!)
[M bytes]  Ciphertext (GLB / .hfpack / room bundle / state JSON)
[16 bytes] AES-256-GCM Auth Tag (detects ANY byte tampering)
```

### Runtime decryption flow (zero plaintext on disk)
1. **Download:** Server serves either pre-encrypted `.hfe` (best: zero plaintext even in transit/CDN) **or** app streams bytes directly into an AES-256-GCM encrypting stream and writes `.hfe` via `.tmp` atomic swap.
2. **Key storage:**
   - Generate a non-exportable hardware-backed master key in **Android Keystore** (via a tiny C# ↔ Android Java/JNI helper).
   - Store the server-issued Content Encryption Key (**CEK**) **wrapped** by the Keystore key.
   - *(Editor fallback:* use OS DPAPI or a local dev-only key, gated behind `#if UNITY_EDITOR` so no static key ships in release APKs.)
3. **Loading a cached GLB object (`ModelStore` upgrade):**
   - Read `.hfe` → verify header & AES-256-GCM tag → decrypt into a **managed `byte[]` / `MemoryStream` in RAM only** (never write `.glb` to disk!).
   - Pass the buffer straight to **`glTFast.LoadGltfBinary(bytes, uri)`** (no file URI on disk!).
   - Keep the existing `GltfImport` cache so each model is decrypted **once per session**.
   - Zero/drop the temporary `byte[]` right after import completes (`Array.Clear`).
4. **Loading a cached room/building model (`.hfpack` / room GLBs):**
   - Store each room bundle / `.hfpack` as `.hfe` using the same container.
   - Decrypt in memory per room when loading (never unpack raw files to `persistentDataPath`).
   - Verify the manifest's **Ed25519 / RSA server signature** (public key baked into the app) before trusting geometry/JSON.
5. **Key revocation & project blocking:**
   - If the server reports a user is **blocked** from a project, **delete that project's wrapped CEK and `.hfe` cache immediately** — even already-copied blobs become unreadable garbage.

---

## 4. Auth & Offline-First Fix Spec (Account Token + Project Block Detection)

### Goals (both must work cleanly!)
1. **Instant offline start:** Launching the APK **with no internet** must open the app immediately (no 20 s hang) using a valid previously signed-in session.
2. **Smart online verification:** Whenever internet **is** available (at launch, on resume, or when connectivity returns), silently verify:
   - The user's OIDC session/token is still valid within its lifetime.
   - The user is **not blocked / revoked** from using the app or the current project.
3. **No false lockouts:** Network timeouts, flight mode, weak Wi-Fi, captive portals, or HTTP `5xx` errors must **never** log the user out or block access.

### Proposed Auth & Entitlement State Machine
```mermaid
stateDiagram-v2
  [*] --> CheckLocal: App starts
  CheckLocal --> LoginRequired: No encrypted session
  CheckLocal --> EnterAppFast: Valid cached session & not blocked
  LoginRequired --> OnlineLogin: User taps LOGIN (PKCE + system browser)
  OnlineLogin --> EnterAppFast: Tokens + entitlement saved (Keystore)
  EnterAppFast --> BackgroundCheck: Internet reachable?
  BackgroundCheck --> EnterAppFast: Offline / timeout / 5xx (keep working)
  BackgroundCheck --> RefreshOK: 200 OK & project allowed
  RefreshOK --> EnterAppFast: Update token, expiresAt, lastVerifiedUtc
  BackgroundCheck --> Blocked: Server returns blocked / revoked / invalid_grant
  Blocked --> LockAndWipe: Clear token or project CEK/cache + show reason
  LockAndWipe --> LoginRequired: User must sign in / contact admin
```

### Fields to store securely (Keystore-encrypted JSON, replacing plain `PlayerPrefs`)
| Field | Purpose |
|---|---|
| `refresh_token` | OAuth refresh token for renewing access tokens |
| `access_token` | Short-lived bearer token for API calls (`ModelStore`, `/vr/access`, `/vr/edits`) |
| `access_expires_utc` | Avoid redundant refresh calls while access token is still valid |
| `refresh_expires_utc` | Known refresh lifetime (if provided by IdP) |
| `user_id`, `user_name`, `email` | Display + scope local save files per user |
| `last_verified_utc` | Server UTC timestamp of the last successful login or online check |
| `offline_grace_days` | **Default `30` days**, updated from backend on every login / online verification |
| `offline_until_utc` | Computed as `last_verified_utc + offline_grace_days` (lifetime of the current offline session) |
| `max_seen_utc` | Highest UTC timestamp ever observed (prevents extending offline access by rolling the headset clock backward) |
| `project_entitlements[projectId]` | `{ status: "active" | "blocked" | "expired", expiresUtc, keyVersion, checkedUtc }` |

### Offline grace period policy (default: **30 days**, backend-configurable)
- **Fixed default:** `30` days offline without requiring internet.
- **How to change the period from the backend:**
  1. Update a single server configuration value (e.g., `HOLOFORGE_OFFLINE_GRACE_DAYS` in the server config/DB — default `30`).
  2. Return `"offlineGraceDays": <int>` in **both**:
     - The login/session response (or config endpoint called right after login), **and**
     - `GET /vr/projects/{id}/access`.
  3. On **every new login** (or successful online refresh/verification), the app overwrites its stored `offline_grace_days` with the server value (falling back to `30` only if the field is absent), sets `last_verified_utc = serverTime`, and recalculates **`offline_until_utc = serverTime + offline_grace_days`**.
  4. **Result:** When you change the value on the backend (for example `30` → `14` or `30` → `60`), users keep their current session until they next connect or log in; as soon as they **log in again (or verify online)**, their new session receives the updated lifetime automatically — no APK rebuild needed.
  5. **Clock sanity check:** Update `max_seen_utc = max(max_seen_utc, nowUtc)`. If the headset clock is set noticeably behind `max_seen_utc` (e.g., > 24 h), treat the offline window as needing an online check rather than trusting the rolled-back clock.
  6. **What happens when `offline_until_utc` expires:** Never delete unsynced local edits (`*.state.hfe`). Lock entry with a clear non-destructive screen: `"Offline period expired — connect to the internet to verify your access."`

### Exact decision matrix
| Condition | Action |
|---|---|
| Launch, **no internet**, has cached session, `status == active`, `now <= offline_until_utc` | **Enter immediately** (no blocking spinner/timeout). Schedule silent check when network returns. |
| Launch, **internet reachable**, `access_token` valid & checked recently (e.g. < 5 min) | Enter immediately; run lightweight `GET /vr/projects/{id}/access` in background. |
| Online check returns **`200` + `allowed: true`** | Refresh cached `last_verified_utc = serverTime`, update `offline_grace_days` & `offline_until_utc`, keep working smoothly. |
| Online check returns **`401` / `invalid_grant`** | Account token expired/revoked → clear session, return to Login screen with clear message (`"Session expired — please sign in"`). |
| Online check returns **`403` / `blocked: true`** for a project | Mark project `blocked`, delete its wrapped CEK & encrypted room/model cache (optionally retain encrypted pending edit log until admin decides), show `"Access to this project has been revoked"` screen. |
| Online check returns **timeout / DNS error / no route / `500–504`** | Treat as **offline**: keep user inside the app if `now <= offline_until_utc` without errors or lockouts. Retry with exponential backoff (e.g. 30 s → 2 m → 10 m) or on `OnApplicationPause(false)`. |
| App resumed from background (`OnApplicationPause(false)`) | Run lightweight background check if last check > N minutes ago (prevents staying inside after being blocked while headset slept). |
| Offline grace expired (`now > offline_until_utc`) while offline | Show non-destructive lock screen `"Connect to the internet to verify your access"` (keep local encrypted edits safe; new login/check grants the fresh backend lifetime). |

---

## 4. Planned Implementation Breakdown (For Our Next Plan)
When ready to implement, these pieces map cleanly to small, testable PRs:
1. **Crypto & Keystore utility:** `SecureStore.cs` (Android Keystore wrapper + Editor fallback) + `HfeCrypto.cs` (AES-256-GCM `.hfe` read/write streams, pure C# testable).
2. **Auth & offline-first fix:** upgrade `OidcAuth.cs` + `AuthGate.cs` (non-blocking offline start, `expires_at` / `last_verified_utc`, background check on start + resume, `access` endpoint, block detection & clear UI messages).
3. **Encrypted `ModelStore` + room cache:** switch `ModelStore.cs` from raw `.glb` files to `.hfe` + in-memory `glTFast.LoadGltfBinary()`, add bearer auth header & SHA-256 check, then extend to `.hfpack` room bundles.
4. **Local state save + optional server upload:** unified `EditLog` / `StateStore` (`*.state.hfe` atomic writes) wired to `CorridorInteractor`, `CorridorMenu`, and `Building`, plus a **Sync / Save to Server** button handling `baseRevision` and `409` conflicts.
5. **Server endpoints:** add `/vr/projects/{id}/access`, `/vr/projects/{id}/key`, authenticated `/vr/projects/{id}/models`, and `/vr/projects/{id}/edits` alongside `token.php`.
