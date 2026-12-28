/**
 * Electron 45 downloads its binary lazily through `install-electron`, whose
 * native zip extractor can crash with SIGILL on some Linux CPUs. On Linux we
 * download the same checksum-verified archive via @electron/get and extract it
 * with the system `unzip`, falling back to Electron's own installer elsewhere.
 */
import { spawnSync } from "node:child_process"
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const electronDir = join(root, "node_modules", "electron")

if (!existsSync(electronDir)) {
  console.error(
    "[sundaze] Electron is not installed. Run `pnpm install` first."
  )
  process.exit(1)
}

const electronPkg = JSON.parse(
  readFileSync(join(electronDir, "package.json"), "utf8")
)
const platformPath =
  process.platform === "win32"
    ? "electron.exe"
    : process.platform === "darwin"
      ? "Electron.app/Contents/MacOS/Electron"
      : "electron"
const distDir = join(electronDir, "dist")

function isInstalled() {
  try {
    const version = readFileSync(join(distDir, "version"), "utf8").trim()
    const pathTxt = readFileSync(join(electronDir, "path.txt"), "utf8")
    return (
      version === electronPkg.version &&
      pathTxt === platformPath &&
      existsSync(join(distDir, platformPath))
    )
  } catch {
    return false
  }
}

if (isInstalled()) {
  process.exit(0)
}

const require = createRequire(import.meta.url)
const { downloadArtifact } = require("@electron/get")

console.log(`[sundaze] Fetching Electron v${electronPkg.version}...`)

let zipPath
try {
  zipPath = await downloadArtifact({
    version: electronPkg.version,
    artifactName: "electron",
    platform: process.platform,
    arch: process.arch,
    checksums: JSON.parse(
      readFileSync(join(electronDir, "checksums.json"), "utf8")
    ),
  })
} catch (error) {
  console.error("[sundaze] Could not download Electron:", error.message)
  process.exit(1)
}

function finishExtraction() {
  const nestedTypes = join(distDir, "electron.d.ts")
  if (existsSync(nestedTypes)) {
    renameSync(nestedTypes, join(electronDir, "electron.d.ts"))
  }
  writeFileSync(join(electronDir, "path.txt"), platformPath)
}

if (process.platform === "linux") {
  const hasUnzip = spawnSync("unzip", ["-v"], { stdio: "ignore" }).status === 0
  if (hasUnzip) {
    rmSync(distDir, { recursive: true, force: true })
    mkdirSync(distDir, { recursive: true })
    const result = spawnSync("unzip", ["-q", zipPath, "-d", distDir], {
      stdio: "inherit",
    })
    if (result.status === 0) {
      finishExtraction()
      process.exit(0)
    }
    rmSync(distDir, { recursive: true, force: true })
  }
}

const fallback = spawnSync(
  process.execPath,
  [join(electronDir, "install.js")],
  {
    stdio: "inherit",
    env: { ...process.env, electron_config_cache: dirname(zipPath) },
  }
)

if (fallback.status !== 0) {
  console.error(
    "[sundaze] Electron could not be extracted. Install `unzip` and run `pnpm install` again."
  )
}

process.exit(fallback.status ?? 1)
