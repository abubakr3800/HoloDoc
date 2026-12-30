(() => {
  "use strict";

  // ===== Organized Documentation Catalog =====
  const DOC_GROUPS = [
    {
      id: "getting-started",
      title: "Getting Started",
      collapsed: false,
      items: [
        {
          id: "overview-index",
          title: "Documentation Index",
          path: "00-README.md",
          lang: "en",
          tag: "INDEX",
          description: "Master index of all Holoforge XR docs and gate rules."
        }
      ]
    },
    {
      id: "architecture",
      title: "Architecture & Planning",
      collapsed: false,
      items: [
        {
          id: "01-product-and-architecture",
          title: "Product & Architecture",
          path: "01-product-and-architecture.md",
          lang: "en",
          tag: "01",
          description: "What is implemented, what is planned and how the layers connect."
        },
        {
          id: "04-unity-vs-code",
          title: "Roles & Responsibilities",
          path: "04-unity-vs-code.md",
          lang: "en",
          tag: "04",
          description: "Split between pure C#, Unity C#, Editor, server/web, and art."
        },
        {
          id: "13-work-plan",
          title: "Work Plan & Milestones",
          path: "13-work-plan.md",
          lang: "en",
          tag: "13",
          description: "Current progress against milestones and remaining tasks."
        }
      ]
    },
    {
      id: "setup",
      title: "Environment & Setup",
      collapsed: false,
      items: [
        {
          id: "02-environment-and-dependencies",
          title: "Environment & Dependencies",
          path: "02-environment-and-dependencies.md",
          lang: "en",
          tag: "02",
          description: "Tools, Unity packages and code-confirmed libraries."
        },
        {
          id: "03-unity-project-setup",
          title: "Unity Project Setup",
          path: "03-unity-project-setup.md",
          lang: "en",
          tag: "03",
          description: "Editor setup, Assets/ layout and menu commands 1-20."
        }
      ]
    },
    {
      id: "systems",
      title: "Core Systems",
      collapsed: false,
      items: [
        {
          id: "07-world-rooms",
          title: "World, Rooms & Portals",
          path: "07-world-rooms.md",
          lang: "en",
          tag: "07",
          description: "Multi-scene rooms, doors, .hfpack import, ProjectBuilder and exteriors."
        },
        {
          id: "08-lighting",
          title: "Lighting & Photometry",
          path: "08-lighting.md",
          lang: "en",
          tag: "08",
          description: "The three lighting paths (LampMarker, SiteLights, FacadeSystem) and IES plans."
        },
        {
          id: "09-interaction-ui",
          title: "Interaction, Controls & UI",
          path: "09-interaction-ui.md",
          lang: "en",
          tag: "09",
          description: "Controls, locomotion, grabbing, menu pages and editing tools."
        },
        {
          id: "10-auth-server-sync",
          title: "Auth, Server & Sync",
          path: "10-auth-server-sync.md",
          lang: "en",
          tag: "10",
          description: "OIDC PKCE login, AuthGate, deep links and ModelStore GLB sync."
        },
        {
          id: "11-content-pipeline",
          title: "Content Pipeline",
          path: "11-content-pipeline.md",
          lang: "en",
          tag: "11",
          description: ".hfpack import, large GLB/FBX sites, floors, skies and trees."
        },
        {
          id: "12-performance-testing",
          title: "Performance & Testing",
          path: "12-performance-testing.md",
          lang: "en",
          tag: "12",
          description: "Implemented optimizations, Quest 3 budgets and release checks."
        }
      ]
    },
    {
      id: "code-reference",
      title: "Code Reference",
      collapsed: false,
      items: [
        {
          id: "05-core-csharp",
          title: "Core C# Library",
          path: "05-core-csharp.md",
          lang: "en",
          tag: "05",
          description: "Current kernel code and the planned pure C# Core."
        },
        {
          id: "06-unity-csharp",
          title: "Unity C# & Server Layer",
          path: "06-unity-csharp.md",
          lang: "en",
          tag: "06",
          description: "Implemented Runtime/Editor architecture and target references."
        },
        {
          id: "14-code-and-scene-map",
          title: "Code & Scene Map",
          path: "14-code-and-scene-map.md",
          lang: "en",
          tag: "14",
          description: "Every .cs script and .unity example scene path."
        }
      ]
    },
    {
      id: "rendering-security-web",
      title: "Performance, Security & Web",
      collapsed: false,
      items: [
        {
          id: "15-rendering-limits-and-optimization",
          title: "Rendering, Speed & Limits",
          path: "15-rendering-limits-and-optimization.md",
          lang: "en",
          tag: "15",
          description: "Web to Unity scene building, optimization playbooks and Quest 3 limits."
        },
        {
          id: "16-security-encryption-and-offline-access",
          title: "Security & Offline Access",
          path: "16-security-encryption-and-offline-access.md",
          lang: "en",
          tag: "16",
          description: "Encrypted .hfe cache, server save/upload and offline-first auth."
        },
        {
          id: "17-web-api-and-hfpack-contract",
          title: "Web API & .hfpack Contract",
          path: "17-web-api-and-hfpack-contract.md",
          lang: "en",
          tag: "17",
          description: "Live holologin PHP scripts, .hfpack v1 and api-php endpoints (under deployment)."
        }
      ]
    },
    {
      id: "archive",
      title: "Archive (older docs)",
      collapsed: true,
      items: [
        {
          id: "current-status",
          title: "Current Status & Rebuild Plan",
          path: "guides/overview-and-status.md",
          lang: "en",
          tag: "GUIDE",
          description: "Prototype status, exact versions, lamp specs, troubleshooting, and rebuild roadmap."
        },
        {
          id: "quick-start",
          title: "Quick Start: Phases 0 & 1",
          path: "guides/quick-start-phase-0-1.md",
          lang: "en",
          tag: "GUIDE",
          description: "Step-by-step Unity Quest setup and PuerTS kernel benchmark."
        },
        {
          id: "corridor-scene",
          title: "Corridor Test Scene",
          path: "guides/corridor-test-scene.md",
          lang: "en",
          tag: "GUIDE",
          description: "How to build the corridor test scene and use hand/controller controls."
        },
        {
          id: "ar-full-doc",
          title: "Full Documentation (AR)",
          path: "../HOLOFORGE_QUEST_DOCUMENTATION.md",
          lang: "ar",
          tag: "AR",
          description: "Original Arabic documentation and rebuild plan."
        },
        {
          id: "ar-readme",
          title: "Root README: Phases 0 & 1 (AR)",
          path: "../README.md",
          lang: "ar",
          tag: "AR",
          description: "Original root README file in Arabic."
        },
        {
          id: "ar-corridor",
          title: "Corridor Test Scene (AR)",
          path: "../README-corridor.md",
          lang: "ar",
          tag: "AR",
          description: "Original corridor scene notes in Arabic."
        }
      ]
    }
  ];

  // Flat list + lookup map
  const ALL_DOCS = [];
  const DOC_BY_ID = new Map();
  const DOC_BY_PATH = new Map();

  for (const group of DOC_GROUPS) {
    for (const item of group.items) {
      const enriched = { ...item, groupId: group.id, groupTitle: group.title };
      ALL_DOCS.push(enriched);
      DOC_BY_ID.set(item.id, enriched);
      DOC_BY_PATH.set(normalizePath(item.path), enriched);
    }
  }

  // ===== State =====
  const docCache = new Map();
  const bundle = window.HOLOFORGE_DOCS_BUNDLE || {};
  let activeDocId = null;
  let loadMode = "bundle"; // "live" or "bundle"
  let tocObserver = null;

  // ===== DOM =====
  const els = {
    navTree: document.getElementById("navTree"),
    searchInput: document.getElementById("searchInput"),
    searchResults: document.getElementById("searchResults"),
    docArticle: document.getElementById("docArticle"),
    docPager: document.getElementById("docPager"),
    tocNav: document.getElementById("tocNav"),
    metaCategory: document.getElementById("metaCategory"),
    metaTitle: document.getElementById("metaTitle"),
    metaLang: document.getElementById("metaLang"),
    metaReadTime: document.getElementById("metaReadTime"),
    metaFilePath: document.getElementById("metaFilePath"),
    loadModeBadge: document.getElementById("loadModeBadge"),
    themeToggle: document.getElementById("themeToggle"),
    menuToggle: document.getElementById("menuToggle"),
    sidebar: document.getElementById("sidebar"),
    sidebarBackdrop: document.getElementById("sidebarBackdrop")
  };

  // ===== Utilities =====
  function normalizePath(p) {
    const parts = [];
    for (const seg of p.replace(/\\/g, "/").split("/")) {
      if (!seg || seg === ".") continue;
      if (seg === "..") {
        if (parts.length > 0 && parts[parts.length - 1] !== "..") parts.pop();
        else parts.push("..");
      } else {
        parts.push(seg);
      }
    }
    return parts.join("/");
  }

  function resolveRelativePath(baseFile, target) {
    const clean = target.split("#")[0].split("?")[0];
    if (!clean) return "";
    const baseDir = baseFile.includes("/") ? baseFile.slice(0, baseFile.lastIndexOf("/") + 1) : "";
    return normalizePath(baseDir + clean);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function slugify(text) {
    return text
      .toLowerCase()
      .replace(/<[^>]+>/g, "")
      .replace(/[^\p{L}\p{N}\s-]/gu, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-") || "section";
  }

  function estimateReadTime(md) {
    const words = md.replace(/```[\s\S]*?```/g, " ").trim().split(/\s+/).filter(Boolean).length;
    const mins = Math.max(1, Math.round(words / 220));
    return `${mins} min read`;
  }

  function updateLoadBadge(mode) {
    loadMode = mode;
    const label = els.loadModeBadge.querySelector(".status-label");
    if (mode === "live") {
      els.loadModeBadge.classList.remove("is-bundle");
      els.loadModeBadge.title = "Loaded live from .md files over HTTP";
      label.textContent = "Live .md";
    } else {
      els.loadModeBadge.classList.add("is-bundle");
      els.loadModeBadge.title = "Loaded from offline docs-bundle.js (file:// safe). Run build-bundle.py after editing .md files.";
      label.textContent = "Offline Bundle";
    }
  }

  // ===== Document Loading (Live fetch with offline bundle fallback) =====
  async function loadDocContent(doc) {
    if (docCache.has(doc.path)) return docCache.get(doc.path);

    const canFetch = window.location.protocol === "http:" || window.location.protocol === "https:";
    if (canFetch) {
      try {
        const res = await fetch(doc.path, { cache: "no-store" });
        if (res.ok) {
          const text = await res.text();
          docCache.set(doc.path, text);
          updateLoadBadge("live");
          return text;
        }
      } catch {
        // Fall through to offline bundle
      }
    }

    if (Object.prototype.hasOwnProperty.call(bundle, doc.path)) {
      const text = bundle[doc.path];
      docCache.set(doc.path, text);
      updateLoadBadge("bundle");
      return text;
    }

    throw new Error(`Could not load "${doc.path}". Serve docs/ over HTTP or run build-bundle.py.`);
  }

  // ===== Lightweight Single-Pass Syntax Highlighter =====
  function highlightCode(code, lang) {
    const l = (lang || "").toLowerCase();

    if (l === "csharp" || l === "cs" || l === "c#" || l === "php" || l === "js" || l === "javascript" || l === "ts" || l === "typescript") {
      const keywords = l === "php"
        ? new Set(["declare","function","return","if","elseif","else","foreach","for","while","echo","exit","require","true","false","null","int","string","bool","void","array","global","isset","empty"])
        : new Set(["using","namespace","public","private","protected","internal","static","sealed","readonly","class","struct","enum","interface","new","return","if","else","foreach","for","while","switch","case","break","continue","throw","var","const","void","bool","int","long","float","double","string","object","out","ref","in","true","false","null","yield","get","set","override","virtual","async","await","nameof","typeof"]);

      const re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b\d+(?:\.\d+)?[fFdDmMlL]?\b|\$[a-zA-Z_]\w*|\b[A-Za-z_]\w*\b)/g;
      let out = "";
      let lastIndex = 0;
      let match;

      while ((match = re.exec(code)) !== null) {
        if (match.index > lastIndex) out += escapeHtml(code.slice(lastIndex, match.index));
        const tok = match[0];
        if (tok.startsWith("//") || tok.startsWith("/*")) {
          out += `<span class="tok-cmt">${escapeHtml(tok)}</span>`;
        } else if (tok.startsWith('"') || tok.startsWith("'")) {
          out += `<span class="tok-str">${escapeHtml(tok)}</span>`;
        } else if (/^\d/.test(tok)) {
          out += `<span class="tok-num">${escapeHtml(tok)}</span>`;
        } else if (tok.startsWith("$")) {
          out += `<span class="tok-fn">${escapeHtml(tok)}</span>`;
        } else if (keywords.has(tok)) {
          out += `<span class="tok-kw">${escapeHtml(tok)}</span>`;
        } else if (/^[A-Z]/.test(tok) && tok.length > 1) {
          out += `<span class="tok-type">${escapeHtml(tok)}</span>`;
        } else {
          out += escapeHtml(tok);
        }
        lastIndex = re.lastIndex;
      }
      if (lastIndex < code.length) out += escapeHtml(code.slice(lastIndex));
      return out;
    }

    if (l === "bash" || l === "sh" || l === "shell" || l === "powershell") {
      const re = /(#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|--[a-zA-Z0-9-]+)/g;
      let out = "";
      let lastIndex = 0;
      let match;
      while ((match = re.exec(code)) !== null) {
        if (match.index > lastIndex) out += escapeHtml(code.slice(lastIndex, match.index));
        const tok = match[0];
        if (tok.startsWith("#")) out += `<span class="tok-cmt">${escapeHtml(tok)}</span>`;
        else if (tok.startsWith('"') || tok.startsWith("'")) out += `<span class="tok-str">${escapeHtml(tok)}</span>`;
        else out += `<span class="tok-fn">${escapeHtml(tok)}</span>`;
        lastIndex = re.lastIndex;
      }
      if (lastIndex < code.length) out += escapeHtml(code.slice(lastIndex));
      return out;
    }

    return escapeHtml(code);
  }

  // ===== Zero-Dependency Markdown Renderer =====
  function renderMarkdown(md, currentDoc) {
    const src = md.replace(/\r\n?/g, "\n");
    const lines = src.split("\n");
    const html = [];
    const toc = [];
    const usedSlugs = new Map();

    function uniqueSlug(text) {
      const base = slugify(text);
      const count = usedSlugs.get(base) || 0;
      usedSlugs.set(base, count + 1);
      return count === 0 ? base : `${base}-${count}`;
    }

    function renderInline(text) {
      // Stash inline code first
      const codes = [];
      let s = text.replace(/`([^`\n]+)`/g, (_m, c) => {
        const idx = codes.push(`<code>${escapeHtml(c)}</code>`) - 1;
        return `\u0000CODE${idx}\u0000`;
      });

      s = escapeHtml(s);

      // Links [label](url)
      s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label, rawUrl) => {
        const url = rawUrl.trim();
        const decoded = url.replace(/&amp;/g, "&");
        if (decoded.startsWith("http://") || decoded.startsWith("https://")) {
          return `<a href="${escapeHtml(decoded)}" target="_blank" rel="noopener">${label}</a>`;
        }
        if (decoded.startsWith("#")) {
          return `<a href="${escapeHtml(decoded)}">${label}</a>`;
        }
        if (decoded.endsWith(".md") || decoded.includes(".md#")) {
          const [filePart, hashPart] = decoded.split("#");
          const resolved = resolveRelativePath(currentDoc.path, filePart);
          const targetDoc = DOC_BY_PATH.get(resolved);
          if (targetDoc) {
            const href = `#doc=${targetDoc.id}${hashPart ? "&anchor=" + encodeURIComponent(hashPart) : ""}`;
            return `<a href="${href}" data-doc-link="${targetDoc.id}">${label}</a>`;
          }
        }
        return `<a href="${escapeHtml(decoded)}" target="_blank" rel="noopener">${label}</a>`;
      });

      // Bold + italic
      s = s.replace(/\*\*\*([^*\n]+)\*\*\*/g, "<strong><em>$1</em></strong>");
      s = s.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
      s = s.replace(/\*([^*\n]+)\*/g, "<em>$1</em>");
      s = s.replace(/~~([^~\n]+)~~/g, "<del>$1</del>");

      // Restore inline code
      s = s.replace(/\u0000CODE(\d+)\u0000/g, (_m, i) => codes[Number(i)]);
      return s;
    }

    function splitTableRow(row) {
      let r = row.trim();
      if (r.startsWith("|")) r = r.slice(1);
      if (r.endsWith("|")) r = r.slice(0, -1);
      return r.split(/(?<!\\)\|/).map((cell) => cell.replace(/\\\|/g, "|").trim());
    }

    function isTableSeparator(line) {
      const t = line.trim();
      return /^\|?[\s:-]+\|[\s|:-]*$/.test(t) && t.includes("-");
    }

    const LIST_ITEM = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
    let taskCount = 0;
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      // Blank line
      if (!trimmed) {
        i++;
        continue;
      }

      // Fenced code block (also supports indented fences inside lists)
      const fenceMatch = line.match(/^(\s*)```([\w#+-]*)\s*$/);
      if (fenceMatch) {
        const indent = fenceMatch[1].length;
        const lang = fenceMatch[2] || "";
        const codeLines = [];
        i++;
        while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) {
          const rawLine = lines[i];
          codeLines.push(indent > 0 && rawLine.startsWith(" ".repeat(indent)) ? rawLine.slice(indent) : rawLine);
          i++;
        }
        i++; // consume closing ```
        const codeText = codeLines.join("\n");

        if (lang.toLowerCase() === "mermaid") {
          html.push(
            `<div class="mermaid-wrap" data-mermaid="${escapeHtml(codeText)}">` +
            `<pre class="mermaid-fallback"><code>${escapeHtml(codeText)}</code></pre>` +
            `</div>`
          );
        } else {
          const highlighted = highlightCode(codeText, lang);
          const displayLang = lang ? lang.toUpperCase() : "TEXT";
          html.push(
            `<div class="code-block">` +
            `<div class="code-header"><span class="code-lang">${escapeHtml(displayLang)}</span>` +
            `<button class="copy-btn" type="button" data-copy="true">Copy</button></div>` +
            `<pre><code>${highlighted}</code></pre></div>`
          );
        }
        continue;
      }

      // Heading
      const headingMatch = line.match(/^(#{1,4})\s+(.+?)\s*#*$/);
      if (headingMatch) {
        const depth = headingMatch[1].length;
        const rawText = headingMatch[2].trim();
        const plainText = rawText.replace(/`([^`]+)`/g, "$1").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*/g, "");
        const id = uniqueSlug(plainText);
        if (depth === 2 || depth === 3) {
          toc.push({ depth, id, text: plainText });
        }
        const anchor = depth > 1 ? `<a class="heading-anchor" href="#doc=${currentDoc.id}&anchor=${id}" aria-label="Link to section">#</a>` : "";
        html.push(`<h${depth} id="${id}">${renderInline(rawText)}${anchor}</h${depth}>`);
        i++;
        continue;
      }

      // Horizontal rule
      if (/^(---|\*\*\*|___)\s*$/.test(trimmed)) {
        html.push("<hr />");
        i++;
        continue;
      }

      // Blockquote
      if (trimmed.startsWith(">")) {
        const qLines = [];
        while (i < lines.length && lines[i].trim().startsWith(">")) {
          qLines.push(lines[i].replace(/^\s*>\s?/, ""));
          i++;
        }
        const note = (qLines[0] || "").match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*$/i);
        if (note) qLines.shift();
        const qHtml = renderMarkdown(qLines.join("\n"), currentDoc).html;
        const label = note ? `<div class="callout-title">${note[1].toUpperCase()}</div>` : "";
        html.push(`<blockquote>${label}${qHtml}</blockquote>`);
        continue;
      }

      // GFM Table
      if (trimmed.includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
        const headers = splitTableRow(lines[i]);
        i += 2; // skip header + separator
        const rows = [];
        while (i < lines.length && lines[i].trim().includes("|") && lines[i].trim() !== "") {
          rows.push(splitTableRow(lines[i]));
          i++;
        }
        let tableHtml = `<div class="table-wrap"><table><thead><tr>`;
        for (const h of headers) tableHtml += `<th>${renderInline(h)}</th>`;
        tableHtml += `</tr></thead><tbody>`;
        for (const row of rows) {
          tableHtml += `<tr>`;
          for (let c = 0; c < headers.length; c++) {
            tableHtml += `<td>${renderInline(row[c] ?? "")}</td>`;
          }
          tableHtml += `</tr>`;
        }
        tableHtml += `</tbody></table></div>`;
        html.push(tableHtml);
        continue;
      }

      // Lists (nested, with GFM task checkboxes)
      if (LIST_ITEM.test(line)) {
        const entries = [];
        while (i < lines.length) {
          const m = lines[i].match(LIST_ITEM);
          if (m) {
            entries.push({ indent: m[1].length, ordered: /\d/.test(m[2]), text: m[3] });
          } else if (/^\s{2,}\S/.test(lines[i]) && !/^\s*```/.test(lines[i])) {
            entries[entries.length - 1].text += " " + lines[i].trim();
          } else {
            break;
          }
          i++;
        }

        const build = (pos) => {
          const { indent, ordered } = entries[pos];
          const tag = ordered ? "ol" : "ul";
          let out = `<${tag}>`;
          while (pos < entries.length && entries[pos].indent >= indent) {
            if (entries[pos].indent === indent && entries[pos].ordered !== ordered) break;
            const text = entries[pos].text;
            const task = text.match(/^\[([ xX])\]\s+([\s\S]*)$/);
            let body = renderInline(text);
            let cls = "";
            if (task) {
              const checked = task[1].toLowerCase() === "x" ? " checked" : "";
              const key = `hf-check-${currentDoc.id}-${taskCount++}`;
              cls = ` class="task-item"`;
              body = `<input type="checkbox" data-check-key="${key}"${checked} /><span>${renderInline(task[2])}</span>`;
            }
            pos++;
            let children = "";
            while (pos < entries.length && entries[pos].indent > indent) {
              const sub = build(pos);
              children += sub.html;
              pos = sub.pos;
            }
            out += `<li${cls}>${body}${children}</li>`;
          }
          return { html: `${out}</${tag}>`, pos };
        };

        let pos = 0;
        while (pos < entries.length) {
          const list = build(pos);
          html.push(list.html);
          pos = list.pos;
        }
        continue;
      }

      // Paragraph
      const pLines = [];
      while (
        i < lines.length &&
        lines[i].trim() !== "" &&
        !/^\s*```/.test(lines[i]) &&
        !/^#{1,4}\s+/.test(lines[i]) &&
        !/^\s*[-*+]\s+/.test(lines[i]) &&
        !/^\s*\d+[.)]\s+/.test(lines[i]) &&
        !/^\s*>/.test(lines[i]) &&
        !/^(---|\*\*\*|___)\s*$/.test(lines[i].trim()) &&
        !(lines[i].trim().includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
      ) {
        pLines.push(lines[i].trim());
        i++;
      }
      if (pLines.length > 0) {
        html.push(`<p>${renderInline(pLines.join(" "))}</p>`);
      } else {
        i++;
      }
    }

    return { html: html.join("\n"), toc };
  }

  // ===== Mermaid Enhancement =====
  async function renderMermaidDiagrams() {
    const nodes = els.docArticle.querySelectorAll(".mermaid-wrap");
    if (!nodes.length || !window.mermaid) return;

    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    try {
      window.mermaid.initialize({
        startOnLoad: false,
        theme: "base",
        securityLevel: "loose",
        themeVariables: {
          fontFamily: "Poppins, sans-serif",
          primaryColor: isDark ? "#141414" : "#ffffff",
          primaryTextColor: isDark ? "#f0f0f0" : "#000000",
          primaryBorderColor: "#eb1b26",
          secondaryColor: isDark ? "#0a0a0a" : "#f5f5f5",
          tertiaryColor: isDark ? "#0a0a0a" : "#f5f5f5",
          lineColor: isDark ? "#888888" : "#666666"
        }
      });
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        const def = node.getAttribute("data-mermaid");
        if (!def) continue;
        const { svg } = await window.mermaid.render(`hf-mermaid-${Date.now()}-${i}`, def);
        node.innerHTML = svg;
      }
    } catch {
      // Keep clean readable code fallback on failure/offline
    }
  }

  // ===== Sidebar Tree =====
  function renderSidebar() {
    els.navTree.innerHTML = "";
    for (const group of DOC_GROUPS) {
      const groupEl = document.createElement("div");
      groupEl.className = "nav-group" + (group.collapsed ? " is-collapsed" : "");
      groupEl.dataset.groupId = group.id;

      const header = document.createElement("button");
      header.type = "button";
      header.className = "nav-group-header";
      header.innerHTML = `
        <span>${escapeHtml(group.title)}</span>
        <svg class="nav-group-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      `;
      header.addEventListener("click", () => {
        groupEl.classList.toggle("is-collapsed");
      });

      const itemsEl = document.createElement("div");
      itemsEl.className = "nav-group-items";

      for (const item of group.items) {
        const a = document.createElement("a");
        a.className = "nav-link";
        a.href = `#doc=${item.id}`;
        a.dataset.docId = item.id;
        a.title = item.description;
        a.innerHTML = `
          <span class="nav-link-title">${escapeHtml(item.title)}</span>
          <span class="nav-tag${item.lang === "ar" ? " ar" : ""}">${escapeHtml(item.tag)}</span>
        `;
        itemsEl.appendChild(a);
      }

      groupEl.appendChild(header);
      groupEl.appendChild(itemsEl);
      els.navTree.appendChild(groupEl);
    }
  }

  function highlightActiveNav(docId) {
    els.navTree.querySelectorAll(".nav-link").forEach((el) => {
      const match = el.dataset.docId === docId;
      el.classList.toggle("is-active", match);
      if (match) {
        const group = el.closest(".nav-group");
        if (group) group.classList.remove("is-collapsed");
      }
    });
  }

  // ===== Right TOC & Scroll Spy =====
  function renderToc(toc) {
    if (tocObserver) {
      tocObserver.disconnect();
      tocObserver = null;
    }

    if (!toc.length) {
      els.tocNav.innerHTML = `<div class="toc-empty">No subsections</div>`;
      return;
    }

    els.tocNav.innerHTML = toc
      .map(
        (h) =>
          `<a class="toc-link depth-${h.depth}" href="#doc=${activeDocId}&anchor=${encodeURIComponent(h.id)}" data-target-id="${escapeHtml(h.id)}">${escapeHtml(h.text)}</a>`
      )
      .join("");

    els.tocNav.querySelectorAll(".toc-link").forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const target = document.getElementById(link.dataset.targetId);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    const headingEls = toc.map((t) => document.getElementById(t.id)).filter(Boolean);
    if (!headingEls.length || !("IntersectionObserver" in window)) return;

    tocObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((en) => en.isIntersecting);
        if (!visible.length) return;
        const id = visible[0].target.id;
        els.tocNav.querySelectorAll(".toc-link").forEach((link) => {
          link.classList.toggle("is-active", link.dataset.targetId === id);
        });
      },
      { rootMargin: "-72px 0px -70% 0px", threshold: 0 }
    );
    headingEls.forEach((h) => tocObserver.observe(h));
  }

  // ===== Previous / Next Pager =====
  function renderPager(docId) {
    const idx = ALL_DOCS.findIndex((d) => d.id === docId);
    const prev = idx > 0 ? ALL_DOCS[idx - 1] : null;
    const next = idx >= 0 && idx < ALL_DOCS.length - 1 ? ALL_DOCS[idx + 1] : null;

    let html = "";
    if (prev) {
      html += `
        <a class="pager-card prev" href="#doc=${prev.id}">
          <span class="pager-label">&larr; Previous</span>
          <span class="pager-title">${escapeHtml(prev.title)}</span>
        </a>
      `;
    }
    if (next) {
      html += `
        <a class="pager-card next" href="#doc=${next.id}">
          <span class="pager-label">Next &rarr;</span>
          <span class="pager-title">${escapeHtml(next.title)}</span>
        </a>
      `;
    }
    els.docPager.innerHTML = html;
  }

  // ===== Copy Buttons & Checklists =====
  function wireArticleInteractions() {
    els.docArticle.querySelectorAll(".copy-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const code = btn.closest(".code-block")?.querySelector("code")?.innerText || "";
        try {
          await navigator.clipboard.writeText(code);
          btn.textContent = "Copied!";
          btn.classList.add("is-copied");
          setTimeout(() => {
            btn.textContent = "Copy";
            btn.classList.remove("is-copied");
          }, 1600);
        } catch {
          btn.textContent = "Failed";
        }
      });
    });

    els.docArticle.querySelectorAll('input[type="checkbox"][data-check-key]').forEach((cb) => {
      const key = cb.dataset.checkKey;
      try {
        const saved = localStorage.getItem(key);
        if (saved === "1") cb.checked = true;
        else if (saved === "0") cb.checked = false;
      } catch {
        // Ignore storage restrictions
      }
      cb.addEventListener("change", () => {
        try {
          localStorage.setItem(key, cb.checked ? "1" : "0");
        } catch {
          // Ignore storage restrictions
        }
      });
    });
  }

  // ===== Display Document =====
  async function openDoc(docId, anchor) {
    const doc = DOC_BY_ID.get(docId) || ALL_DOCS[0];
    activeDocId = doc.id;
    highlightActiveNav(doc.id);
    closeMobileSidebar();

    els.metaCategory.textContent = doc.groupTitle;
    els.metaTitle.textContent = doc.title;
    els.metaLang.textContent = doc.lang.toUpperCase();
    els.metaFilePath.textContent = doc.path;
    els.metaFilePath.href = doc.path;
    document.title = `${doc.title} — Holoforge XR Docs`;

    try {
      const raw = await loadDocContent(doc);
      els.metaReadTime.textContent = estimateReadTime(raw);

      const { html, toc } = renderMarkdown(raw, doc);
      els.docArticle.setAttribute("dir", doc.lang === "ar" ? "rtl" : "ltr");
      els.docArticle.innerHTML = html;

      wireArticleInteractions();
      renderToc(toc);
      renderPager(doc.id);
      renderMermaidDiagrams();

      if (anchor) {
        const target = document.getElementById(decodeURIComponent(anchor));
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        window.scrollTo({ top: 0, behavior: "auto" });
      }
    } catch (err) {
      els.docArticle.setAttribute("dir", "ltr");
      els.docArticle.innerHTML = `
        <div class="error-card">
          <h3>Unable to load document</h3>
          <p>${escapeHtml(err.message)}</p>
        </div>
      `;
      els.tocNav.innerHTML = "";
    }
  }

  // ===== Search =====
  async function preloadAllForSearch() {
    await Promise.all(
      ALL_DOCS.map(async (doc) => {
        try {
          await loadDocContent(doc);
        } catch {
          // ignore missing files
        }
      })
    );
  }

  function highlightMatch(text, query) {
    const safe = escapeHtml(text);
    const re = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig");
    return safe.replace(re, "<mark>$1</mark>");
  }

  async function runSearch(rawQuery) {
    const q = rawQuery.trim().toLowerCase();
    if (!q) {
      els.searchResults.classList.add("hidden");
      els.navTree.classList.remove("hidden");
      return;
    }

    await preloadAllForSearch();
    const hits = [];
    for (const doc of ALL_DOCS) {
      const content = docCache.get(doc.path) || "";
      const hayTitle = `${doc.title} ${doc.description} ${doc.groupTitle}`.toLowerCase();
      const hayBody = content.toLowerCase();
      const inTitle = hayTitle.includes(q);
      const bodyIdx = hayBody.indexOf(q);
      if (inTitle || bodyIdx !== -1) {
        let snippet = doc.description;
        if (bodyIdx !== -1) {
          const start = Math.max(0, bodyIdx - 38);
          const end = Math.min(content.length, bodyIdx + q.length + 72);
          snippet = (start > 0 ? "…" : "") + content.slice(start, end).replace(/[#*`>|\n]+/g, " ").trim() + (end < content.length ? "…" : "");
        }
        hits.push({ doc, snippet, score: inTitle ? 2 : 1 });
      }
    }

    hits.sort((a, b) => b.score - a.score);
    els.navTree.classList.add("hidden");
    els.searchResults.classList.remove("hidden");

    if (!hits.length) {
      els.searchResults.innerHTML = `<div class="search-results-meta">No results for "${escapeHtml(rawQuery)}"</div>`;
      return;
    }

    els.searchResults.innerHTML =
      `<div class="search-results-meta">${hits.length} result${hits.length === 1 ? "" : "s"}</div>` +
      hits
        .slice(0, 12)
        .map(
          ({ doc, snippet }) => `
          <a class="search-item" href="#doc=${doc.id}">
            <span class="search-item-cat">${escapeHtml(doc.groupTitle)}</span>
            <span class="search-item-title">${highlightMatch(doc.title, rawQuery.trim())}</span>
            <span class="search-item-snippet">${highlightMatch(snippet, rawQuery.trim())}</span>
          </a>
        `
        )
        .join("");

    els.searchResults.querySelectorAll(".search-item").forEach((el) => {
      el.addEventListener("click", () => {
        els.searchInput.value = "";
        runSearch("");
      });
    });
  }

  // ===== Routing =====
  function parseHash() {
    const h = window.location.hash.replace(/^#/, "");
    const params = new URLSearchParams(h);
    return {
      docId: params.get("doc") || "overview-index",
      anchor: params.get("anchor") || ""
    };
  }

  // ===== Theme & Mobile Drawer =====
  function initTheme() {
    let saved = "dark";
    try {
      saved = localStorage.getItem("hf-docs-theme") || "dark";
    } catch {
      // default dark
    }
    document.documentElement.setAttribute("data-theme", saved);

    els.themeToggle.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("hf-docs-theme", next);
      } catch {
        // ignore
      }
      if (activeDocId) openDoc(activeDocId);
    });
  }

  function closeMobileSidebar() {
    els.sidebar.classList.remove("is-open");
    els.sidebarBackdrop.classList.remove("is-open");
  }

  // ===== Boot =====
  function init() {
    renderSidebar();
    initTheme();

    els.menuToggle.addEventListener("click", () => {
      els.sidebar.classList.toggle("is-open");
      els.sidebarBackdrop.classList.toggle("is-open");
    });
    els.sidebarBackdrop.addEventListener("click", closeMobileSidebar);

    let searchTimer = null;
    els.searchInput.addEventListener("input", () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => runSearch(els.searchInput.value), 120);
    });

    window.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        els.searchInput.focus();
      } else if (e.key === "Escape") {
        if (els.searchInput.value) {
          els.searchInput.value = "";
          runSearch("");
        }
        els.searchInput.blur();
        closeMobileSidebar();
      } else if (document.activeElement.tagName !== "INPUT" && (e.key === "[" || e.key === "]")) {
        const idx = ALL_DOCS.findIndex((d) => d.id === activeDocId);
        const nextIdx = e.key === "[" ? idx - 1 : idx + 1;
        if (nextIdx >= 0 && nextIdx < ALL_DOCS.length) {
          window.location.hash = `#doc=${ALL_DOCS[nextIdx].id}`;
        }
      }
    });

    window.addEventListener("hashchange", () => {
      const { docId, anchor } = parseHash();
      openDoc(docId, anchor);
    });

    // Load initial document
    const { docId, anchor } = parseHash();
    openDoc(docId, anchor);
  }

  init();
})();
