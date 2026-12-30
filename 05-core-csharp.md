# 05 — Core C# library

This document covers **both**:
1. **Zero-Unity / Core-adjacent code already in `Assets/`** (`GifReader.cs` and the Gate G1 JS kernel host `KernelHost.cs` / `KernelBenchmark.cs`).
2. **Planned pure C# `Core/` library** (no `UnityEngine` reference, C# 9 / .NET Standard 2.1) kept below as the target specification for extracting photometry, wall cutting, portals, edits, and `.hfpack` verification out of Unity.

## Currently implemented in `Assets/`
| File | Path | Unity dependency | Responsibility |
|---|---|---|---|
| `GifReader.cs` | `Assets/Holoforge/Runtime/Auth/GifReader.cs` | **None** | Pure C# animated GIF + LZW decoder (RGBA frames, disposal modes 2/3, interlacing, transparency, max 2048 px, max 120 frames). Used by `IntroBackdrop.cs`. |
| `KernelHost.cs` | `Assets/Holoforge/Runtime/KernelHost.cs` | `Puerts` + `Resources.Load` | Hosts `plan-kernel.js` + `hf-bridge.js` inside QuickJS; string-only boundary (`HFB.*` calls). |
| `KernelBenchmark.cs` | `Assets/Holoforge/Runtime/KernelBenchmark.cs` | `MonoBehaviour`, `Newtonsoft.Json` | Gate G1 benchmark: runs `sample()` (3 rooms) or `grid(6, 5)` (30 rooms), measures `boot`, `build`, `transfer`, and `mesh` ms, flips Z and triangle winding, displays timings in VR. |

> **Current status of `.hfpack` and wall cutting:** Today `.hfpack` reading and polygon floor/ceiling ear clipping + wall cutting live inside the **Editor** script `Assets/Holoforge/Editor/HfpackImporter.cs` (using `System.IO.Compression.ZipArchive` and `Newtonsoft.Json.Linq`). Extracting them into a pure C# `Holoforge.Core` assembly (`No Engine References`) is planned when runtime project loading is implemented.

---

## Planned target library (`src/Core/` — reference specification)

> *Not yet moved into `Assets/Holoforge/Core/`.* Compiles as C# 9 for .NET Standard 2.1 and runs outside Unity.

```
dotnet run --project src/CoreTests
```
In Unity: copy the `.cs` files into `Assets/Holoforge/Core` with an assembly definition that has **No Engine References** ticked.

| File | Responsibility | Covered by tests |
|---|---|---|
| `Vec3.cs` | vector maths | through lighting |
| `IesProfile.cs` | LM-63 Type C parsing and interpolation | value, truncated file |
| `DirectLight.cs` | direct lux and grid bake | inverse square, cosine, occlusion |
| `WallCutter.cs` | wall rectangles around openings | area, overlap |
| `Portals.cs` | what is seen and what passes light | solid, open, glass |
| `Commands.cs` | edit records, undo, redo | undo/redo |
| `HfPack.cs` | package reading and verification | good, damaged |

## Formula
`E = I(γ, C) · cos(incidence) / d²` summed over unoccluded fixtures. Example: 1000 cd straight down from 2 m gives 250 lux.

## Reference Source

### `src/Core/Vec3.cs`

```csharp
using System;

namespace Holoforge.Core
{
    /// <summary>Minimal vector so Core has no UnityEngine reference. Y is up, metres.</summary>
    public readonly struct Vec3
    {
        public readonly double X, Y, Z;
        public Vec3(double x, double y, double z) { X = x; Y = y; Z = z; }
        public static Vec3 operator +(Vec3 a, Vec3 b) => new Vec3(a.X + b.X, a.Y + b.Y, a.Z + b.Z);
        public static Vec3 operator -(Vec3 a, Vec3 b) => new Vec3(a.X - b.X, a.Y - b.Y, a.Z - b.Z);
        public static Vec3 operator *(Vec3 a, double s) => new Vec3(a.X * s, a.Y * s, a.Z * s);
        public double Dot(Vec3 o) => X * o.X + Y * o.Y + Z * o.Z;
        public double Length => Math.Sqrt(Dot(this));
        public Vec3 Normalized => this * (1.0 / Length);
    }
}
```

### `src/Core/IesProfile.cs`

