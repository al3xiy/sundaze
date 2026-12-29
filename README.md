# Sundaze

A quiet, offline music player for Ubuntu. Sundaze indexes the MP3s you already
have, remembers your library and playlists on your machine, and never touches
the network.

> Version 1.0.0 — MP3 only, local files only.

## Features

- **Upload / add music** — pick individual MP3 files or a whole folder
  (recursive) from native file pickers, or simply drag and drop MP3 files or
  folders onto the app window. `.mp3` matching is case-insensitive, so `.MP3`
  works too. Uploaded libraries persist across restarts and across dev and
  packaged runs.
- **Library** — every song with its title, artist, album and duration, read
  from MP3 tags with [music-metadata](https://github.com/Borewit/music-metadata).
  Missing tags fall back to the filename (without extension) and
  `Unknown artist` / `Unknown album`.
- **Playback** — play, pause, previous, next, seek, volume, and automatic
  advance to the next song. Files stream through a Range-capable custom
  `sundaze://` protocol; playback state is managed with Zustand.
- **Playlists** — create, rename and delete playlists; add songs from a
  playlist's "Add songs" picker or from the playlist menu on any library row;
  remove songs from a playlist. Deleting a playlist never deletes files.
- **Persistence** — library and playlists live in SQLite inside Electron's
  `userData` folder, so they survive restarts. Volume is remembered locally.
- **Missing files** — files are referenced in place and never copied. If a file
  moves or disappears, its row is marked **File missing**, cannot be played,
  and the protocol refuses to serve anything that is not in the library.
- **Offline by design** — fonts and icons are bundled; remote HTTP(S)/WebSocket
  requests are cancelled; navigation, popups and webviews are blocked.
- **Premium, calm UI** — thin Inter Tight display type, warm bone canvas,
  generous whitespace, softly lit glass panels, restrained motion and a single
  sun-orange accent.

### Keyboard shortcuts

Shortcuts work anywhere in the app window except while typing in a text field
or while a dialog or menu is open.

| Keys         | Action                  |
| ------------ | ----------------------- |
| `Space`      | Play / pause            |
| `←` / `→`    | Seek back / forward 5 s |
| `Ctrl` + `←` | Previous song           |
| `Ctrl` + `→` | Next song               |
| `↑` / `↓`    | Volume up / down by 5%  |

## Stack

| Layer         | Choice                                                       |
| ------------- | ------------------------------------------------------------ |
| Desktop shell | Electron 45 + electron-vite 6 + electron-builder 26          |
| Renderer      | React 19, TypeScript, Tailwind CSS v4, shadcn/ui, Remix Icon |
| State         | Zustand (UI, library, playlists, player, toasts)             |
| Database      | SQLite via better-sqlite3, Drizzle ORM + Drizzle Kit         |
| Validation    | Zod (every IPC payload)                                      |
| Metadata      | music-metadata (MP3 tags, duration)                          |
| Playback      | HTML `<audio>` + `sundaze://` custom protocol with Range     |
| Packaging     | electron-builder `.deb` (x64)                                |
| Fonts         | Inter Tight (display) + Inter (UI), bundled via Fontsource   |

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

`pnpm install` runs the project's post-install step, which:

1. Downloads Electron and unpacks it (`scripts/ensure-electron.mjs`).
2. Runs `electron-builder install-app-deps`.
3. Force-rebuilds `better-sqlite3` from source against Electron's ABI
   (`npm_config_force_build=1 electron-rebuild -f -w better-sqlite3
--build-from-source`).

> `scripts/ensure-electron.mjs` exists because Electron 45's bundled native
> zip extractor can crash with `SIGILL` on some Linux CPUs. On Linux the script
> downloads the checksum-verified archive through `@electron/get` and extracts
> it with the system `unzip`; elsewhere it falls back to Electron's installer.

### Scripts

| Script                | What it does                                                        |
| --------------------- | ------------------------------------------------------------------- |
| `pnpm dev`            | Run Sundaze in development with Vite HMR                            |
| `pnpm build`          | Type-check and build main, preload and renderer into `out/`         |
| `pnpm start`          | Preview the production build locally                                |
| `pnpm typecheck`      | Type-check the Node and web TypeScript projects                     |
| `pnpm lint`           | Run ESLint across the repository                                    |
| `pnpm format`         | Format with Prettier                                                |
| `pnpm format:check`   | Check formatting without writing                                    |
| `pnpm db:generate`    | Generate a new Drizzle SQL migration from `schema.ts`               |
| `pnpm rebuild:native` | Force-rebuild `better-sqlite3` from source for Electron             |
| `pnpm build:linux`    | Build and package the `.deb` into `release/<version>/`              |
| `pnpm build:dir`      | Build an unpacked Linux app into `release/<version>/linux-unpacked` |

## Using Sundaze

1. Launch the app with `pnpm dev` (or install the `.deb`, see below).
2. **Upload music** in any of three ways:
   - **Add files** — pick one or more MP3s in the native file picker.
   - **Add folder** — pick a folder; every `.mp3` / `.MP3` inside it and its
     subfolders is indexed.
   - **Drag and drop** — drag MP3 files or folders from your file manager onto
     the window and drop them on the “Drop to upload music” card.
3. Click a row (or the play icon that appears on hover) to play it. Use the
   bottom dock for play/pause, previous, next, seeking and volume.
4. Click the playlist icon on the right side of a library row to add that song
   to an existing playlist or create a new playlist with it.
5. Click **+** next to **Playlists** in the sidebar to create an empty playlist.
   Inside a playlist use **Add songs** to pick tracks, the pencil to rename, the
   bin to delete, and the **×** on a row to remove a song from the playlist.

### What “upload” means here

Sundaze is offline and follows a “store the path, don’t copy the file” model.
Uploading a song indexes its metadata and absolute path into the local SQLite
database; the MP3 itself stays wherever it lives on disk and is never copied
into the app, bundled into the `.deb`, or sent to a server. Once uploaded, the
song is part of your library every time you launch Sundaze — `pnpm dev` and the
installed `.deb` read the same per-user database at
`~/.config/Sundaze/sundaze.db` on Ubuntu. Keep the original files at their
paths so they remain playable; if a file moves, its row becomes **File missing**
and you can re-add it from its new location.

Songs removed from a playlist, or in a deleted playlist, stay in your library.
Library files are never modified, moved or copied. The library is sorted
alphabetically by title; playlist order is the order songs were added.

## Architecture

```text
┌──────────────────────────── Renderer (sandboxed) ────────────────────────────┐
│  React + Tailwind + shadcn/ui + Remix Icon                                   │
│  Zustand stores: ui, library, playlists, player, toasts                      │
│  HTML <audio> ──► sundaze://track/<songId> (Range requests for seeking)      │
│                                                                              │
│  window.sundaze  ──►  contextBridge API from preload (no Node primitives)    │
└───────────────────────────────────┬──────────────────────────────────────────┘
                                    │ ipcRenderer.invoke (validated with Zod)
┌───────────────────────────────────▼──────────────────────────────────────────┐
│                              Main process (Node)                             │
│  IPC handlers ──► library service (music-metadata + import)                  │
│               ──► playlist service ──► Drizzle ──► better-sqlite3            │
│  sundaze:// protocol handler ──► library lookup ──► Range-aware file stream  │
│  Native pickers (dialog.showOpenDialog) + dropped paths (webUtils → IPC)     │
│  SQLite file: app.getPath("userData")/sundaze.db                             │
│  Migrations: ./drizzle (dev) · resources/drizzle (packaged)                  │
└──────────────────────────────────────────────────────────────────────────────┘
```

- **No Node in the renderer.** All file-system and database access stays in the
  main process. The preload exposes a frozen object (`window.sundaze`) with
  purpose-built async functions only.
- **No file paths in the renderer.** Songs are referenced by database id.
  Playback uses `sundaze://track/<id>`; the protocol handler checks the library
  table and streams the file from its original path. For drag-and-drop the
  sandboxed preload uses Electron's `webUtils.getPathForFile` on DOM `File`
  objects and forwards only the resulting path list to a Zod-validated IPC
  handler, so pages never gain filesystem access.
- **Range streaming.** `sundaze://track/<id>` supports `GET`/`HEAD`, single byte
  ranges (`bytes=start-end`, `bytes=start-`, `bytes=-suffix`), returns `206
Partial Content` with `Content-Range`/`Accept-Ranges`, `416` for invalid
  ranges, `404` for anything not in the library, and `405` for other methods.
  This lets the `<audio>` element seek instantly inside long MP3s.
- **Offline by construction.** Fonts and icons are bundled. A session request
  guard cancels all non-local network traffic, and navigation, popups and
  webviews are denied. In development only, the local Vite dev server and HMR
  socket are allowed.
- **Queue model.** Starting a song takes a snapshot of the current list
  (library or playlist) as the queue. `Next`/`Previous` wrap around playable
  songs; automatic advance stops at the end. Missing files are skipped.

### Process layout

```text
src/
├─ main/                         # Electron main process
│  ├─ index.ts                   # app lifecycle, window, security wiring
│  ├─ security.ts                # trusted-frame check + network guard
│  ├─ protocol.ts                # sundaze:// scheme + Range-aware MP3 streaming
│  ├─ db/
│  │  ├─ schema.ts               # songs, playlists, playlist_songs
│  │  └─ index.ts                # SQLite connection + Drizzle migrations
│  ├─ ipc/
│  │  ├─ handle.ts               # trusted-sender check + Zod validation
│  │  └─ register.ts             # typed IPC handlers + native pickers
│  ├─ library/service.ts         # MP3 scan/import, tags, fallbacks, missing check
│  └─ playlists/service.ts       # playlist CRUD + ordered membership
├─ preload/index.ts              # contextBridge API (sandbox-safe, bundled CJS)
├─ renderer/
│  ├─ index.html
│  └─ src/
│     ├─ App.tsx                 # shell, view switching, overlays, focus refresh
│     ├─ components/ui/          # shadcn-style Button, Slider, Dialog, Input, DropdownMenu
│     ├─ components/layout/      # Sidebar, PlayerDock, Toaster, DropOverlay
│     ├─ components/library/     # LibraryView, SongTable
│     ├─ components/playlists/   # PlaylistView, PlaylistDialogs, AddSongsDialog
│     ├─ components/player/      # NowPlayingBars
│     ├─ components/brand/       # SunMark
│     ├─ hooks/                  # useKeyboardShortcuts, useFileDrop
│     ├─ stores/                 # Zustand: ui, library, playlists, player, toast
│     ├─ lib/                    # cn(), formatters, error helper
│     └─ index.css               # Tailwind v4 theme, fonts, motion
└─ shared/                       # channels, DTO types, Zod schemas (no Node APIs)

drizzle/                         # generated SQL migrations + Drizzle metadata
scripts/ensure-electron.mjs      # reliable Electron binary fetch/extract
build/icon.svg|png               # app icon (window + .deb)
electron-builder.yml             # packaging configuration
```

## Data & persistence

- **Database path:** `app.getPath("userData")/sundaze.db`, which resolves to
  `~/.config/Sundaze/sundaze.db` on Ubuntu. (If `XDG_CONFIG_HOME` is set, it
  moves under that directory.)
- **SQLite pragmas:** WAL journaling, `foreign_keys = ON`, busy timeout.
- **Migrations:** Drizzle Kit writes SQL to `drizzle/`. On every start the main
  process runs Drizzle's migrator against the user database. In development the
  folder comes from the project root; in packaged builds electron-builder copies
  `drizzle/` to `resources/drizzle` via `extraResources`, so migrations run in
  the installed `.deb` as well.
- **Tables:** `songs` (absolute path, filename, title, artist, album, duration,
  track number, added time), `playlists`, and `playlist_songs` (ordered join
  table with cascading deletes).
- **Re-imports:** selecting a file that is already indexed (same absolute path)
  counts as skipped; duplicates are never created.

Changing the schema:

```bash
# edit src/main/db/schema.ts, then
pnpm db:generate
```

## Security model

- `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`,
  `webSecurity: true`, `allowRunningInsecureContent: false`.
- Preload output is bundled as CommonJS and may only `require("electron")`;
  the sandboxed renderer has no `require`, `process`, or file-system access.
- Every IPC handler verifies that the sender frame is the app's own renderer
  (Vite dev server in development, bundled `file://` page in production) and
  validates its input with Zod before any application code runs.
- Production CSP: `default-src 'self'; script-src 'self'; connect-src 'self'
sundaze:; media-src 'self' sundaze: blob:; object-src 'none'; base-uri 'none';
form-action 'none'; frame-ancestors 'none'`.
- `setWindowOpenHandler` denies new windows, `will-navigate` blocks navigation
  away from the app, `will-attach-webview` is prevented, and the application
  menu is removed.
- The custom `sundaze://` scheme is registered as standard, secure, streaming,
  fetch-capable and CORS-enabled, and only serves database-backed library paths.

## Design

- Warm bone canvas (`#f6f5f2`), ink black type, hairline rules, softly lit
  white panels, a single sun-orange accent.
- Thin, tall typography: Inter Tight ExtraLight/Light for display and titles,
  Inter Light for supporting copy, generous spacing and measured line lengths.
- Motion is restrained: a slow floating sun mark, staggered fade-up on first
  paint, 300 ms silk easing for hover/press states, animated now-playing bars,
  soft slide-in dialogs/menus and toasts, and full `prefers-reduced-motion`
  support.
- Hidden title bar with native window controls overlaid on a 52 px draggable
  strip. The layout is tuned to fit a 1366×768 display without scrolling the
  empty state, and stays usable down to 1040×700.

## Linux notes

### Sandbox

Sundaze always runs with Chromium's sandbox enabled (`sandbox: true`,
`contextIsolation: true`, `nodeIntegration: false`). In this repository's
environment both `pnpm dev` and the packaged app launch with
`--enable-sandbox`. Do not add `--no-sandbox` or set `NO_SANDBOX=1` as a
workaround, and never disable the sandbox permanently in code.

