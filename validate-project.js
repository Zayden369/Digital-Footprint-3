const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const root = process.cwd();
const targets = ["server.js", "src", "tests", "scripts"];

function collectJavaScriptFiles(target) {
  const fullPath = path.join(root, target);
  if (!fs.existsSync(fullPath)) return [];
  const stat = fs.statSync(fullPath);
  if (stat.isFile()) return fullPath.endsWith(".js") ? [fullPath] : [];

  return fs.readdirSync(fullPath).flatMap((entry) => {
    return collectJavaScriptFiles(path.join(target, entry));
  });
}

const files = targets.flatMap(collectJavaScriptFiles);
const failures = files.filter((file) => {
  const result = spawnSync(process.execPath, ["--check", file], { stdio: "inherit" });
  return result.status !== 0;
});

if (failures.length > 0) {
  console.error(`Validation failed for ${failures.length} file(s).`);
  process.exit(1);
}

console.log(`Validated ${files.length} JavaScript files.`);
