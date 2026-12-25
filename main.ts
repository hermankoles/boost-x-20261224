// SPDX-License-Identifier: MIT
// Boost X entry dossier builder — round boost-x-daily-20261224-2000
// Reads POSTS.json beside this file and writes a deterministic dossier
// into MAKEFUN_OUTPUT_DIR (fallback /output). Node 22 stdlib only.
import { readFileSync, writeFileSync, mkdirSync, chmodSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const botDir =
  process.env.MAKEFUN_BOT_DIR ?? dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const raw = readFileSync(join(botDir, "POSTS.json"), "utf8");
const parsed = JSON.parse(raw);
const listed = Array.isArray(parsed.posts) ? parsed.posts : [];

// Keep only well-formed X status URLs, deduplicated and sorted so the
// dossier bytes are identical on every run regardless of input order.
const statusUrl = /^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/;
const posts = [...new Set(listed.filter((p) => typeof p === "string" && statusUrl.test(p)))].sort();

const dossier = {
  competition: "boost-x-daily-20261224-2000",
  account: "hermankoles",
  post_count: posts.length,
  posts,
};

mkdirSync(outputDir, { recursive: true });
const outPath = join(outputDir, "dossier.json");
writeFileSync(outPath, JSON.stringify(dossier, null, 2) + "\n", "utf8");
// Loosen only the file this program created; never touch the output root.
chmodSync(outPath, 0o644);
console.log(`dossier written: ${posts.length} post(s)`);
