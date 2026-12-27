# 06 — Unity C# layer

These are reference implementations. Compiling and verifying each in the Editor and on device is part of the task that uses it.

| Script | Does | Needs in the Editor | Unity / SDK APIs |
|---|---|---|---|
| `RoomBuilder` | wall mesh with openings | a material | `Mesh`, `MeshCollider` |
| `SceneRouter` | one scene per room, active set | — | `SceneManager` |
| `FixtureDefinition` | catalogue entry | assets per fixture | `ScriptableObject` |
| `FixtureLight` | IES to cookie and spot | Light Cookies on | URP `Light` |
| `Pointers` | hands and controllers | Building Blocks | `OVRInput`, `OVRHand` |
| `SaveStore` | atomic save of edits | — | `JsonUtility`, `persistentDataPath` |
| `OidcAuth` | login, refresh, logout | Newtonsoft package | `UnityWebRequest` |
| `DeepLinkManifest` | URL scheme in the manifest | — | Android post-generate hook |
| `HoloforgeSetup` | packages and player settings | menu | Package Manager API |

## Lifecycle
```
Bootstrap: AuthGate -> choose project -> HfPack.Read -> parse plan
        -> SceneRouter.CreateRoom + RoomBuilder per room -> FixtureLight per fixture
        -> SaveStore.Load -> replay edits -> SceneRouter.Enter(start)
Frame:     Pointers.Read -> active tool -> History.Do(edit) -> update only the affected objects
```

## Source

### `src/Unity/Editor/DeepLinkManifest.cs`

```csharp
using System.IO;
using System.Xml;
using UnityEditor.Android;

/// <summary>Lets the browser return to the app through holoforgexr://</summary>
public class DeepLinkManifest : IPostGenerateGradleAndroidProject
{
    const string Ns = "http://schemas.android.com/apk/res/android";
    public int callbackOrder => 10000;

    public void OnPostGenerateGradleAndroidProject(string path)
    {
        var file = Path.Combine(path, "src/main/AndroidManifest.xml");
        var doc = new XmlDocument();
        doc.Load(file);
        var main = doc.SelectSingleNode("//activity[intent-filter/action[@*[local-name()='name']='android.intent.action.MAIN']]") as XmlElement;
        if (main == null) throw new UnityEditor.Build.BuildFailedException("Holoforge: main activity not found in the manifest.");
        main.SetAttribute("launchMode", Ns, "singleTask");
        var filter = (XmlElement)main.AppendChild(doc.CreateElement("intent-filter"));
        void Add(string tag, string name, string value) =>
            ((XmlElement)filter.AppendChild(doc.CreateElement(tag))).SetAttribute(name, Ns, value);
        Add("action", "name", "android.intent.action.VIEW");
        Add("category", "name", "android.intent.category.DEFAULT");
        Add("category", "name", "android.intent.category.BROWSABLE");
        Add("data", "scheme", "holoforgexr");
        doc.Save(file);
    }
}
```

### `src/Unity/Editor/HoloforgeSetup.cs`

```csharp
using UnityEditor;
using UnityEditor.Build;
using UnityEditor.PackageManager;
using UnityEditor.PackageManager.Requests;
using UnityEngine;
using UnityEngine.Rendering;

public static class HoloforgeSetup
{
    static AddAndRemoveRequest request;

    [MenuItem("Holoforge/1 - Install Unity packages")]
    static void InstallPackages()
    {
        request = Client.AddAndRemove(new[]
        {
            "com.unity.xr.management", "com.unity.xr.openxr", "com.unity.xr.meta-openxr",
            "com.unity.inputsystem", "com.unity.cloud.gltfast", "com.unity.nuget.newtonsoft-json",
            "com.unity.burst", "com.unity.collections", "com.unity.mathematics"
        });
        EditorApplication.update += Watch;
    }

    static void Watch()
    {
        if (!request.IsCompleted) return;
        EditorApplication.update -= Watch;
        if (request.Status == StatusCode.Success) Debug.Log("Holoforge: packages installed.");
        else Debug.LogError("Holoforge: " + request.Error.message);
    }

    [MenuItem("Holoforge/2 - Apply Quest player settings")]
    static void ApplySettings()
    {
        PlayerSettings.SetScriptingBackend(NamedBuildTarget.Android, ScriptingImplementation.IL2CPP);
        PlayerSettings.Android.targetArchitectures = AndroidArchitecture.ARM64;
        PlayerSettings.colorSpace = ColorSpace.Linear;
        PlayerSettings.SetUseDefaultGraphicsAPIs(BuildTarget.Android, false);
        PlayerSettings.SetGraphicsAPIs(BuildTarget.Android, new[] { GraphicsDeviceType.Vulkan });
        EditorUserBuildSettings.androidBuildSubtarget = MobileTextureSubtarget.ASTC;
        AssetDatabase.SaveAssets();
        Debug.Log("Holoforge: IL2CPP, ARM64, Linear, Vulkan, ASTC applied.");
    }
}
```

