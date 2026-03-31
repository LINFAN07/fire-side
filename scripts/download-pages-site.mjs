/**
 * 從 Cloudflare Pages 公開網址鏡射靜態建置產物（HTML / JS / CSS / 資源）。
 * 無法還原 TypeScript/React 原始碼，但可離線預覽與備份線上內容。
 *
 * 用法:
 *   node scripts/download-pages-site.mjs
 *   PAGES_BASE_URL=https://fire-8od.pages.dev/ OUT_DIR=./fire-pages-site node scripts/download-pages-site.mjs
 */
import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");

const BASE = new URL(
  (process.env.PAGES_BASE_URL ?? "https://fire-8od.pages.dev").replace(/\/?$/, "/"),
);
const OUT_DIR = path.resolve(
  projectRoot,
  (process.env.OUT_DIR ?? "./fire-pages-site").trim() || "./fire-pages-site",
);

const fetched = new Set();
const queue = [];

function normPath(u) {
  try {
    const pathPart = u.split("?")[0];
    const pathname = pathPart.startsWith("/") ? pathPart : `/${pathPart}`;
    const x = new URL(pathname, BASE.origin);
    if (x.origin !== BASE.origin) return null;
    return u.includes("?") ? pathname + "?" + u.split("?").slice(1).join("?") : pathname;
  } catch {
    return null;
  }
}

function add(u) {
  const p = normPath(u);
  if (!p || fetched.has(p) || queue.includes(p)) return;
  queue.push(p);
}

const RE_ASSETS = [
  /\/assets\/[a-zA-Z0-9_.-]+\.(?:js|mjs|css|woff2?|ttf|eot|png|jpe?g|gif|webp|svg|ico)/g,
  /"(\/assets\/[^"]+)"/g,
  /'(\/assets\/[^']+)'/g,
  /src:\s*"(\/[^"]+)"/g,
  /href:\s*"(\/[^"]+)"/g,
];

function resolveRef(ref, contentPath) {
  if (ref.startsWith("/")) return ref.split("?")[0];
  if (ref.startsWith("./") || ref.startsWith("../")) {
    const baseDir = path.posix.dirname(contentPath.split("?")[0] || "/");
    const joined = path.posix.normalize(path.posix.join(baseDir, ref));
    return joined.startsWith("/") ? joined : `/${joined}`;
  }
  return null;
}

function extractRefs(text, contentPath) {
  const found = new Set();
  for (const re of RE_ASSETS) {
    re.lastIndex = 0;
    let m;
    const copy = new RegExp(re.source, re.flags);
    while ((m = copy.exec(text)) !== null) {
      const ref = (m[1] ?? m[0]).split("?")[0];
      if (ref.startsWith("/")) found.add(ref + (m[1]?.includes("?") ? "" : ""));
    }
  }
  for (const pref of ["/assets/", "/favicon"]) {
    let i = 0;
    while ((i = text.indexOf(pref, i)) !== -1) {
      const slice = text.slice(i);
      const m = slice.match(/^(\/[^\s"'`)\]>,]+)/);
      if (m) {
        const ref = m[1].split("?")[0].replace(/["'),;]+$/, "");
        if (ref.startsWith("/")) found.add(ref);
      }
      i += pref.length;
    }
  }
  const relDot = /["'](\.\/assets\/[a-zA-Z0-9_.-]+\.(?:js|mjs|css))["']/g;
  let m2;
  while ((m2 = relDot.exec(text)) !== null) {
    const r = resolveRef(m2[1], contentPath);
    if (r) found.add(r);
  }
  return [...found];
}

async function fetchPath(rel) {
  const pathOnly = rel.split("?")[0];
  const pathname = pathOnly.startsWith("/") ? pathOnly : `/${pathOnly}`;
  const url = new URL(pathname, BASE.origin);
  if (rel.includes("?")) url.search = rel.slice(rel.indexOf("?"));
  const res = await fetch(url, {
    headers: {
      "user-agent": "Mozilla/5.0 (compatible; PagesMirror/1.0)",
      accept: "*/*",
    },
  });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const ct = res.headers.get("content-type") || "";
  const buf = Buffer.from(await res.arrayBuffer());
  return { ct, buf };
}

async function processOne(rel) {
  if (fetched.has(rel)) return;
  fetched.add(rel);
  let filePath = rel.split("?")[0];
  if (filePath.endsWith("/")) filePath = filePath.slice(0, -1) || "/";
  let diskRel = filePath === "/" ? "/index.html" : filePath;
  if (diskRel.startsWith("/")) diskRel = diskRel.slice(1);
  const dest = path.join(OUT_DIR, diskRel);
  console.log(`GET ${rel} -> ${diskRel}`);

  const { ct, buf } = await fetchPath(rel);
  await mkdir(path.dirname(dest), { recursive: true });
  await writeFile(dest, buf);

  const textTypes = /^(text\/|application\/json|application\/javascript)/i.test(ct) || rel.endsWith(".js") || rel.endsWith(".css") || rel.endsWith(".html");
  if (!textTypes && !/\.(js|mjs|css|html|svg|json)$/i.test(filePath)) return;

  const text = buf.toString("utf8");
  for (const ref of extractRefs(text, filePath)) {
    const p = normPath(ref);
    if (p) add(p);
  }
}

async function main() {
  console.log(`Base: ${BASE.href}`);
  console.log(`Out:  ${OUT_DIR}`);
  add("/");
  while (queue.length) {
    const rel = queue.shift();
    if (fetched.has(rel)) continue;
    try {
      await processOne(rel);
    } catch (e) {
      console.error(`Failed ${rel}:`, e.message);
    }
  }
  const indexPath = path.join(OUT_DIR, "index.html");
  try {
    await readFile(indexPath);
    console.log("\n完成。可用靜態伺服器開啟目錄，例如: npx --yes serve fire-pages-site");
  } catch {
    console.log("\n完成（請檢查是否下載到 index.html）。");
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
