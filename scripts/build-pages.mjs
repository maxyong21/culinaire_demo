// Builds the static site for GitHub Pages "Deploy from a branch" (master, / root):
// the site lives in /docs, and the root index.html redirects visitors there.
// Usage: npm run build:pages   (then commit + push the docs/ folder)
import { execSync } from "node:child_process";
import { cpSync, rmSync, writeFileSync } from "node:fs";

const REPO = "culinaire_demo";
execSync("npx next build", { stdio: "inherit", env: { ...process.env, NEXT_PUBLIC_BASE_PATH: `/${REPO}/docs` } });
rmSync("docs", { recursive: true, force: true });
cpSync("out", "docs", { recursive: true });
writeFileSync("docs/.nojekyll", "");
console.log("✔ Static site written to docs/");