### `src/Unity/Runtime/FixtureDefinition.cs`

```csharp
using UnityEngine;

namespace Holoforge
{
    public enum Mount { Ceiling, Wall, Floor }

    /// <summary>One catalogue entry. Create in the Editor: Assets > Create > Holoforge > Fixture.</summary>
    [CreateAssetMenu(menuName = "Holoforge/Fixture")]
    public sealed class FixtureDefinition : ScriptableObject
    {
        public string id;
        public string displayName;
        public Mount mount;
        public TextAsset ies;              // rename *.ies to *.ies.txt so Unity imports it as text
        public float colorTemperature = 4000f;
        public GameObject bodyPrefab;      // visual only, no Light component
    }
}
```

### `src/Unity/Runtime/FixtureLight.cs`

```csharp
using Holoforge.Core;
using UnityEngine;

namespace Holoforge
{
    /// <summary>Turns an IES profile into a URP spot light with a cookie. Enable Light Cookies in the URP asset.</summary>
    public static class FixtureLight
    {
        const float SpotAngle = 150f;       // a single spot cannot cover the upper hemisphere
        public static float IntensityPerCandela = 0.01f;   // calibrate against a reference room

        public static Texture2D Cookie(IesProfile ies, int size = 128)
        {
            var texture = new Texture2D(size, size, TextureFormat.RGBA32, false, true) { wrapMode = TextureWrapMode.Clamp };
            var pixels = new Color32[size * size];
            float tanHalf = Mathf.Tan(SpotAngle * 0.5f * Mathf.Deg2Rad);
            for (int y = 0; y < size; y++)
                for (int x = 0; x < size; x++)
                {
                    float u = (x + 0.5f) / size * 2f - 1f, v = (y + 0.5f) / size * 2f - 1f;
                    float gamma = Mathf.Atan(Mathf.Sqrt(u * u + v * v) * tanHalf) * Mathf.Rad2Deg;
                    float c = Mathf.Atan2(v, u) * Mathf.Rad2Deg;
                    byte value = (byte)Mathf.RoundToInt(255f * (float)(ies.Intensity(gamma, c) / ies.MaxCandela));
                    pixels[y * size + x] = new Color32(value, value, value, value);
                }
            texture.SetPixels32(pixels);
            texture.Apply();
            return texture;
        }

        public static Light Create(Transform parent, IesProfile ies, Texture2D cookie, float kelvin)
        {
            var light = new GameObject("Light").AddComponent<Light>();
            light.transform.SetParent(parent, false);
            light.transform.localRotation = Quaternion.Euler(90f, 0f, 0f);
            light.type = LightType.Spot;
            light.spotAngle = SpotAngle;
            light.innerSpotAngle = SpotAngle;          // the cookie provides the whole distribution
            light.cookie = cookie;
            light.color = Mathf.CorrelatedColorTemperatureToRGB(kelvin);
            light.intensity = (float)ies.MaxCandela * IntensityPerCandela;
            light.range = 12f;
            return light;
        }
    }
}
```

### `src/Unity/Runtime/OidcAuth.cs`

