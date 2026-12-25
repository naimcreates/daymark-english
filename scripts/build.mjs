import { readFileSync, writeFileSync, copyFileSync, mkdirSync, rmSync, lstatSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join, dirname } from "node:path";
const root = fileURLToPath(new URL("../", import.meta.url));
const demo = process.argv.includes("--demo");
const out = join(root, demo ? "demo-dist" : "dist");
rmSync(out, { force: true, recursive: true });
mkdirSync(out);
function copy(source, dest = source) {
  const path = join(root, source);
  if (!lstatSync(path).isFile()) throw Error("Expected a regular file at " + source);
  const target = join(out, dest);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(path, target);
}
for (const f of [
  "mark.svg",
  "hello.png",
  "fonts/DMSans_400Regular.ttf",
  "fonts/DMSans_700Bold.ttf",
  "fonts/NotoSansBengali-Bold.ttf",
  "fonts/NotoSansBengali-Regular.ttf",
  "fonts/OFL.txt",
  "fonts/OFL-Noto.txt",
])
  copy("assets/" + f);
if (demo) {
  for (const f of ["index.html", "sample.css", "sample.js"]) copy("preview/" + f, f);
} else {
  const read = (f) => readFileSync(join(root, "src", f), "utf8");
  const page = read("index.html").replace("<!--LAYOUT-->", () => read("layout.html"));
  if (!page.includes('id="rail"')) throw Error("Missing application layout");
  writeFileSync(join(out, "index.html"), page);
  for (const f of ["style.css", "app.js", "icons.js", "unlock.js"]) copy("src/" + f, f);
  for (const f of ["practice.png", "icons-license.txt"]) copy("assets/" + f);
  for (const f of [
    "book.bin",
    "course.bin",
    ...Array.from({ length: 12 }, (_, n) => "voice-" + (n + 1) + ".bin"),
  ])
    copy("content/" + f, f);
}
console.log(demo ? "Demo only → demo-dist/" : "Personal build → dist/");
