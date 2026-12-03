import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";

const ENTRY = "/output/entry.txt";

function sha256(buf) {
  return createHash("sha256").update(buf).digest("hex");
}

const results = [];
for (let run = 1; run <= 2; run++) {
  const proc = spawnSync("node", ["main.ts"], { encoding: "utf8" });
  if (proc.status !== 0) {
    console.error(`run ${run} failed (exit ${proc.status}):\n${proc.stderr}`);
    process.exit(1);
  }
  const buf = fs.readFileSync(ENTRY);
  const text = buf.toString("utf8");
  // Round-trip check: valid UTF-8 (no replacement chars introduced by decode).
  if (Buffer.from(text, "utf8").toString("utf8") !== text || text.includes("\uFFFD")) {
    console.error(`run ${run}: entry is not valid UTF-8`);
    process.exit(1);
  }
  if (text.trim().length === 0 || text.length < 1 || text.length > 200) {
    console.error(`run ${run}: entry must be 1-200 characters, got ${text.length}`);
    process.exit(1);
  }
  if (text.includes("\n") || text.includes("\r")) {
    console.error(`run ${run}: entry must be exactly one line`);
    process.exit(1);
  }
  results.push({ text, hash: sha256(buf) });
  console.log(`run ${run}: sha256=${results[run - 1].hash}`);
}

if (results[0].hash !== results[1].hash) {
  console.error("FAIL: the two runs are not byte-identical");
  process.exit(1);
}

console.log(`line: ${results[0].text}`);
console.log(`chars: ${results[0].text.length}`);
console.log(`sha256 run 1: ${results[0].hash}`);
console.log(`sha256 run 2: ${results[1].hash}`);
console.log("OK: deterministic, single line, 1-200 chars, valid UTF-8");