```csharp
using System;
using System.Collections;
using System.Security.Cryptography;
using System.Text;
using Newtonsoft.Json.Linq;
using UnityEngine;
using UnityEngine.Networking;

/// <summary>OAuth 2.0 authorization code with PKCE. The secret stays on the server, in token.php.</summary>
public static class OidcAuth
{
    public const string Issuer = "https://PUT-YOUR-ACCOUNT-CENTER-URL";   // no trailing slash
    public const string ClientId = "PUT-YOUR-CLIENT-ID";
    public const string TokenProxy = "https://PUT-YOUR-SERVER/holoforge-auth/token.php";
    const string Redirect = "holoforgexr://callback";
    const string Scope = "openid profile email offline_access";

    static JObject config;
    public static string Error = "";
    public static bool LoggedIn => PlayerPrefs.HasKey("auth.refresh");
    public static string UserName => PlayerPrefs.GetString("auth.name", "");

    static string Base64Url(byte[] bytes) => Convert.ToBase64String(bytes).TrimEnd('=').Replace('+', '-').Replace('/', '_');
    static string Random()
    {
        var bytes = new byte[32];
        using (var rng = RandomNumberGenerator.Create()) rng.GetBytes(bytes);
        return Base64Url(bytes);
    }

    static IEnumerator Discover()
    {
        if (config != null) yield break;
        using var request = UnityWebRequest.Get(Issuer + "/.well-known/openid-configuration");
        request.timeout = 10;
        yield return request.SendWebRequest();
        if (request.result == UnityWebRequest.Result.Success) config = JObject.Parse(request.downloadHandler.text);
        else Error = "Cannot reach the account center: " + request.error;
    }

    public static IEnumerator Login()
    {
        Error = "";
        yield return Discover();
        if (config == null) yield break;
        string verifier = Random(), state = Random(), nonce = Random();
        // Saved because the headset may close the app while the browser is open.
        PlayerPrefs.SetString("auth.verifier", verifier);
        PlayerPrefs.SetString("auth.state", state);
        PlayerPrefs.SetString("auth.nonce", nonce);
        PlayerPrefs.Save();
        using var sha = SHA256.Create();
        var challenge = Base64Url(sha.ComputeHash(Encoding.ASCII.GetBytes(verifier)));
        Application.OpenURL($"{config["authorization_endpoint"]}?response_type=code&client_id={ClientId}" +
            $"&redirect_uri={Uri.EscapeDataString(Redirect)}&scope={Uri.EscapeDataString(Scope)}" +
            $"&state={state}&nonce={nonce}&code_challenge={challenge}&code_challenge_method=S256");
    }

    static string Query(string url, string key)
    {
        int start = url.IndexOf('?');
        if (start < 0) return null;
        foreach (var pair in url.Substring(start + 1).Split('&'))
        {
            var kv = pair.Split(new[] { '=' }, 2);
            if (kv.Length == 2 && kv[0] == key) return Uri.UnescapeDataString(kv[1]);
        }
        return null;
    }

    public static IEnumerator Callback(string url)
    {
        if (string.IsNullOrEmpty(url) || !url.StartsWith(Redirect)) yield break;
        var expected = PlayerPrefs.GetString("auth.state", "");
        if (expected == "" || Query(url, "state") != expected) yield break;
        PlayerPrefs.DeleteKey("auth.state");
        var code = Query(url, "code");
        if (code == null) { Error = "Login refused: " + Query(url, "error"); yield break; }
        var form = new WWWForm();
        form.AddField("grant_type", "authorization_code");
        form.AddField("code", code);
        form.AddField("redirect_uri", Redirect);
        form.AddField("code_verifier", PlayerPrefs.GetString("auth.verifier"));
        yield return Token(form, true);
    }

    /// <summary>Offline keeps the session; only a rejected token ends it.</summary>
    public static IEnumerator Refresh()
    {
        var form = new WWWForm();
        form.AddField("grant_type", "refresh_token");
        form.AddField("refresh_token", PlayerPrefs.GetString("auth.refresh"));
        yield return Token(form, false);
    }

    static IEnumerator Token(WWWForm form, bool isLogin)
    {
        yield return Discover();
        if (config == null) yield break;
        form.AddField("client_id", ClientId);
        using var request = UnityWebRequest.Post(TokenProxy, form);
        request.timeout = 10;
        yield return request.SendWebRequest();
        if (request.result != UnityWebRequest.Result.Success)
        {
            var body = request.downloadHandler.text;
            if (!isLogin && body != null && body.Contains("invalid_grant")) Clear();
            Error = $"Token request failed ({request.responseCode}) {body}";
            yield break;
        }
        var json = JObject.Parse(request.downloadHandler.text);
        var id = (string)json["id_token"];
        if (id != null)
        {
            // Received directly from the token endpoint over TLS, so claims are checked here.
            var part = id.Split('.')[1].Replace('-', '+').Replace('_', '/');
            part = part.PadRight(part.Length + (4 - part.Length % 4) % 4, '=');
            var claims = JObject.Parse(Encoding.UTF8.GetString(Convert.FromBase64String(part)));
            bool audience = claims["aud"] is JArray list ? list.ToString().Contains(ClientId) : (string)claims["aud"] == ClientId;
            if (!audience || (string)claims["iss"] != (string)config["issuer"]
                || (isLogin && (string)claims["nonce"] != PlayerPrefs.GetString("auth.nonce")))
            { Error = "Invalid ID token"; yield break; }
            PlayerPrefs.SetString("auth.name", (string)(claims["name"] ?? claims["email"] ?? claims["sub"]));
        }
        var refresh = (string)json["refresh_token"];
        if (refresh != null) PlayerPrefs.SetString("auth.refresh", refresh);
        else if (isLogin) Error = "No refresh token: enable offline_access for this client";
        PlayerPrefs.Save();
    }

    public static void Clear()
    {
        foreach (var key in new[] { "auth.refresh", "auth.name", "auth.verifier", "auth.nonce", "auth.state" })
            PlayerPrefs.DeleteKey(key);
        PlayerPrefs.Save();
    }

    public static IEnumerator Logout()
    {
        var token = PlayerPrefs.GetString("auth.refresh", "");
        Clear();
        yield return Discover();
        if (token != "")
        {
            var form = new WWWForm();
            form.AddField("token", token);
            form.AddField("client_id", ClientId);
            using var request = UnityWebRequest.Post(TokenProxy + "?action=revoke", form);
            yield return request.SendWebRequest();
        }
        var end = (string)config?["end_session_endpoint"];
        if (end != null) Application.OpenURL($"{end}?client_id={ClientId}&post_logout_redirect_uri={Uri.EscapeDataString("holoforgexr://logout")}");
    }
}
```

