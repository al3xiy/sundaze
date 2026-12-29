/**
 * better-sqlite3 is rebuilt from source for Electron on Linux. On Windows/macOS
 * the package's bundled N-API prebuild is already ABI-compatible with Electron
 * (and is what electron-builder packages), so no C++ toolchain is required.
 */
import { spawnSync } from "node:child_process"
import { existsSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const betterSqliteDir = join(root, "node_modules", "better-sqlite3")

if (process.platform !== "linux") {
  const prebuild = join(
    betterSqliteDir,
    "prebuilds",
    `${process.platform}-${process.arch}.node`
  )
  if (!existsSync(prebuild)) {
    console.error(
      `[sundaze] Missing better-sqlite3 prebuild for ${process.platform}-${process.arch}.`
    )
    process.exit(1)
  }
  console.log(
    `[sundaze] Using better-sqlite3 N-API prebuild for ${process.platform}-${process.arch}.`
  )
  process.exit(0)
}

const cli = join(root, "node_modules", "@electron", "rebuild", "lib", "cli.js")
const result = spawnSync(
  process.execPath,
  [cli, "-f", "-w", "better-sqlite3", "--build-from-source"],
  {
    cwd: root,
    stdio: "inherit",
    env: { ...process.env, npm_config_force_build: "1" },
  }
)

if (result.error) {
  console.error("[sundaze] Failed to start electron-rebuild:", result.error)
  process.exit(1)
}
process.exit(result.status ?? 1)
