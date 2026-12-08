#!/usr/bin/env tsx
/*!
 * Gudu · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 * Automated Woven Nest design-system linter (Section 6).
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const errors: string[] = [];

// 1. Verify required Woven Nest tokens exist in shared/styles/tokens.css
const tokensPath = path.join(ROOT, "shared/styles/tokens.css");
if (!fs.existsSync(tokensPath)) {
  errors.push("Missing shared/styles/tokens.css");
} else {
  const css = fs.readFileSync(tokensPath, "utf-8");
  for (const token of ["--bg:", "--surface:", "--ink:", "--accent:", "--border:", ".dark"]) {
    if (!css.includes(token)) {
      errors.push(`shared/styles/tokens.css missing token or selector: ${token}`);
    }
  }
}

// 2. Verify zero external Google Fonts CDN references in client/
function walk(dir: string, exts: string[], out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (["node_modules", "dist", ".git"].includes(entry.name)) continue;
      walk(full, exts, out);
    } else if (exts.some(ext => entry.name.endsWith(ext))) {
      out.push(full);
    }
  }
  return out;
}

const clientFiles = walk(path.join(ROOT, "client"), [".ts", ".tsx", ".css", ".html"]);
for (const file of clientFiles) {
  const content = fs.readFileSync(file, "utf-8");
  const rel = path.relative(ROOT, file);
  if (content.includes("fonts.googleapis.com") || content.includes("fonts.gstatic.com")) {
    errors.push(`${rel}: External Google Fonts CDN is forbidden; use self-hosted @fontsource packages.`);
  }
  // Check Gudu pages/components for banned AI clichés (Sparkles icon, purple gradients)
  if (rel.startsWith("client/src/pages/") || rel.startsWith("client/src/components/gudu/")) {
    if (/\bSparkles\b/.test(content)) {
      errors.push(`${rel}: Banned 'Sparkles' AI cliché icon detected.`);
    }
    if (/from-purple-|via-purple-|to-purple-|bg-purple-/.test(content)) {
      errors.push(`${rel}: Banned purple gradient/accent detected in Woven Nest UI.`);
    }
  }
}

// 3. Verify self-hosted @fontsource imports exist in client/src/index.css
const indexCss = fs.readFileSync(path.join(ROOT, "client/src/index.css"), "utf-8");
for (const font of [
  "@fontsource/noto-sans",
  "@fontsource/noto-serif",
  "@fontsource/noto-sans-kannada",
  "@fontsource/noto-sans-mono",
]) {
  if (!indexCss.includes(font)) {
    errors.push(`client/src/index.css missing self-hosted font import: ${font}`);
  }
}

if (errors.length > 0) {
  console.error("DESIGN LINT FAILED:");
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(`PASS: Woven Nest design lint passed across ${clientFiles.length} client files (0 external font CDNs, 0 banned clichés).`);
