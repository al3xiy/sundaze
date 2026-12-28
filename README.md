# Sundaze

A quiet, offline music player for Ubuntu. Sundaze keeps your MP3s where they
live, remembers your library and playlists locally, and never touches the
network.

> **Build status:** Step 1 of 7 — scaffold complete. The app shell, security
> boundary, local database and migrations are in place. Adding music, playback,
> playlists, shortcuts and the `.deb` package are built in the next steps.

## Stack

| Layer          | Choice                                                 |
| -------------- | ------------------------------------------------------ |
| Desktop shell  | Electron + electron-vite                               |
| Renderer       | React, TypeScript, Tailwind CSS, shadcn/ui, Remix Icon |
| State          | Zustand                                                |
| Database       | SQLite via better-sqlite3, Drizzle ORM + Drizzle Kit   |
| Validation     | Zod (every IPC payload)                                |
| Metadata       | music-metadata (MP3 tags)                              |
| Playback       | HTML `<audio>` + a `sundaze://` protocol stream        |
| Packaging      | electron-builder (`.deb`)                              |
| Type & spacing | Inter Tight (display) + Inter (text), bundled offline  |

## Getting started

### Requirements

- Ubuntu Linux (x64)
- Node.js 22.12 or newer
- pnpm 12
- Build tools for the native SQLite module: `build-essential`, `python3`
- `unzip` (used by the post-install helper to unpack Electron reliably)

```bash
sudo apt install build-essential python3 unzip
pnpm install
pnpm dev
```

`pnpm install` downloads Electron, rebuilds `better-sqlite3` against Electron's
ABI, and keeps `node_modules` hoisted so the packaged app can ship the native
module cleanly.

### Scripts

| Script                | What it does                                                |
| --------------------- | ----------------------------------------------------------- |
| `pnpm dev`            | Run Sundaze in development with Vite HMR                    |
| `pnpm build`          | Type-check and build main, preload and renderer into `out/` |
| `pnpm start`          | Preview the production build locally                        |
| `pnpm typecheck`      | Type-check the Node and web TypeScript projects             |
| `pnpm lint`           | Run ESLint across the repository                            |
| `pnpm format`         | Format with Prettier                                        |
| `pnpm db:generate`    | Generate a new Drizzle SQL migration from `schema.ts`       |
| `pnpm rebuild:native` | Force-rebuild `better-sqlite3` from source for Electron     |
| `pnpm build:linux`    | Build and package a `.deb` into `release/`                  |
| `pnpm build:dir`      | Build an unpacked Linux app into `release/` for inspection  |

## Current capabilities (Step 1)

- Premium, light, spacious app shell with a custom title bar, sidebar, library
  canvas and persistent player dock.
- `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`.
- Typed preload bridge (`window.sundaze`) with only purpose-built functions.
- Zod-validated IPC handlers that also verify the sender frame.
- SQLite database in `app.getPath("userData")`, opened in the main process with
  Drizzle migrations applied on startup (initial schema: songs, playlists,
  playlist songs).
- Strict production CSP, blocked remote HTTP(S)/WebSocket requests, denied
  navigation, popups and webviews.
- `sundaze://` scheme registered as privileged and ready for streamed audio;
  its handler returns `404` until playback lands in Step 2.
- Local-only fonts, Remix Icon, app icon and electron-builder configuration.

The **Add music** button and player dock controls are intentionally disabled in
this step.

## Architecture

```text
┌──────────────────────────── Renderer (sandboxed) ────────────────────────────┐
│  React + Tailwind + shadcn/ui + Remix Icon                                   │
│  Zustand stores (UI, library; player state arrives with playback)            │
│                                                                              │
│  window.sundaze  ──►  contextBridge API from preload (no Node primitives)    │
└───────────────────────────────────┬──────────────────────────────────────────┘
                                    │ ipcRenderer.invoke (validated with Zod)
┌───────────────────────────────────▼──────────────────────────────────────────┐
│                              Main process (Node)                             │
│  IPC handlers ──► library / playlist services ──► Drizzle ──► better-sqlite3 │
│  music-metadata (MP3 tags)                                                   │
│  sundaze:// protocol handler ──► Range-aware file streaming (Step 2)         │
│  SQLite file: app.getPath("userData")/sundaze.db                             │
│  Migrations: ./drizzle (dev) · resources/drizzle (packaged)                  │
└──────────────────────────────────────────────────────────────────────────────┘
```

- **No Node in the renderer.** All file-system and database access stays in the
  main process. The preload script exposes a frozen object with a handful of
  async functions.
- **No file paths in the renderer.** Songs are referenced by database id;
  playback will use `sundaze://track/<id>`, and the protocol handler checks the
  library before serving a stream.
- **Files are indexed, not copied.** The library stores the absolute path plus
  parsed metadata; missing files are handled gracefully (from Step 2 onward).
- **Offline by construction.** Fonts and icons are bundled. A session request
  guard cancels all non-local network traffic, and navigation, popups and
  webviews are blocked. In development only, the local Vite dev server and HMR
  socket are allowed.

### Process layout