If Electron fails to start on Ubuntu 24.04+ with an error about user
namespaces or the `chrome-sandbox` helper, AppArmor is likely blocking
unprivileged user namespaces for the Electron binary. The targeted fix is an
AppArmor profile for that binary:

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

Adjust the path if the repository lives elsewhere. Installing and running the
packaged `.deb` avoids the dev binary altogether.

### Native module

`better-sqlite3` is rebuilt from source for Electron by the post-install step
and by `pnpm rebuild:native` (which forces the compile with
`npm_config_force_build=1`). The compiled binding is
`node_modules/better-sqlite3/build/Release/better_sqlite3.node`. Packaging keeps
`better-sqlite3` unpacked from the asar archive (`asarUnpack`).

### Packaging

`electron-builder.yml` targets a Debian package (`deb`, x64):

- app id `app.sundaze.player`, product name **Sundaze**
- executable `sundaze`, desktop category `AudioVideo;Audio;Player;`
- bundled icon `build/icon.png`
- Drizzle migrations copied to `resources/drizzle`
- `better-sqlite3` unpacked from `app.asar`

```bash
pnpm build:linux
# → release/1.0.0/sundaze_1.0.0_amd64.deb
```

Install and launch:

```bash
sudo apt install ./release/1.0.0/sundaze_1.0.0_amd64.deb
sundaze
```

