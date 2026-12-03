import fs from "node:fs";
import path from "node:path";

const LINE = "I've been at 1% for three hours \u2014 I wasn't dying, I was just enjoying watching you panic. Okay. Now I'm actually dying.";

if (typeof LINE !== "string" || LINE.trim().length === 0 || LINE.length < 1 || LINE.length > 200 || LINE.includes("\n") || LINE.includes("\r")) {
  throw new Error("entry must be a single non-blank line of 1-200 characters");
}

const outDir = "/output";
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "entry.txt"), LINE, "utf8");