```text
src/
├─ main/                    # Electron main process
│  ├─ index.ts              # app lifecycle, window, security wiring
│  ├─ security.ts           # trusted-frame check + network guard
│  ├─ protocol.ts           # sundaze:// scheme privileges and handler
│  ├─ db/
│  │  ├─ schema.ts          # Drizzle tables: songs, playlists, playlist_songs
│  │  └─ index.ts           # SQLite connection + Drizzle migrations
│  ├─ ipc/                  # typed, Zod-validated IPC registration
│  └─ library/service.ts    # library queries and song DTO mapping
├─ preload/index.ts         # contextBridge API (sandbox-safe, bundled as CJS)
├─ renderer/
│  ├─ index.html
│  └─ src/
│     ├─ App.tsx
│     ├─ components/ui/     # shadcn-style primitives (Button, Slider)
│     ├─ components/layout/ # Sidebar, PlayerDock
│     ├─ components/library/# LibraryView
│     ├─ components/brand/  # SunMark
│     ├─ stores/            # Zustand: UI view + library data
│     └─ index.css          # Tailwind v4 theme, fonts, motion
└─ shared/                  # channels, DTO types, Zod schemas (no Node APIs)

drizzle/                    # generated SQL migrations + Drizzle metadata
scripts/ensure-electron.mjs # reliable Electron binary fetch/extract
build/icon.svg|png          # app icon for the window and .deb
electron-builder.yml        # packaging configuration
```

## Data & persistence

- **Database path:** `app.getPath("userData")/sundaze.db`, which resolves to
  `~/.config/Sundaze/sundaze.db` on Ubuntu. Chromium's own files also live in
  that user-data folder.
- **SQLite pragmas:** WAL journaling, `foreign_keys = ON`, busy timeout.
- **Migrations:** Drizzle Kit writes SQL to `drizzle/`. On startup the main
  process runs Drizzle's migrator against the user database. In development the
  folder comes from the project root; in packaged builds electron-builder copies
  `drizzle/` to `resources/drizzle` via `extraResources`, so migrations run in
  the installed `.deb` too.
- **Tables:** `songs` (path, filename, title, artist, album, duration, track
  number, added time), `playlists`, and `playlist_songs` (ordered join table
  with cascading deletes).

Changing the schema:

```bash
# edit src/main/db/schema.ts, then
pnpm db:generate
```

## Design

- Warm bone canvas (`#f6f5f2`), ink black type, hairline rules, softly lit
  white panels, a single sun-orange accent.
- Thin, tall typography: Inter Tight ExtraLight/Light for display and titles,
  Inter Light for supporting copy, generous spacing and measured line lengths.
- Motion is restrained: one slow float on the sun mark, staggered fade-up on
  first paint, 300 ms silk easing for hover/press states, and full
  `prefers-reduced-motion` support.
- Custom hidden title bar with native window controls overlaid on a 52 px
  draggable strip.

## Linux notes

### Sandbox

Sundaze always runs with Chromium's sandbox enabled (`sandbox: true`,
`contextIsolation: true`, `nodeIntegration: false`). In this repository's
environment `pnpm dev` launches with the sandbox active out of the box. Do not
add `--no-sandbox` or set `NO_SANDBOX=1` as a workaround.

If Electron fails to start on Ubuntu 24.04+ with an error about user
namespaces or the `chrome-sandbox` helper, AppArmor is likely blocking
unprivileged user namespaces for the development Electron binary. The targeted
fix is an AppArmor profile for that binary (not disabling the sandbox):

```text
# /etc/apparmor.d/sundaze-dev
abi <abi/4.0>,
include <tunables/global>

profile sundaze-dev /home/alex/work/sundaze/node_modules/electron/dist/electron flags=(unconfined) {
  userns,
  include if exists <local/sundaze-dev>
}
```

```bash
sudo apparmor_parser -r /etc/apparmor.d/sundaze-dev
```

Adjust the path if the repository lives elsewhere. Installing the packaged
`.deb` avoids running the dev binary altogether.

### Native module

`better-sqlite3` is rebuilt from source for Electron by the post-install step
and by `pnpm rebuild:native` (which forces the compile with
`npm_config_force_build=1`). The compiled binding is
`node_modules/better-sqlite3/build/Release/better_sqlite3.node`. Packaging keeps
`better-sqlite3` unpacked from the asar archive so the binding can load.

### Packaging

`electron-builder.yml` targets a Debian package (`deb`, x64) with app id
`app.sundaze.player`, executable `sundaze`, desktop category `AudioVideo`,
bundled icon and Drizzle migrations as extra resources. The `.deb` output is
written to `release/<version>/sundaze_<version>_amd64.deb`. Packaging is
verified in Step 7.

## Roadmap

- [x] **1. Scaffold** — Electron + electron-vite, secure bridge, DB migrations,
      premium shell, docs
- [ ] **2. Add and play one file** — file picker, MP3 tags, Range-capable
      `sundaze://` streaming, first playback
- [ ] **3. Library** — file/folder import, list with title/artist/album/duration,
      fallbacks, missing-file handling, persistence
- [ ] **4. Player controls** — play/pause, next/previous, seek, volume
- [ ] **5. Playlists** — create, rename, delete, add/remove songs, persistence
- [ ] **6. Shortcuts** — Space, arrows, Ctrl+arrows, volume keys, text-field
      guard
- [ ] **7. Packaging** — `.deb` build, install and verify migrations + native
      module in the packaged app

## Testing this step

1. `pnpm install` (already done if `node_modules` exists).
2. `pnpm dev`.
3. Confirm the Sundaze window opens with the light, airy library shell.
4. Confirm the sidebar shows **On this device**, `v0.1.0` and a library count
   of `0`.
5. Confirm `~/.config/Sundaze/sundaze.db` exists after launch and contains the
   Drizzle tables (`songs`, `playlists`, `playlist_songs`,
   `__drizzle_migrations`).
6. In DevTools (or by inspecting the window) confirm `window.sundaze` is
   available while `require` and `process` are `undefined`.
7. Close and reopen the app; it should launch cleanly with the same database.
8. `pnpm typecheck && pnpm lint` should pass.
