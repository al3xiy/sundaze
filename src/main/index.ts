import { join } from "node:path"
import { app, BrowserWindow, dialog, Menu } from "electron"
import { IPC_CHANNELS } from "../shared/channels"
import { openDatabase, type DatabaseHandle } from "./db"
import { registerIpcHandlers } from "./ipc/register"
import {
  registerMediaProtocol,
  registerMediaSchemePrivileges,
} from "./protocol"
import { installNetworkGuard, isTrustedRendererUrl } from "./security"

const APP_NAME = "Sundaze"

app.setName(APP_NAME)

// The scheme must be registered before the app is ready.
registerMediaSchemePrivileges()

let mainWindow: BrowserWindow | null = null
let database: DatabaseHandle | null = null

function createMainWindow(): BrowserWindow {
  const window = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 1040,
    minHeight: 700,
    show: false,
    title: APP_NAME,
    // Matches the fallback theme (Black · Cyan · Magenta); the renderer syncs
    // the actual colors for the active theme as soon as it mounts.
    backgroundColor: "#0a0b0e",
    autoHideMenuBar: true,
    // Frameless window: the app's own top navbar supplies the drag region and
    // the minimize / maximize / close controls.
    frame: false,
    webPreferences: {
      preload: join(__dirname, "../preload/index.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      spellcheck: false,
    },
  })

  window.once("ready-to-show", () => {
    window.show()
  })

  const sendMaximizedState = (maximized: boolean) => {
    if (!window.webContents.isDestroyed()) {
      window.webContents.send(IPC_CHANNELS.windowMaximizedChanged, maximized)
    }
  }
  window.on("maximize", () => sendMaximizedState(true))
  window.on("unmaximize", () => sendMaximizedState(false))

  // Never open new windows or navigate away from the bundled renderer.
  window.webContents.setWindowOpenHandler(() => ({ action: "deny" }))
  window.webContents.on("will-navigate", (event, url) => {
    if (!isTrustedRendererUrl(url)) {
      event.preventDefault()
    }
  })
  window.webContents.on("will-attach-webview", (event) => {
    event.preventDefault()
  })

  const devRendererUrl = process.env.ELECTRON_RENDERER_URL
  if (devRendererUrl) {
    void window.loadURL(devRendererUrl)
  } else {
    void window.loadFile(join(__dirname, "../renderer/index.html"))
  }

  window.on("closed", () => {
    if (mainWindow === window) {
      mainWindow = null
    }
  })

  return window
}

function focusMainWindow(): void {
  if (!mainWindow) {
    mainWindow = createMainWindow()
    return
  }
  if (mainWindow.isMinimized()) {
    mainWindow.restore()
  }
  mainWindow.show()
  mainWindow.focus()
}

const hasSingleInstanceLock = app.requestSingleInstanceLock()

if (!hasSingleInstanceLock) {
  app.quit()
} else {
  app.on("second-instance", () => {
    focusMainWindow()
  })

  app
    .whenReady()
    .then(() => {
      Menu.setApplicationMenu(null)

      database = openDatabase()
      registerIpcHandlers(database)
      registerMediaProtocol(database)
      installNetworkGuard()

      mainWindow = createMainWindow()

      app.on("activate", () => {
        if (BrowserWindow.getAllWindows().length === 0) {
          mainWindow = createMainWindow()
        }
      })
    })
    .catch((error: unknown) => {
      const message = error instanceof Error ? error.message : String(error)
      dialog.showErrorBox(
        "Sundaze could not start",
        `Sundaze ran into a problem while preparing its local library.\n\n${message}`
      )
      app.quit()
    })

  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
      app.quit()
    }
  })

  app.on("before-quit", () => {
    database?.close()
    database = null
  })
}
