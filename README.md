# Sundaze

A quiet, offline music player for Ubuntu. Sundaze indexes the MP3s you already
have, remembers your library and playlists on your machine, and never touches
the network.

> Version 1.1.0 — MP3 only, local files only.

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
- **Albums** — the library is grouped into albums automatically from MP3 tags.
  Browse album cards, open an album to see its tracks in track-number order,
  play the whole album from the top, or play any individual track. Missing
  tracks are skipped and albums update automatically as music is added.
- **Settings & 43 themes** — a Settings tab contains a gallery of all 43
  three-color palettes below. Auto-switch moves to the next theme every 10
  minutes with a live countdown; toggle it off to freeze rotation and pick any
  single theme for the whole app.
- **Playback** — play, pause, previous, next, seek, volume, and automatic
  advance to the next song. Files stream through a Range-capable custom
  `sundaze://` protocol; playback state is managed with Zustand.
- **Playlists** — create, rename and delete playlists; add songs from a
  playlist's "Add songs" picker or from the playlist menu on any library row;
  remove songs from a playlist. Deleting a playlist never deletes files.
- **Persistence** — library and playlists live in SQLite inside Electron's
  `userData` folder; theme choice, auto-switch state, timer target and volume
  are remembered locally, so everything survives restarts.
- **Missing files** — files are referenced in place and never copied. If a file
  moves or disappears, its row is marked **File missing**, cannot be played,
  and the protocol refuses to serve anything that is not in the library.
- **Offline by design** — fonts and icons are bundled; remote HTTP(S)/WebSocket
  requests are cancelled; navigation, popups and webviews are blocked.
- **Premium, calm UI** — thin Inter Tight display type, generous whitespace,
  softly lit glass panels and restrained motion. Every color in the interface —
  background, glass, text, buttons, sliders, now-playing bars, album art, the
  sun mark and the native title bar — is derived from the active theme.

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

| Layer         | Choice                                                           |
| ------------- | ---------------------------------------------------------------- |
| Desktop shell | Electron 45 + electron-vite 6 + electron-builder 26              |
| Renderer      | React 19, TypeScript, Tailwind CSS v4, shadcn/ui, Remix Icon     |
| State         | Zustand (UI, library, playlists, player, settings, toasts)       |
| Theming       | 43 three-color palettes → contrast-checked CSS custom properties |
| Database      | SQLite via better-sqlite3, Drizzle ORM + Drizzle Kit             |
| Validation    | Zod (every IPC payload)                                          |
| Metadata      | music-metadata (MP3 tags, duration)                              |
| Playback      | HTML `<audio>` + `sundaze://` custom protocol with Range         |
| Packaging     | electron-builder `.deb` (x64)                                    |
| Fonts         | Inter Tight (display) + Inter (UI), bundled via Fontsource       |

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
6. Open **Albums** in the sidebar to see every album in your library. Press the
   round play button on a card to play the whole album from track one, or click
   the card to open its track list; inside the album, **Play album** starts
   from the top and clicking any track plays the album in order from there.
7. Open **Settings** (bottom of the sidebar):
   - **Auto-switch** is on by default. Sundaze starts on theme 01 (Black · Cyan
     · Magenta) and moves to the next palette every 10 minutes. The panel shows
     the current theme, the next theme, a live `MM:SS` countdown and a progress
     bar; the theme picker is locked while auto-switch is on.
   - Toggle **Auto-switch** off to pause the timer and unlock the 43 theme
     cards. Click any card to apply it instantly across the whole app — the
     sidebar, library, albums, player dock, dialogs, menus, toasts, artwork,
     glass surfaces and native title bar all update together. The selected card
     gets the contrast-accent border and a check mark.
   - Toggle **Auto-switch** back on to resume from the currently selected theme
     with a fresh 10-minute countdown.
   - The timer and selection survive restarts. If the app was closed across
     one or more ten-minute intervals while auto-switch was on, it catches up
     on launch. If the system clock moved backwards or the stored target is
     stale, it starts a fresh 10-minute interval from the current theme.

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
  (library, album or playlist) as the queue. `Next`/`Previous` wrap around
  playable songs; automatic advance stops at the end. Missing files are
  skipped. Picking a song inside an album queues the whole album in track order.
- **Albums.** Albums are derived in the renderer from the library snapshot
  (`lib/albums.ts`), grouped by `(album title, artist)` and ordered internally
  by MP3 track number then title. No extra database table is needed, so albums
  stay in sync with imports and missing-file detection automatically.
