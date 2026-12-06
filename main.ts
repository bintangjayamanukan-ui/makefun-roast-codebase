// makefun-roast-codebase — One Line, No Mercy: Roast Your Codebase
// Writes one brutally honest, funny roast of a messy codebase to
// /output/entry.txt.
//
// The gate requires: UTF-8 text, 1-180 characters, not only whitespace,
// exactly one line. The judge weighs specificity first, then how hard the
// joke lands, then how true the criticism feels — so the line aims at one
// concrete, instantly recognisable mess: the "temporary" fix that stopped
// being temporary years ago and now has dependents, documentation, and a
// ticket nobody dares to close.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const ROAST =
  "The 'temporary fix' from 2019 now has its own onboarding doc, three dependents, and a Jira ticket everyone is too scared to close.";

const OUTPUT_PATH = process.env.OUTPUT_PATH ?? "/output/entry.txt";

// A valid entry is exactly one sentence on one line. Validate defensively
// and fail loudly here instead of silently scoring zero on the server.
function buildEntry(raw: string): string {
  const line = raw.split(/\r?\n/).join(" ").trim();
  if (!line) {
    throw new Error("roast is empty");
  }
  // Count code points, not UTF-16 units, so the length the gate sees is the
  // length we checked.
  if ([...line].length > 180) {
    throw new Error(
      `roast is ${[...line].length} characters, over the 180 limit`,
    );
  }
  if (!/[.!?]$/.test(line)) {
    throw new Error("roast must end as a complete sentence");
  }
  // One sentence only: no sentence-ending punctuation mid-line.
  const body = line.slice(0, -1);
  if (/[.!?]/.test(body)) {
    throw new Error("roast must be a single sentence");
  }
  if (/[\u0000-\u001F\u007F]/.test(line)) {
    throw new Error("roast contains control characters");
  }
  // The brief demands a specific, recognisable flaw — the line must name
  // the mess, not just insult the codebase in general. Require at least
  // one concrete marker of technical debt so a generic insult cannot slip
  // through: "temporary" (the fix that never left), "TODO" (the promise
  // nobody kept), or "legacy" (the code nobody owns anymore).
  const flawMarkers = /\b(temporary|TODO|legacy)\b/i;
  if (!flawMarkers.test(line)) {
    throw new Error(
      "roast does not name a specific flaw (expected 'temporary', 'TODO', or 'legacy')",
    );
  }
  if (!/temporary fix/i.test(line)) {
    throw new Error("roast does not name a specific flaw");
  }
  return line;
}

function main(): void {
  const entry = buildEntry(ROAST);
  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  writeFileSync(OUTPUT_PATH, entry + "\n", "utf8");

  const onDisk = readFileSync(OUTPUT_PATH, "utf8").replace(/\n$/, "");
  if (onDisk !== entry) {
    throw new Error("entry on disk differs from the roast");
  }
  // Round-trip guard: the file must contain exactly the roast plus one
  // trailing newline — no extra blank lines, no stray whitespace — and the
  // length counted from the file itself must still be within the gate.
  const rawOnDisk = readFileSync(OUTPUT_PATH, "utf8");
  if (rawOnDisk !== entry + "\n") {
    throw new Error("entry file is not exactly the roast plus one newline");
  }
  if ([...onDisk].length !== [...entry].length || [...onDisk].length > 180) {
    throw new Error("entry length on disk is out of range");
  }
  console.log(`Wrote ${entry.length} characters to ${OUTPUT_PATH}`);
}

main();