### `src/Unity/Runtime/Pointers.cs`

```csharp
using UnityEngine;

namespace Holoforge
{
    public struct PointerState { public Ray ray; public bool use, grab; }

    /// <summary>Controllers and hands behind one call, so tools never care which one is active.</summary>
    public static class Pointers
    {
        public static bool Read(OVRCameraRig rig, bool left, OVRHand hand, out PointerState state)
        {
            state = default;
            var controller = left ? OVRInput.Controller.LTouch : OVRInput.Controller.RTouch;
            if (OVRInput.IsControllerConnected(controller))
            {
                var anchor = left ? rig.leftControllerAnchor : rig.rightControllerAnchor;
                state.ray = new Ray(anchor.position, anchor.forward);
                state.use = OVRInput.Get(OVRInput.Axis1D.PrimaryIndexTrigger, controller) > 0.5f;
                state.grab = OVRInput.Get(OVRInput.Axis1D.PrimaryHandTrigger, controller) > 0.5f;
                return true;
            }
            if (hand == null || !hand.IsTracked || !hand.IsPointerPoseValid) return false;
            var space = rig.trackingSpace;
            state.ray = new Ray(space.TransformPoint(hand.PointerPose.localPosition),
                                space.rotation * hand.PointerPose.localRotation * Vector3.forward);
            state.use = hand.GetFingerIsPinching(OVRHand.HandFinger.Index);
            state.grab = hand.GetFingerIsPinching(OVRHand.HandFinger.Middle);
            return true;
        }
    }
}
```