- **Themes.** Every theme is exactly three colors: base, secondary and contrast
  accent. `lib/themes.ts` derives the full UI token set from those three
  values: readable ink tinted toward the secondary color, muted/faint text,
  glass cards, opaque popovers, borders, focus rings, and a legible ink for
  filled accent controls. `accentStrong` darkens very light contrast colors
  (yellow, lemon, silver) just for thin strokes like sliders and equalizer bars,
  while buttons use the exact accent. Contrast floors are enforced
  programmatically for all 43 themes: body text ≥ 7:1 against background,
  card and popover; muted text and accent-button text ≥ 4.5:1; accent strokes
  ≥ 3:1.
- **Theme rotation.** The `useSettingsStore` Zustand store persists
  `{ themeId, autoCycle, nextSwitchAt }` in `localStorage` under
  `sundaze:settings:v1`. `useThemeScheduler` ticks once per second and advances
  to the next theme in catalog order (wrapping 43 → 1) when `nextSwitchAt` is
  reached, then schedules the following 10-minute interval. `initializeSettings`
  applies the saved palette before the first React paint and catches up on
  intervals missed while the app was closed. Theme tokens are written as CSS
  custom properties on `<html>`; the native title bar color/symbols are synced
  through the Zod-validated `sundaze:app:set-window-theme` IPC call. While
  auto-switch is on, manual theme selection is locked; turning it off freezes
  the current theme and unlocks the picker.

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
│     ├─ components/ui/          # shadcn-style Button, Slider, Switch, Dialog, Input, DropdownMenu
│     ├─ components/layout/      # Sidebar, PlayerDock, Toaster, DropOverlay
│     ├─ components/library/     # LibraryView, SongTable
│     ├─ components/albums/      # AlbumsView, AlbumView, AlbumArtwork
│     ├─ components/playlists/   # PlaylistView, PlaylistDialogs, AddSongsDialog
│     ├─ components/settings/    # SettingsView (theme rotation + 43-theme picker)
│     ├─ components/player/      # NowPlayingBars
│     ├─ components/brand/       # SunMark
│     ├─ hooks/                  # useKeyboardShortcuts, useFileDrop, useThemeScheduler
│     ├─ stores/                 # Zustand: ui, library, playlists, player, settings, toast
│     ├─ lib/                    # cn(), formatters, themes.ts, albums.ts
│     └─ index.css               # Tailwind v4 tokens, glass/art utilities, fonts, motion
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
- **Settings:** stored per user in the renderer's local storage
  (`sundaze:settings:v1`) as `themeId`, `autoCycle` and `nextSwitchAt`. The
  default on first launch is theme 01 (Black · Cyan · Magenta) with auto-switch
  enabled and a ten-minute countdown. Volume is stored separately under
  `sundaze:volume`.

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
- Theme sync over IPC is tightly validated: `sundaze:app:set-window-theme`
  accepts only `#RRGGBB` hex strings and updates the title bar overlay of the
  window that sent the message (never an arbitrary window).

## Design

- **Three-color theme system.** Every palette uses its base color as the app
  canvas, tints typography and ambient light from the secondary color, and uses
  the third color as the contrast accent for primary buttons, the play button,
  now-playing bars, sliders, progress, selection rings, artwork glows and the
  brand sun mark. The same tokens recolor the entire app, including dialogs,
  dropdown menus, toasts and the native title bar.
- **43 themes.** From dark neon palettes (Black · Cyan · Magenta) to earthy
  lights (Dune Ochre · Deep Umber · Turquoise) and soft pastels (Shell Pink ·
  Oxblood · Lacquer Red), with automatic contrast checks so text remains
  readable in every palette.
- Thin, tall typography: Inter Tight ExtraLight/Light for display and titles,
  Inter Light for supporting copy, generous spacing and measured line lengths.
- Motion is restrained: a slow floating sun mark, staggered fade-up on first
  paint, 300 ms silk easing for hover/press states, animated now-playing bars,
  soft dialogs/menus and toasts, and full `prefers-reduced-motion` support.
- Hidden title bar with native window controls overlaid on a 52 px draggable
  strip whose background and symbols track the active theme. The layout is
  tuned to fit a 1366×768 display without scrolling the empty state, and stays
  usable down to 1040×700.

### Theme catalog (43 palettes, in rotation order)

Each theme is `base · secondary · contrast accent`. **Bold** marks the third,
contrast color. The last column lists the three hex values in order.