```csharp
using System;
using System.Collections.Generic;
using System.Globalization;

namespace Holoforge.Core
{
    /// <summary>IES LM-63 file with Type C photometry. Candela values include all multipliers.</summary>
    public sealed class IesProfile
    {
        public double[] Vertical { get; private set; } = Array.Empty<double>();
        public double[] Horizontal { get; private set; } = Array.Empty<double>();
        public double[][] Candela { get; private set; } = Array.Empty<double[]>(); // [horizontal][vertical]
        public double InputWatts { get; private set; }
        public double MaxCandela { get; private set; }

        public static IesProfile Parse(string text)
        {
            var lines = text.Replace("\r", "").Split('\n');
            int i = 0;
            while (i < lines.Length && !lines[i].StartsWith("TILT=", StringComparison.Ordinal)) i++;
            if (i == lines.Length) throw new FormatException("IES: TILT line not found");
            if (lines[i].Trim() != "TILT=NONE") throw new NotSupportedException("IES: only TILT=NONE is supported");

            var numbers = new Queue<double>();
            for (i++; i < lines.Length; i++)
                foreach (var token in lines[i].Split(new[] { ' ', '\t', ',' }, StringSplitOptions.RemoveEmptyEntries))
                    numbers.Enqueue(double.Parse(token, CultureInfo.InvariantCulture));
            double Next() => numbers.Count > 0 ? numbers.Dequeue() : throw new FormatException("IES: file is truncated");

            Next(); Next();                              // lamp count, lumens per lamp
            double multiplier = Next();
            int nv = (int)Next(), nh = (int)Next();
            if ((int)Next() != 1) throw new NotSupportedException("IES: only Type C photometry");
            Next(); Next(); Next(); Next();              // units, width, length, height
            double ballast = Next(), ballastLamp = Next();
            var ies = new IesProfile { InputWatts = Next() };

            ies.Vertical = new double[nv];
            for (int v = 0; v < nv; v++) ies.Vertical[v] = Next();
            ies.Horizontal = new double[nh];
            for (int h = 0; h < nh; h++) ies.Horizontal[h] = Next();
            double last = ies.Horizontal[nh - 1];
            if (ies.Horizontal[0] != 0 || (last != 0 && last != 90 && last != 180 && last != 360))
                throw new NotSupportedException("IES: unsupported horizontal angle range");

            ies.Candela = new double[nh][];
            for (int h = 0; h < nh; h++)
            {
                ies.Candela[h] = new double[nv];
                for (int v = 0; v < nv; v++)
                {
                    double cd = Next() * multiplier * ballast * ballastLamp;
                    ies.Candela[h][v] = cd;
                    ies.MaxCandela = Math.Max(ies.MaxCandela, cd);
                }
            }
            return ies;
        }

        /// <summary>Bilinear intensity in candela. gamma: 0 = nadir. c: degrees around the axis.</summary>
        public double Intensity(double gamma, double c)
        {
            if (gamma < Vertical[0] || gamma > Vertical[Vertical.Length - 1]) return 0;
            double last = Horizontal[Horizontal.Length - 1];
            c = ((c % 360) + 360) % 360;
            if (last == 90) { c %= 180; if (c > 90) c = 180 - c; }
            else if (last == 180) { if (c > 180) c = 360 - c; }
            else if (last == 0) c = 0;

            var (h0, h1, th) = Bracket(Horizontal, c);
            var (v0, v1, tv) = Bracket(Vertical, gamma);
            double a = Candela[h0][v0] + (Candela[h0][v1] - Candela[h0][v0]) * tv;
            double b = Candela[h1][v0] + (Candela[h1][v1] - Candela[h1][v0]) * tv;
            return a + (b - a) * th;
        }

        static (int, int, double) Bracket(double[] axis, double x)
        {
            if (axis.Length == 1 || x <= axis[0]) return (0, 0, 0);
            for (int i = 1; i < axis.Length; i++)
                if (x <= axis[i]) return (i - 1, i, (x - axis[i - 1]) / (axis[i] - axis[i - 1]));
            return (axis.Length - 1, axis.Length - 1, 0);
        }
    }
}
```

### `src/Core/DirectLight.cs`

