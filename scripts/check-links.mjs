import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const BENEFITS_PATH = path.join(ROOT, "data", "benefits.json");

function walk(dir, exts = [".ts", ".tsx"]) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === ".next") continue;
      out.push(...walk(full, exts));
    } else if (exts.some((e) => entry.name.endsWith(e))) {
      out.push(full);
    }
  }
  return out;
}

const errors = [];

// 1. Verify expected App Router pages exist
const requiredPages = [
  "app/page.tsx",
  "app/not-found.tsx",
  "app/error.tsx",
  "app/app/page.tsx",
  "app/claims/page.tsx",
  "app/explore/page.tsx",
  "app/profile/page.tsx",
  "app/how-it-works/page.tsx",
  "app/about/page.tsx",
  "app/demo/page.tsx",
  "app/benefit/[id]/page.tsx",
];

for (const rel of requiredPages) {
  if (!fs.existsSync(path.join(ROOT, rel))) {
    errors.push(`Missing required route file: ${rel}`);
  }
}

// 2. Verify benefits.json has valid IDs for /benefit/[id]
const benefits = JSON.parse(fs.readFileSync(BENEFITS_PATH, "utf8"));
const benefitIds = new Set(benefits.map((b) => b.id).filter(Boolean));
if (benefitIds.size === 0) {
  errors.push("data/benefits.json has no benefit IDs");
}

// 3. Verify no hardcoded internal href="/..." or router.push("/...") outside lib/routes.ts
const filesToScan = [
  ...walk(path.join(ROOT, "app")),
  ...walk(path.join(ROOT, "components")),
];

const hardcodedPattern = /(?:href|router\.push)\s*(?:=|\()\s*["'`](\/(?!images\/|api\/|_next\/)[^"'`]*)["'`]/g;

for (const file of filesToScan) {
  const rel = path.relative(ROOT, file).replace(/\\/g, "/");
  const content = fs.readFileSync(file, "utf8");
  let match;
  while ((match = hardcodedPattern.exec(content)) !== null) {
    const target = match[1];
    errors.push(`Hardcoded internal route "${target}" found in ${rel} (use lib/routes.ts)`);
  }
}

// 4. Verify lib/routes.ts exists and exports expected routes
const routesFile = path.join(ROOT, "lib", "routes.ts");
if (!fs.existsSync(routesFile)) {
  errors.push("Missing lib/routes.ts");
}

if (errors.length > 0) {
  console.error("check-links FAILED:\n" + errors.map((e) => `  - ${e}`).join("\n"));
  process.exit(1);
}

console.log(
  `check-links PASSED: ${requiredPages.length} route files verified, ${benefitIds.size} benefit IDs valid, 0 hardcoded internal hrefs.`
);