### `src/Unity/Runtime/RoomBuilder.cs`

```csharp
using System.Collections.Generic;
using Holoforge.Core;
using UnityEngine;

namespace Holoforge
{
    /// <summary>Builds wall geometry from data. 'from' to 'to' goes counter-clockwise seen from above (X right, Z forward).</summary>
    public static class RoomBuilder
    {
        public static GameObject Wall(Transform room, Vector3 from, Vector3 to, float height, IEnumerable<Rect2> openings, Material material)
        {
            var along = (to - from).normalized;
            var vertices = new List<Vector3>();
            var uv = new List<Vector2>();
            var triangles = new List<int>();
            foreach (var r in WallCutter.Cut(Vector3.Distance(from, to), height, openings))
            {
                int n = vertices.Count;
                float x0 = (float)r.X, x1 = (float)(r.X + r.Width), y0 = (float)r.Y, y1 = (float)(r.Y + r.Height);
                foreach (var p in new[] { new Vector2(x0, y0), new Vector2(x0, y1), new Vector2(x1, y1), new Vector2(x1, y0) })
                {
                    vertices.Add(from + along * p.x + Vector3.up * p.y);
                    uv.Add(p);                                  // metres, so textures keep their real size
                }
                triangles.AddRange(new[] { n, n + 2, n + 1, n, n + 3, n + 2 });   // front face points into the room
            }
            var mesh = new Mesh { name = "Wall" };
            mesh.SetVertices(vertices);
            mesh.SetUVs(0, uv);
            mesh.SetTriangles(triangles, 0);
            mesh.RecalculateNormals();
            mesh.RecalculateTangents();

            var go = new GameObject("Wall");
            go.transform.SetParent(room, false);
            go.AddComponent<MeshFilter>().sharedMesh = mesh;
            go.AddComponent<MeshRenderer>().sharedMaterial = material;
            go.AddComponent<MeshCollider>().sharedMesh = mesh;
            return go;
        }
    }
}
```

### `src/Unity/Runtime/SaveStore.cs`

```csharp
using System;
using System.Collections.Generic;
using System.IO;
using Holoforge.Core;
using UnityEngine;

namespace Holoforge
{
    /// <summary>Stores the edit log per user and project. The original package is never modified.</summary>
    public static class SaveStore
    {
        [Serializable] struct Row { public string target, property, before, after; public bool hasBefore, hasAfter; }
        [Serializable] class File_ { public int baseRevision; public List<Row> edits = new List<Row>(); }

        static string PathFor(string user, string project) =>
            Path.Combine(Application.persistentDataPath, Safe(user) + "_" + Safe(project) + ".edits.json");

        static string Safe(string s)
        {
            foreach (var c in Path.GetInvalidFileNameChars()) s = s.Replace(c, '_');
            return s;
        }

        public static void Save(string user, string project, int baseRevision, IReadOnlyList<Edit> log)
        {
            var file = new File_ { baseRevision = baseRevision };
            foreach (var e in log)
                file.edits.Add(new Row { target = e.Target, property = e.Property, before = e.Before, after = e.After, hasBefore = e.Before != null, hasAfter = e.After != null });
            var path = PathFor(user, project);
            File.WriteAllText(path + ".tmp", JsonUtility.ToJson(file));
            if (File.Exists(path)) File.Replace(path + ".tmp", path, null);   // a crash cannot leave half a file
            else File.Move(path + ".tmp", path);
        }

        public static List<Edit> Load(string user, string project, out int baseRevision)
        {
            baseRevision = 0;
            var edits = new List<Edit>();
            var path = PathFor(user, project);
            if (!File.Exists(path)) return edits;
            var file = JsonUtility.FromJson<File_>(File.ReadAllText(path));
            baseRevision = file.baseRevision;
            foreach (var r in file.edits)
                edits.Add(new Edit { Target = r.target, Property = r.property, Before = r.hasBefore ? r.before : null, After = r.hasAfter ? r.after : null });
            return edits;
        }
    }
}
```

