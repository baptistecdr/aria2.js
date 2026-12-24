// Type-checks and imports the packed tarball, i.e. what users install from npm.
// Run "npm run build" first.
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../..", import.meta.url));
const tsc = join(root, "node_modules/.bin/tsc");
const dir = mkdtempSync(join(tmpdir(), "aria2-package-"));

function run(command, args, cwd = dir) {
  execFileSync(command, args, { cwd, stdio: "inherit" });
}

try {
  const [{ filename }] = JSON.parse(execFileSync("npm", ["pack", "--json", "--pack-destination", dir], { cwd: root, encoding: "utf8" }));
  const packageDir = join(dir, "node_modules/@baptistecdr/aria2");
  mkdirSync(packageDir, { recursive: true });
  run("tar", ["-xzf", join(dir, filename), "-C", packageDir, "--strip-components=1"]);

  writeFileSync(join(dir, "package.json"), JSON.stringify({ type: "module" }));
  copyFileSync(join(root, "test/package/consumer.ts"), join(dir, "consumer.ts"));

  for (const [module, moduleResolution] of [
    ["preserve", "bundler"],
    ["nodenext", "nodenext"],
  ]) {
    console.log(`Type-checking with moduleResolution: ${moduleResolution}`);
    const compilerOptions = { module, moduleResolution, target: "ES2023", lib: ["ES2023", "DOM"], types: [], strict: true, noEmit: true };
    writeFileSync(join(dir, "tsconfig.json"), JSON.stringify({ compilerOptions, files: ["consumer.ts"] }));
    run(tsc, ["-p", dir]);
  }

  console.log("Importing the package");
  run(process.execPath, ["--input-type=module", "-e", 'import Aria2 from "@baptistecdr/aria2"; new Aria2();']);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
