"use strict"

const fs = require("fs")
const os = require("os")
const path = require("path")

const ROOT = path.resolve(__dirname, "..")
const NODE_MODULES = path.join(ROOT, "node_modules")
const DIST_DIR = path.join(ROOT, "dist")

const TARGETS = {
  band10: {
    prefix: "VietNav-Band10",
    overlayDir: null
  },
  watchs4: {
    prefix: "VietNav-WatchS4-Beta",
    overlayDir: path.join(ROOT, "targets", "watchs4")
  }
}

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true })
  const entries = fs.readdirSync(src, { withFileTypes: true })
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i]
    const from = path.join(src, entry.name)
    const to = path.join(dst, entry.name)
    if (entry.isDirectory()) {
      copyDir(from, to)
    } else if (entry.isFile()) {
      fs.copyFileSync(from, to)
    }
  }
}

// Always unlink/rmdir the staging node_modules junction before removing stageDir
// so a Windows NTFS junction target is never traversed or deleted.
function removeLinkOnly(linkPath) {
  let stat = null
  try {
    stat = fs.lstatSync(linkPath)
  } catch (e) {
    if (e && e.code === "ENOENT") return
    throw e
  }
  if (!stat.isSymbolicLink()) {
    throw new Error("Refusing to remove non-symlink node_modules at " + linkPath)
  }
  try {
    fs.unlinkSync(linkPath)
  } catch (e) {
    fs.rmdirSync(linkPath)
  }
}

function cleanStageDir(stageDir) {
  if (!fs.existsSync(stageDir)) return
  const nmLink = path.join(stageDir, "node_modules")
  removeLinkOnly(nmLink)
  let stillExists = false
  try {
    fs.lstatSync(nmLink)
    stillExists = true
  } catch (e) {
    stillExists = !(e && e.code === "ENOENT")
  }
  if (stillExists) {
    throw new Error("Failed to remove node_modules link before cleaning stage: " + nmLink)
  }
  fs.rmSync(stageDir, { recursive: true, force: true })
}

function findProducedRpk(stageDir, reportedRpk) {
  if (reportedRpk && fs.existsSync(reportedRpk)) {
    return reportedRpk
  }
  const stageDist = path.join(stageDir, "dist")
  if (!fs.existsSync(stageDist)) return null
  const files = fs.readdirSync(stageDist).filter((f) => f.endsWith(".rpk"))
  if (files.length === 0) return null
  return path.join(stageDist, files[0])
}

async function main() {
  const target = process.argv[2]
  const mode = process.argv[3]

  if (!TARGETS[target] || (mode !== "debug" && mode !== "release")) {
    console.error("Usage: node scripts/build-target.js <band10|watchs4> <debug|release>")
    process.exit(1)
  }

  if (!fs.existsSync(NODE_MODULES)) {
    throw new Error("Missing node_modules at " + NODE_MODULES)
  }

  const targetSpec = TARGETS[target]
  if (targetSpec.overlayDir) {
    const overlayManifest = path.join(targetSpec.overlayDir, "manifest.json")
    if (!fs.existsSync(overlayManifest)) {
      throw new Error("Missing target manifest at " + overlayManifest)
    }
  }

  const VelaUxBuilder = require(path.join(NODE_MODULES, "aiot-toolkit", "lib", "builder", "VelaUxBuilder")).default
  const { CompileMode } = require(path.join(NODE_MODULES, "@aiot-toolkit", "aiotpack"))

  const stageDir = path.join(os.tmpdir(), "vietnav-stage-" + target + "-" + mode)
  let builder = null

  try {
    cleanStageDir(stageDir)
    fs.mkdirSync(stageDir, { recursive: true })

    fs.copyFileSync(path.join(ROOT, "package.json"), path.join(stageDir, "package.json"))
    copyDir(path.join(ROOT, "src"), path.join(stageDir, "src"))
    if (fs.existsSync(path.join(ROOT, "sign"))) {
      copyDir(path.join(ROOT, "sign"), path.join(stageDir, "sign"))
    }

    if (targetSpec.overlayDir) {
      const stagePages = path.join(stageDir, "src", "pages")
      if (fs.existsSync(stagePages)) {
        fs.rmSync(stagePages, { recursive: true, force: true })
      }
      const stageManifest = path.join(stageDir, "src", "manifest.json")
      if (fs.existsSync(stageManifest)) {
        fs.unlinkSync(stageManifest)
      }
      copyDir(targetSpec.overlayDir, path.join(stageDir, "src"))
    }

    const stagedManifestPath = path.join(stageDir, "src", "manifest.json")
    const manifest = JSON.parse(fs.readFileSync(stagedManifestPath, "utf8"))
    const version = String(manifest.versionName || "1.0.0").trim()

    const realNodeModules = fs.realpathSync(NODE_MODULES)
    fs.symlinkSync(
      realNodeModules,
      path.join(stageDir, "node_modules"),
      process.platform === "win32" ? "junction" : "dir"
    )

    let reportedRpk = null
    let buildError = null

    builder = new VelaUxBuilder({
      onBuildSuccess: (data) => {
        if (data && data.info && data.info.rpk) {
          reportedRpk = data.info.rpk
        }
      },
      onBuildError: (err) => {
        buildError = err || new Error("VelaUxBuilder reported build error")
      }
    })

    const compileMode = mode === "release" ? CompileMode.PRODUCTION : CompileMode.DEVELOPMENT
    await builder.build(stageDir, {
      mode: compileMode,
      watch: false,
      disableNSH: true,
      openVNC: false
    })

    if (buildError) {
      throw buildError instanceof Error ? buildError : new Error(String(buildError))
    }

    const producedRpk = findProducedRpk(stageDir, reportedRpk)
    if (!producedRpk) {
      throw new Error("Build finished but no .rpk file was produced in " + stageDir)
    }

    fs.mkdirSync(DIST_DIR, { recursive: true })
    const outName = targetSpec.prefix + "-" + version + (mode === "debug" ? ".debug.rpk" : ".rpk")
    const outPath = path.join(DIST_DIR, outName)
    fs.copyFileSync(producedRpk, outPath)

    const size = fs.statSync(outPath).size
    console.log("BUILT_TARGET target=" + target + " mode=" + mode + " out=" + outPath + " bytes=" + size)
  } finally {
    if (builder) {
      try {
        await builder.dispose()
      } catch (e) {
        console.warn("builder dispose warning: " + e.message)
      }
    }
    cleanStageDir(stageDir)
  }
}

main().then(() => {
  process.exit(0)
}).catch((err) => {
  console.error("BUILD_TARGET_ERROR:", err && err.stack ? err.stack : err)
  process.exit(1)
})
