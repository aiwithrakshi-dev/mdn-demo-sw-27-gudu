#!/usr/bin/env tsx
/*!
 * Gudu · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 * Automated credit, watermark, and contact compliance checker (Section 14).
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const errors: string[] = [];

function checkFileContains(relPath: string, needles: string[]) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) {
    errors.push(`Missing required file: ${relPath}`);
    return;
  }
  const text = fs.readFileSync(full, "utf-8");
  for (const needle of needles) {
    if (!text.includes(needle)) {
      errors.push(`${relPath} is missing required string: ${JSON.stringify(needle)}`);
    }
  }
}

checkFileContains("shared/credits.ts", [
  "mydesignnexus",
  "https://www.mydesignnexus.in/",
  "+91 8861 241984",
  "Gudu",
]);
checkFileContains("NOTICE", ["mydesignnexus", "https://www.mydesignnexus.in/", "+91 8861 241984"]);
checkFileContains("client/public/humans.txt", ["mydesignnexus", "https://www.mydesignnexus.in/", "+91 8861 241984"]);
checkFileContains("package.json", ["mydesignnexus", "https://www.mydesignnexus.in/"]);
checkFileContains("client/index.html", ["mydesignnexus", "https://www.mydesignnexus.in/", "/humans.txt"]);
checkFileContains("vite.config.ts", ["mydesignnexus", "https://www.mydesignnexus.in/"]);
checkFileContains("server/_core/index.ts", ["X-Built-By", "mydesignnexus"]);
checkFileContains("bundle/CREDITS.txt", ["mydesignnexus", "https://www.mydesignnexus.in/", "+91 8861 241984"]);
checkFileContains("bundle/Caddyfile", ["X-Built-By", "mydesignnexus"]);
checkFileContains("client/src/components/gudu/Credit.tsx", ["CREDIT", "wa.me"]);

// Ensure zero WhatsApp floating links inside BoxApp
const boxAppPath = path.join(ROOT, "client/src/pages/BoxApp.tsx");
if (fs.existsSync(boxAppPath)) {
  const boxText = fs.readFileSync(boxAppPath, "utf-8");
  if (boxText.includes("wa.me") || boxText.includes("WhatsAppButton")) {
    errors.push("client/src/pages/BoxApp.tsx must NOT render external WhatsApp buttons inside the air-gapped box UI.");
  }
}

if (errors.length > 0) {
  console.error("CREDIT CHECK FAILED:");
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log("PASS: All mydesignnexus credits, headers, NOTICE, humans.txt, and box-isolation checks succeeded.");
