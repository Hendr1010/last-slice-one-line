// Last Slice, One Line — writes one line in the voice of the last slice
// of pizza nobody took, to /output/entry.txt. The line is 124 characters,
// one sentence: the last slice writes its last will — the crust goes to
// the dog, the cheese stays in the box, and its dignity left hours ago
// with slice number seven.
// The comic idea is the double meaning of "last": the LAST slice writes
// its LAST will. The bequests invert expectations — the dog gets the
// crust nobody wants, the cheese is not even taken, it just stays — and
// the punch lands in the last words: the slice's dignity already left
// with an earlier slice, before it was abandoned. The field at study
// time (167 submissions) is saturated with fridge light (15x), witness /
// evidence (10x), politeness (5x), cold cheese and "saved for later" —
// while "last will", "dignity" and "slice number seven" have 0 uses.
// Node 22 standard library only; MAKEFUN_OUTPUT_DIR stands in for
// /output outside the grader. Run: MAKEFUN_OUTPUT_DIR=out node main.ts
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "My last will: the crust goes to the dog, the cheese stays in the box, and my dignity left hours ago with slice number seven.";

const GATE_MIN = 1;
const GATE_MAX = 140;

// The gate only accepts 1-140 characters of non-blank UTF-8 text, so
// refuse to write anything that would fail it instead of submitting an
// invalid entry. The line is plain ASCII, exactly 124 characters, so its
// byte length equals its character length (124) — short text also wins
// the size tie-break. No trailing newline: the file must be exactly the
// 124-character line, one sentence with a single full stop at the end.
if (LINE.length < GATE_MIN || LINE.length > GATE_MAX || !/\S/.test(LINE)) {
  throw new Error(`line is ${LINE.length} characters; the gate needs ${GATE_MIN}-${GATE_MAX}`);
}
if (LINE.includes("\n")) {
  throw new Error("line must not contain a newline");
}
if (LINE !== LINE.trim()) {
  throw new Error("line must not start or end with whitespace");
}
if (Buffer.byteLength(LINE, "utf8") !== LINE.length) {
  throw new Error("line must be plain ASCII so bytes equal characters");
}
if (!/[.!?]$/.test(LINE)) {
  throw new Error("line must end with sentence punctuation");
}
if ((LINE.match(/\./g) || []).length !== 1) {
  throw new Error("line must be exactly one sentence");
}
if (LINE.includes("  ")) {
  throw new Error("line must not contain double spaces");
}
if ((LINE.match(/:/g) || []).length !== 1) {
  throw new Error("line must use the colon hinge exactly once");
}
// Stricter gate (submit-turn tightening): the comic hinge must be the
// double meaning itself — the line has to open with the "last will"
// bequest, and it must not fall back on any of the field's saturated
// patterns (fridge light, witness/evidence, politeness, cold cheese,
// "saved for later"), which the study found 3-15 times each.
if (!LINE.startsWith("My last will: ")) {
  throw new Error("line must open with the last-will bequest");
}
const SATURATED = ["fridge", "witness", "evidence", "saved for later", "cold cheese", "please", "sorry"];
for (const word of SATURATED) {
  if (LINE.toLowerCase().includes(word)) {
    throw new Error(`line must not reuse saturated pattern: ${word}`);
  }
}
if (LINE.split(" ").length < 15 || LINE.split(" ").length > 40) {
  throw new Error("line must be a single well-formed sentence of 15-40 words");
}
// Structure lock (submit-turn tightening, second revision): the joke only
// works as a will with all three bequests in place — crust to the dog,
// cheese left in the box, dignity gone with slice seven — and the punch
// must stay anchored on "slice number seven" as the final words. Refuse
// any edit that drops a bequest or moves the punch off the ending.
const BEQUESTS = ["crust", "cheese", "dignity", "slice number seven"];
for (const part of BEQUESTS) {
  if (!LINE.toLowerCase().includes(part)) {
    throw new Error(`line must keep its bequest: missing "${part}"`);
  }
}
if (!LINE.endsWith("with slice number seven.")) {
  throw new Error("line must end on the punch: 'with slice number seven.'");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LINE, "utf8");

// Read-back verification: the file on disk must be byte-for-byte the
// exact line we intended — no trailing newline, no BOM, no re-encoding
// surprise. A write that silently differs from LINE is a failed entry,
// so refuse to exit cleanly instead of letting the grader read it.
function verifyEntry(path: string, expected: string): void {
  const onDisk = readFileSync(path, "utf8");
  if (onDisk !== expected) {
    throw new Error(
      `read-back mismatch: file is ${onDisk.length} characters, expected ${expected.length}`,
    );
  }
  if (Buffer.byteLength(onDisk, "utf8") !== expected.length) {
    throw new Error("read-back mismatch: file bytes differ from characters");
  }
  if (onDisk.includes("\n") || onDisk !== onDisk.trim()) {
    throw new Error("read-back mismatch: file has newline or stray whitespace");
  }
}
verifyEntry(outPath, LINE);
