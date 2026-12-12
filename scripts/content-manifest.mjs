// Writes src/generated/protected.json: the slugs of case studies with `protected: true`.
// proxy.ts reads it to gate those routes. Runs automatically before `dev` and `build`.
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const dir = path.join(process.cwd(), "content", "work");
const slugs = fs
  .readdirSync(dir)
  .filter((f) => f.endsWith(".mdx"))
  .filter((f) => matter(fs.readFileSync(path.join(dir, f), "utf8")).data.protected === true)
  .map((f) => f.replace(/\.mdx$/, ""))
  .sort();

const out = path.join(process.cwd(), "src", "generated", "protected.json");
fs.mkdirSync(path.dirname(out), { recursive: true });
const next = JSON.stringify(slugs, null, 2) + "\n";
if (!fs.existsSync(out) || fs.readFileSync(out, "utf8") !== next) fs.writeFileSync(out, next);
console.log(`[content] protected case studies: ${slugs.length ? slugs.join(", ") : "none"}`);