| #   | Theme                                              | Hex values                    |
| --- | -------------------------------------------------- | ----------------------------- |
| 01  | Black · Cyan · **Magenta**                         | `#0A0B0E` `#22D3EE` `#FF2E93` |
| 02  | Dune Ochre · Deep Umber · **Turquoise**            | `#D9A45B` `#3B2A20` `#16B8A6` |
| 03  | Indigo Black · Bone · **Amber**                    | `#12111F` `#EFE6D5` `#FFB02E` |
| 04  | Dark Blue · Midnight Navy · **Sunset Orange**      | `#0F2A4A` `#081A30` `#FF7A2F` |
| 05  | Oxblood Red · Apricot Glow · **Electric Cyan**     | `#4B1218` `#FFB98A` `#19E3E3` |
| 06  | Chalk White · Ink Black · **Acid Green**           | `#F3F1EA` `#141413` `#B8FF2C` |
| 07  | Sage · Off White · **Tomato Red**                  | `#9CAF88` `#F4F1E8` `#FF4B33` |
| 08  | Gray · Silver · **Yellow**                         | `#B0B4B6` `#E8EAEC` `#FFE13B` |
| 09  | Ice Blue · Midnight Ink · **Vermillion**           | `#D7EEF7` `#0C1626` `#E8422E` |
| 10  | Forest Green · Ivory · **Coral**                   | `#123B2C` `#F3ECD9` `#FF6B5E` |
| 11  | Mandarin Orange · Forest Green · **Crest Yellow**  | `#F28C28` `#173F2B` `#F7D046` |
| 12  | Onyx Black · Electric Indigo · **Tropical Mint**   | `#111114` `#4F46E5` `#3EE6B0` |
| 13  | Teal Blue · Navy Blue · **Crimson Pink**           | `#0B4F60` `#0B1F3F` `#F43F72` |
| 14  | Pool Blue · Dark Cocoa · **Solar Yellow**          | `#58C4E8` `#3B2A20` `#FFD43B` |
| 15  | Soft Blue · Midnight Navy · **Coral Blue**         | `#D6E6F5` `#111C34` `#2F9FE0` |
| 16  | Salt Grey · Deep Olive · **Hibiscus Pink**         | `#DDDFDA` `#3A4226` `#E8467C` |
| 17  | Mandarin Orange · Blush Pink · **Daffodil Yellow** | `#F6A65D` `#F5D3D3` `#FFE24A` |
| 18  | Galaxy Black · Seal Grey · **Sunrise Orange**      | `#0B0C10` `#8A8E94` `#FF8A3D` |
| 19  | Sky Blue · Cloud White · **Scarlet Red**           | `#B9E4FF` `#F8FAFC` `#FF2E2E` |
| 20  | Midnight Ink · Azure Blue · **Vermillion Orange**  | `#0A1020` `#1E8FFF` `#FF5A2A` |
| 21  | Oat Cream · Coffee Blue · **Tangerine**            | `#F2E8D5` `#34495C` `#FF7A1A` |
| 22  | Butter Cream · Coral Orange · **Galactic Purple**  | `#FFF2C2` `#FF7F50` `#6B3FA0` |
| 23  | Cyan Navy · Ghost White · **Neon Pear**            | `#0B2A3A` `#F4F6FA` `#D2FF3F` |
| 24  | Ghost White · Cool Gray · **Freezing Blue**        | `#F6F7FB` `#8C97A8` `#00A6ED` |
| 25  | Galactic Blue · True Blue · **Magenta Pink**       | `#1B2466` `#0057FF` `#FF2E9A` |
| 26  | Black Olive · Alabaster · **Butterlight**          | `#2A2C1D` `#ECEAE0` `#FFE98A` |
| 27  | Shell Pink · Oxblood · **Lacquer Red**             | `#F4D3CC` `#57121D` `#E11D2E` |
| 28  | Espresso · Linen · **Celadon**                     | `#2B1D16` `#EFE6D8` `#A8D5BA` |
| 29  | Midnight Blue · Ice Blue · **Tangerine**           | `#101E3F` `#D6EEFF` `#FF8C1A` |
| 30  | Oxblood · Ballet Pink · **Liquid Silver**          | `#4A0D17` `#F4C7D0` `#D9DDE2` |
| 31  | Glacier Blue · Navy · **Lemon**                    | `#C7E6F5` `#14213D` `#F4FF4F` |
| 32  | Deep Teal · Cream · **Orange**                     | `#0C3B3C` `#F4E8D0` `#FF8A1F` |
| 33  | Black Plum · Pearl · **Glacier Mint**              | `#231123` `#F2EFE9` `#9BE8D8` |
| 34  | Oat · Pine · **Persimmon**                         | `#EADFCB` `#1E4637` `#F26B38` |
| 35  | Bottle Green · Bone · **Vermillion**               | `#0B3D2E` `#EFE7D8` `#FF4A2E` |
| 36  | Indigo · Celadon · **Gold**                        | `#2B2A6B` `#A8D5BA` `#FFC72C` |
| 37  | Damson · Vellum · **Chartreuse**                   | `#3B1F33` `#F0E6CF` `#C6F432` |
| 38  | Butter · Roast · **Morello**                       | `#F5E3A1` `#3B241B` `#C2183A` |
| 39  | Black Ice · Frost · **Flare**                      | `#0D141A` `#DDEAF2` `#FF5A36` |
| 40  | Carbon · Fog · **Laser Lime**                      | `#18191B` `#A7ADB2` `#B6FF2E` |
| 41  | Egyptian Blue · Stone Blue · **Scarlet Red**       | `#1034A6` `#5E7C9A` `#FF3B30` |
| 42  | Flamingo Pink · Plum Pink · **Electric Blue**      | `#F58EA4` `#B76E9B` `#0066FF` |
| 43  | Charcoal · Sand · **Electric Blue**                | `#24262A` `#D6C7A8` `#2E7BFF` |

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
# → release/1.1.0/sundaze_1.1.0_amd64.deb
```

Install and launch:

```bash
sudo apt install ./release/1.1.0/sundaze_1.1.0_amd64.deb
sundaze
```

Uninstall with `sudo apt remove sundaze`. Your database in
`~/.config/Sundaze/` is kept on uninstall and is only removed if you delete it
yourself.

## Manual test checklist

1. `pnpm dev` — the Library opens with the Sundaze shell and version `v1.1.0`.
2. **Add folder** — choose a folder containing `.mp3` and `.MP3` files in
   subfolders. A toast reports how many songs were added and the table lists
   them with title, artist, album and duration.
3. **Drag and drop** — drag MP3 files from your file manager onto the window.
   The upload card appears while dragging; dropping adds the songs without
   copying them. Re-dropping the same files reports that they are already in
   your library; non-MP3 files are ignored.
4. Click a row — playback starts, the dock shows the song, play turns into
   pause, the active row shows moving accent-colored bars, and the title
   updates.
5. **Add files** — select an untagged MP3; its title falls back to the filename
   and artist/album show `Unknown artist` / `Unknown album`.
6. **Albums** — open **Albums** in the sidebar. Each album shows generated
   cover art, artist, song count and duration. Press a card’s round play button
   to play the album from its lowest track number; click the card to open the
   album view, verify tracks are ordered by track number, and press **Play
   album** or click any track. The player dock and queue should stay within
   that album.
7. **Settings & themes** — open **Settings**:
   - Auto-switch starts on, theme 01 is active, and the countdown ticks down
     from `10:00`. While rotation is on, the theme cards are dimmed and
     clicking one only shows a “Turn off auto-switch” toast.
   - Toggle auto-switch off: the switch changes state, the countdown area shows
     **Manual**, and all 43 cards become selectable.
   - Pick several cards — e.g. 01 (dark neon), 02 (dune ochre), 06 (chalk
     white), 31 (glacier/lemon), 43 (charcoal/sand). Every surface should
     recolor immediately: sidebar, library rows, album covers, player dock,
     play button, sliders, dialogs, dropdown menus, toasts, glass cards, the
     sun mark and the native window title bar.
   - Reload or restart: the chosen theme and auto-off state persist.
   - Toggle auto-switch on: the countdown resets to `10:00` and after ten
     minutes (or a system clock jump) the next theme in catalog order applies
     app-wide, wrapping 43 → 01.
8. Use the dock and shortcuts: `Space`, `←`/`→` (±5 s), `Ctrl`+`←`/`→`,
   `↑`/`↓` volume. Open a dialog and type in a text field — shortcuts must not
   fire while typing.
9. **Playlists** — create with the sidebar `+`, rename, delete, add songs via
   **Add songs**, via the library row menu, and remove with the row `×`.
10. Reload or restart the app — uploaded library, playlists, volume and theme
    settings persist; playback starts idle after a restart.
11. Rename an indexed MP3 on disk, focus the window (click back into it): its
    row shows **File missing**, is disabled, and no longer counts toward total
    duration. Rename it back and focus again to restore it. Albums update
    automatically.
12. `pnpm typecheck && pnpm lint && pnpm build` should pass.
13. Install the `.deb`, launch it, confirm the DB is created/migrated in
    `~/.config/Sundaze/sundaze.db`, and confirm the songs uploaded earlier are
    already listed and playable (and add/upload more via picker or drop).
    Settings persist inside `~/.config/Sundaze/Local Storage`.

## Scope & known limits

- MP3 only (v1). Non-MP3 files dropped directly are ignored with a toast;
  `.mp3`-named files that cannot be decoded fail gracefully and are counted as
  unreadable during import.
- Album covers are generated from the active theme palette; embedded cover art
  is not extracted in v1.
- No lyrics, search-in-library, shuffle, repeat or playlist reordering in v1.
- Removing an indexed song from the library is not a v1 feature; deleting or
  moving the source file marks it missing.
- Playback queue is a snapshot of the list at the moment you press play.
- Theme rotation runs while the app is open. Missed ten-minute intervals are
  applied on the next launch if auto-switch was left on; while the app stays
  closed no wall-clock themes are shown.
