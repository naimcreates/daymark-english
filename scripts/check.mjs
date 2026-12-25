import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { readFileSync, readdirSync, statSync } from "node:fs";
import assert from "node:assert/strict";
process.chdir(fileURLToPath(new URL("../", import.meta.url)));
for (const demo of [false, true]) {
  execFileSync(process.execPath, ["scripts/build.mjs", ...(demo ? ["--demo"] : [])], { stdio: "inherit" });
  const out = demo ? "demo-dist" : "dist";
  const files = readdirSync(out, { recursive: true }).filter((f) => statSync(out + "/" + f).isFile());
  const page = readFileSync(out + "/index.html", "utf8");
  assert.equal(files.filter((f) => f.endsWith(".bin")).length, demo ? 0 : 14);
  assert.equal(page.includes('id="access"'), !demo);
  assert.equal(page.includes('id="answers"'), demo);
  for (const path of files) {
    assert(!/\.pdf$|\.mp3$|\.env|\.git|Access\.txt|course\.json|\.zip$|\.md$/i.test(path));
    const item = out + "/" + path;
    if (path.endsWith(".js")) execFileSync(process.execPath, ["--check", item]);
    if (/\.(js|html|css)$/.test(path))
      assert(!/COURSE_KEY|SUPABASE_SERVICE_ROLE/i.test(readFileSync(item, "utf8")));
    if (demo) assert(!/unlock|app\.js|content|audio|workbook|course\.bin/.test(path));
  }
  for (const [, path] of page.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (!path.startsWith("#") && path !== "./") assert(files.includes(path), path);
  }
  if (!demo)
    for (const name of [
      "course.bin",
      "book.bin",
      ...Array.from({ length: 12 }, (_, i) => "voice-" + (i + 1) + ".bin"),
    ])
      assert(statSync(out + "/" + name).size > 1000);
}
assert.equal(JSON.parse(readFileSync("vercel.json")).outputDirectory, "dist");
console.log("Checked both builds and confirmed the free sampler is separate.");