```csharp
using System;
using System.Collections.Generic;

namespace Holoforge.Core
{
    public sealed class Fixture
    {
        public string Id = "";
        public Vec3 Position;
        public Vec3 Aim = new Vec3(0, -1, 0);      // photometric nadir
        public Vec3 C0 = new Vec3(1, 0, 0);        // direction of the C = 0 plane
        public IesProfile Profile = null!;
        public double Dimming = 1;
    }

    /// <summary>Direct illuminance only (no inter-reflection). This is the source of truth for lux values.</summary>
    public static class DirectLight
    {
        public delegate bool Occluded(Vec3 from, Vec3 to);

        public static double Lux(Vec3 point, Vec3 normal, IEnumerable<Fixture> fixtures, Occluded? occluded = null)
        {
            double sum = 0;
            foreach (var f in fixtures)
            {
                var ray = point - f.Position;
                double d = ray.Length;
                if (d < 0.05) continue;
                var dir = ray * (1 / d);
                double incidence = -dir.Dot(normal);
                if (incidence <= 0 || (occluded != null && occluded(f.Position, point))) continue;

                var aim = f.Aim.Normalized;
                var x = f.C0.Normalized;
                var y = Cross(aim, x);
                double gamma = Math.Acos(Math.Max(-1, Math.Min(1, dir.Dot(aim)))) * 180 / Math.PI;
                double c = Math.Atan2(dir.Dot(y), dir.Dot(x)) * 180 / Math.PI;
                sum += f.Profile.Intensity(gamma, c) * f.Dimming * incidence / (d * d);
            }
            return sum;
        }

        /// <summary>Lux grid over a rectangle: origin + u*i + v*j, sampled at cell centres.</summary>
        public static float[] Bake(Vec3 origin, Vec3 u, Vec3 v, Vec3 normal, int width, int height,
                                   IReadOnlyList<Fixture> fixtures, Occluded? occluded = null)
        {
            var lux = new float[width * height];
            for (int j = 0; j < height; j++)
                for (int i = 0; i < width; i++)
                {
                    var p = origin + u * ((i + 0.5) / width) + v * ((j + 0.5) / height);
                    lux[j * width + i] = (float)Lux(p, normal, fixtures, occluded);
                }
            return lux;
        }

        static Vec3 Cross(Vec3 a, Vec3 b) => new Vec3(a.Y * b.Z - a.Z * b.Y, a.Z * b.X - a.X * b.Z, a.X * b.Y - a.Y * b.X);
    }
}
```

### `src/Core/WallCutter.cs`

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

namespace Holoforge.Core
{
    public readonly struct Rect2
    {
        public readonly double X, Y, Width, Height;   // X along the wall, Y up
        public Rect2(double x, double y, double width, double height) { X = x; Y = y; Width = width; Height = height; }
        public double Area => Width * Height;
    }

    /// <summary>Splits a wall face into solid rectangles around doors and windows (openings must not overlap).</summary>
    public static class WallCutter
    {
        public static List<Rect2> Cut(double length, double height, IEnumerable<Rect2> openings)
        {
            var solid = new List<Rect2>();
            double x = 0;
            foreach (var o in openings.OrderBy(o => o.X))
            {
                if (o.X < x - 1e-9 || o.X + o.Width > length + 1e-9 || o.Y < 0 || o.Y + o.Height > height + 1e-9)
                    throw new ArgumentException("Opening is outside the wall or overlaps another one");
                Add(solid, x, 0, o.X - x, height);                                          // left of the opening
                Add(solid, o.X, 0, o.Width, o.Y);                                           // sill
                Add(solid, o.X, o.Y + o.Height, o.Width, height - o.Y - o.Height);          // lintel
                x = o.X + o.Width;
            }
            Add(solid, x, 0, length - x, height);
            return solid;
        }

        static void Add(List<Rect2> list, double x, double y, double w, double h)
        {
            if (w > 1e-6 && h > 1e-6) list.Add(new Rect2(x, y, w, h));
        }
    }
}
```

### `src/Core/Portals.cs`

```csharp
using System;
using System.Collections.Generic;

namespace Holoforge.Core
{
    public enum OpeningKind { SolidDoor, GlassDoor, Window }

    public sealed class Portal
    {
        public string Id = "", RoomA = "", RoomB = "";   // RoomB = "" means outside
        public OpeningKind Kind;
        public bool Open;
        public double Transmission = 0.85;               // glass only

        public bool CanSee => Kind != OpeningKind.SolidDoor || Open;
        public double LightPass => Open && Kind != OpeningKind.Window ? 1 : Kind == OpeningKind.SolidDoor ? 0 : Transmission;
    }

