import { mkdirSync } from "node:fs"
import { dirname, join } from "node:path"
import Database from "better-sqlite3"
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3"
import { migrate } from "drizzle-orm/better-sqlite3/migrator"
import { app } from "electron"
import * as schema from "./schema"

export type SundazeDb = BetterSQLite3Database<typeof schema>

export interface DatabaseHandle {
  db: SundazeDb
  sqlite: Database.Database
  path: string
  close: () => void
}

/** The database always lives inside Electron's per-user data directory. */
export function getDatabasePath(): string {
  return join(app.getPath("userData"), "sundaze.db")
}

/**
 * In development Drizzle migrations are read from the repository's `drizzle/`
 * folder. In a packaged app they are copied to `resources/drizzle` through
 * electron-builder's `extraResources`.
 */
export function getMigrationsDir(): string {
  return app.isPackaged
    ? join(process.resourcesPath, "drizzle")
    : join(app.getAppPath(), "drizzle")
}

export interface OpenDatabaseOptions {
  path?: string
  migrationsDir?: string
}

export function openDatabase(
  options: OpenDatabaseOptions = {}
): DatabaseHandle {
  const databasePath = options.path ?? getDatabasePath()
  const migrationsFolder = options.migrationsDir ?? getMigrationsDir()

  mkdirSync(dirname(databasePath), { recursive: true })

  const sqlite = new Database(databasePath)
  try {
    sqlite.pragma("journal_mode = WAL")
    sqlite.pragma("foreign_keys = ON")
    sqlite.pragma("busy_timeout = 5000")

    const db = drizzle(sqlite, { schema })
    migrate(db, { migrationsFolder })

    return {
      db,
      sqlite,
      path: databasePath,
      close: () => {
        if (sqlite.open) sqlite.close()
      },
    }
  } catch (error) {
    if (sqlite.open) sqlite.close()
    throw error
  }
}