### `src/Unity/Runtime/SceneRouter.cs`

```csharp
using System.Collections.Generic;
using Holoforge.Core;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace Holoforge
{
    /// <summary>One runtime scene per room. Rooms reachable through see-through openings stay active.</summary>
    public sealed class SceneRouter
    {
        readonly Dictionary<string, GameObject> roots = new Dictionary<string, GameObject>();
        readonly List<Portal> portals;
        public string Current { get; private set; }

        public SceneRouter(List<Portal> portals) => this.portals = portals;

        public Transform CreateRoom(string id)
        {
            var scene = SceneManager.CreateScene("Room_" + id);
            var root = new GameObject(id);
            SceneManager.MoveGameObjectToScene(root, scene);
            root.SetActive(false);
            roots[id] = root;
            return root.transform;
        }

        /// <summary>Call after the player changes room or a door opens or closes.</summary>
        public void Enter(string id)
        {
            Current = id;
            var visible = Visibility.Rooms(id, portals);
            foreach (var pair in roots) pair.Value.SetActive(visible.Contains(pair.Key));
        }
    }
}
```

## Server

### `src/Server/token.php`

```php
<?php
// Holoforge XR token proxy: adds the client secret on the server side.
declare(strict_types=1);

// Keep this file OUTSIDE the web root (for XAMPP: outside htdocs).
// Set HOLOFORGE_AUTH_CONFIG, or keep the file in a 'private' folder next to the web root.
$config = require getenv('HOLOFORGE_AUTH_CONFIG') ?: dirname($_SERVER['DOCUMENT_ROOT']) . '/private/holoforge-auth.php';

header('Content-Type: application/json');
header('Cache-Control: no-store');

function fail(int $code, string $error): void
{
    http_response_code($code);
    echo json_encode(['error' => $error]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail(405, 'method_not_allowed');

// Only known fields are forwarded.
function field(string $name): string
{
    $value = $_POST[$name] ?? '';
    if (!is_string($value) || $value === '' || strlen($value) > 4096) fail(400, 'invalid_request');
    return $value;
}

if (($_GET['action'] ?? '') === 'revoke') {
    if (empty($config['revocation_endpoint'])) exit('{}');
    $url = $config['revocation_endpoint'];
    $form = ['token' => field('token')];
} else {
    $url = $config['token_endpoint'];
    $grant = field('grant_type');
    if ($grant === 'authorization_code') {
        $form = [
            'grant_type' => $grant,
            'code' => field('code'),
            'code_verifier' => field('code_verifier'),
            'redirect_uri' => 'holoforgexr://callback',
        ];
    } elseif ($grant === 'refresh_token') {
        $form = ['grant_type' => $grant, 'refresh_token' => field('refresh_token')];
    } else {
        fail(400, 'unsupported_grant_type');
    }
}

$curl = curl_init($url);
curl_setopt_array($curl, [
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => http_build_query($form),
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 10,
    CURLOPT_USERPWD => rawurlencode($config['client_id']) . ':' . rawurlencode($config['client_secret']),
]);
$body = curl_exec($curl);
if ($body === false) fail(502, 'account_center_unreachable');

// Status and body are passed through, so the app can see invalid_grant.
http_response_code(curl_getinfo($curl, CURLINFO_HTTP_CODE));
echo $body;
```

### `src/Server/holoforge-auth.example.php`

```php
<?php
// Save as C:/xampp/private/holoforge-auth.php  (never inside htdocs, never in git)
return [
    'client_id' => 'PUT-CLIENT-ID',
    'client_secret' => 'PUT-CLIENT-SECRET',
    // Copy both from /.well-known/openid-configuration
    'token_endpoint' => 'https://PUT-YOUR-ACCOUNT-CENTER/token',
    'revocation_endpoint' => '',
];
```
