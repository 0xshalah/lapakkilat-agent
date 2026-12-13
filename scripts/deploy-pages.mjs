// One-command redeploy of the static landing to GitHub Pages.
// Usage: node scripts/deploy-pages.mjs [owner/repo]
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const REPO_SLUG = process.argv[2] ?? process.env.PAGES_REPO_SLUG ?? "0xshalah/lapakkilat-agent";
const REPO_NAME = REPO_SLUG.split("/")[1];
const DEPLOY_DIR = path.join(ROOT, ".pages-deploy");

function run(cmd, args, options = {}) {
  const result = spawnSync(cmd, args, { stdio: "inherit", cwd: ROOT, shell: false, ...options });
  if (result.status !== 0) {
    console.error(`[deploy] failed: ${cmd} ${args.join(" ")}`);
    process.exit(result.status ?? 1);
  }
  return result;
}

function git(args, cwd) {
  run("git", args, { cwd });
}

console.log("[deploy] 1/4 build static export");
run(process.execPath, [path.join(ROOT, "scripts", "build-pages.mjs")], {
  env: { ...process.env, PAGES_REPO: REPO_NAME, PAGES_SITE_URL: `https://${REPO_SLUG.split("/")[0]}.github.io/${REPO_NAME}` },
});

console.log("[deploy] 2/4 stage gh-pages tree");
fs.rmSync(DEPLOY_DIR, { recursive: true, force: true });
fs.cpSync(path.join(ROOT, ".pages-build", "out"), DEPLOY_DIR, { recursive: true });
fs.writeFileSync(path.join(DEPLOY_DIR, ".nojekyll"), "");

console.log("[deploy] 3/4 commit");
git(["init", "-b", "gh-pages", "-q"], DEPLOY_DIR);
git(["config", "user.name", process.env.GIT_AUTHOR_NAME ?? "0xshalah"], DEPLOY_DIR);
git(["config", "user.email", process.env.GIT_AUTHOR_EMAIL ?? "0xshalah@users.noreply.github.com"], DEPLOY_DIR);
git(["add", "-A"], DEPLOY_DIR);
git(["commit", "-q", "-m", `deploy: static landing ${new Date().toISOString()}`], DEPLOY_DIR);

console.log("[deploy] 4/4 push");
git(["remote", "add", "origin", `https://github.com/${REPO_SLUG}.git`], DEPLOY_DIR);
git(["push", "--force", "origin", "gh-pages"], DEPLOY_DIR);

console.log("[deploy] trigger Pages build");
const build = spawnSync("gh", ["api", "-X", "POST", `repos/${REPO_SLUG}/pages/builds`], {
  cwd: ROOT,
  shell: false,
  encoding: "utf8",
});
if (build.status === 0) console.log(build.stdout.trim());
else console.log("[deploy] build trigger skipped (gh unavailable or Pages already queued)");

console.log(`\n[deploy] done -> https://${REPO_SLUG.split("/")[0]}.github.io/${REPO_NAME}/`);
console.log("[deploy] allow 1-2 minutes, then: npm run pages:check");