    public static class Visibility
    {
        /// <summary>Rooms to render from 'start', crossing at most maxDepth openings.</summary>
        public static HashSet<string> Rooms(string start, IEnumerable<Portal> portals, int maxDepth = 2)
        {
            var list = new List<Portal>(portals);
            var seen = new HashSet<string> { start };
            var frontier = new List<string> { start };
            for (int depth = 0; depth < maxDepth && frontier.Count > 0; depth++)
            {
                var next = new List<string>();
                foreach (var room in frontier)
                    foreach (var p in list)
                    {
                        if (!p.CanSee) continue;
                        var other = p.RoomA == room ? p.RoomB : p.RoomB == room ? p.RoomA : null;
                        if (!string.IsNullOrEmpty(other) && seen.Add(other!)) next.Add(other!);
                    }
                frontier = next;
            }
            return seen;
        }
    }
}
```

### `src/Core/Commands.cs`

```csharp
using System;
using System.Collections.Generic;

namespace Holoforge.Core
{
    /// <summary>One user edit. The same records drive undo, local save and upload.</summary>
    public sealed class Edit
    {
        public string Target = "";       // object or fixture id
        public string Property = "";     // e.g. "position", "dimming", "exists"
        public string? Before, After;    // values as JSON; null = does not exist
        public Edit Inverse() => new Edit { Target = Target, Property = Property, Before = After, After = Before };
    }

    public sealed class History
    {
        readonly List<Edit> done = new List<Edit>();
        readonly Stack<Edit> undone = new Stack<Edit>();
        readonly Action<Edit> apply;
        public History(Action<Edit> apply) => this.apply = apply;
        public IReadOnlyList<Edit> Log => done;

        public void Do(Edit edit) { apply(edit); done.Add(edit); undone.Clear(); }

        public bool Undo()
        {
            if (done.Count == 0) return false;
            var e = done[done.Count - 1];
            apply(e.Inverse());
            done.RemoveAt(done.Count - 1);
            undone.Push(e);
            return true;
        }

        public bool Redo()
        {
            if (undone.Count == 0) return false;
            var e = undone.Pop();
            apply(e);
            done.Add(e);
            return true;
        }
    }
}
```

### `src/Core/HfPack.cs`

```csharp
using System;
using System.Collections.Generic;
using System.IO;
using System.IO.Compression;
using System.Security.Cryptography;
using System.Text;

namespace Holoforge.Core
{
    public sealed class ManifestFile { public string path { get; set; } = ""; public long bytes { get; set; } public string sha256 { get; set; } = ""; }
    public sealed class Manifest
    {
        public string format { get; set; } = "";
        public int version { get; set; }
        public string name { get; set; } = "";
        public List<ManifestFile> files { get; set; } = new List<ManifestFile>();
    }

    /// <summary>Opens a .hfpack and verifies every file. JSON parsing is injected (Newtonsoft in Unity).</summary>
    public static class HfPack
    {
        const long MaxFileBytes = 200L * 1024 * 1024;

        public static Dictionary<string, byte[]> Read(Stream stream, Func<string, Manifest> parse)
        {
            using var zip = new ZipArchive(stream, ZipArchiveMode.Read);
            var entry = zip.GetEntry("manifest.json") ?? throw new InvalidDataException("manifest.json missing");
            var manifest = parse(Encoding.UTF8.GetString(Bytes(entry)));
            if (manifest.format != "hfpack" || manifest.version != 1) throw new InvalidDataException("Unsupported package");

            var files = new Dictionary<string, byte[]>();
            using var sha = SHA256.Create();
            foreach (var f in manifest.files)
            {
                var data = Bytes(zip.GetEntry(f.path) ?? throw new InvalidDataException("Missing " + f.path));
                var hash = BitConverter.ToString(sha.ComputeHash(data)).Replace("-", "").ToLowerInvariant();
                if (hash != f.sha256) throw new InvalidDataException("Damaged " + f.path);
                files[f.path] = data;
            }
            if (!files.ContainsKey("scene.json")) throw new InvalidDataException("scene.json missing");
            return files;
        }

        static byte[] Bytes(ZipArchiveEntry e)
        {
            if (e.Length > MaxFileBytes) throw new InvalidDataException("Entry too large: " + e.FullName);
            using var s = e.Open();
            using var m = new MemoryStream();
            s.CopyTo(m);
            return m.ToArray();
        }
    }
}
```