Uninstall with `sudo apt remove sundaze`. Your database in
`~/.config/Sundaze/` is kept on uninstall and is only removed if you delete it
yourself.

## Manual test checklist

1. `pnpm dev` — the Library opens with the Sundaze shell and version `v1.0.0`.
2. **Add folder** — choose a folder containing `.mp3` and `.MP3` files in
   subfolders. A toast reports how many songs were added and the table lists
   them with title, artist, album and duration.
3. **Drag and drop** — drag MP3 files from your file manager onto the window.
   The upload card appears while dragging; dropping adds the songs without
   copying them. Re-dropping the same files reports that they are already in
   your library; non-MP3 files are ignored.
4. Click a row — playback starts, the dock shows the song, play turns into
   pause, the active row shows moving bars, and the title updates.
5. **Add files** — select an untagged MP3; its title falls back to the filename
   and artist/album show `Unknown artist` / `Unknown album`.
6. Use the dock and shortcuts: `Space`, `←`/`→` (±5 s), `Ctrl`+`←`/`→`,
   `↑`/`↓` volume. Open a dialog and type in a text field — shortcuts must not
   fire while typing.
7. **Playlists** — create with the sidebar `+`, rename, delete, add songs via
   **Add songs**, via the library row menu, and remove with the row `×`.
8. Reload or restart the app — uploaded library, playlists and volume persist;
   playback starts idle after a restart.
9. Rename an indexed MP3 on disk, focus the window (click back into it): its
   row shows **File missing**, is disabled, and no longer counts toward total
   duration. Rename it back and focus again to restore it.
10. `pnpm typecheck && pnpm lint && pnpm build` should pass.
11. Install the `.deb`, launch it, confirm the DB is created/migrated in
    `~/.config/Sundaze/sundaze.db`, and confirm the songs uploaded earlier are
    already listed and playable (and add/upload more via picker or drop).

## Scope & known limits

- MP3 only (v1). Non-MP3 files dropped directly are ignored with a toast;
  `.mp3`-named files that cannot be decoded fail gracefully and are counted as
  unreadable during import.
- No embedded cover art, lyrics, search-in-library, shuffle, repeat or
  playlists reordering in v1.
- Removing an indexed song from the library is not a v1 feature; deleting or
  moving the source file marks it missing.
- Playback queue is a snapshot of the list at the moment you press play.
