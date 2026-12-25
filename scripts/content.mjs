import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL("../", import.meta.url)));
const mode = process.argv[2];
if (!["open", "save", "verify"].includes(mode))
  throw Error("Use open, save or verify with a code file on standard input.");
if (process.stdin.isTTY) throw Error("Redirect the access file to stdin. Never pass the code as an argument.");
const code = readFileSync(0, "utf8").split(/\r?\n/)[0].trim();
if (!/^[a-zA-Z0-9_-]{43}$/.test(code)) throw Error("Missing access code.");
const key = Buffer.from(code, "base64url");
function open(name) {
  const b = readFileSync("content/" + name);
  const c = createDecipheriv("aes-256-gcm", key, b.subarray(0, 12));
  c.setAAD(Buffer.from(name));
  c.setAuthTag(b.subarray(-16));
  return Buffer.concat([c.update(b.subarray(12, -16)), c.final()]);
}
function check(x) {
  if (
    x.days?.length !== 91 ||
    x.days[0] !== null ||
    x.days.slice(1).some((d, i) => d.day !== i + 1) ||
    x.units?.length !== 15 ||
    x.tracks?.length !== 12 ||
    x.guides?.length !== 23 ||
    !x.learner?.storage
  )
    throw Error("Unexpected course structure");
}
const original = JSON.parse(open("course.bin"));
check(original);
if (mode === "open") {
  mkdirSync("private", { recursive: true, mode: 0o700 });
  writeFileSync("private/course.json", JSON.stringify(original, null, 2) + "\n", { mode: 0o600, flag: "wx" });
  console.log("Editable copy created in private/course.json");
} else if (mode === "save") {
  const obj = JSON.parse(readFileSync("private/course.json", "utf8"));
  check(obj);
  const nonce = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key, nonce);
  c.setAAD(Buffer.from("course.bin"));
  const body = Buffer.concat([c.update(JSON.stringify(obj)), c.final()]);
  writeFileSync("content/course.bin", Buffer.concat([nonce, body, c.getAuthTag()]));
  check(JSON.parse(open("course.bin")));
  console.log("Saved encrypted lesson data. Review the local build before committing.");
} else {
  if (open("book.bin").subarray(0, 5).toString() !== "%PDF-") throw Error("Invalid book");
  for (let i = 1; i <= 12; i++)
    if (open("voice-" + i + ".bin").length < 1000) throw Error("Invalid audio file");
  console.log("Verified 90 days, 15 units, 23 guides, PDF and all 12 audio files.");
}
