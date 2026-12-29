import { create } from "zustand"
import { trackStreamUrl } from "@shared/media"
import type { Song } from "@shared/types"

import { useLibraryStore } from "@/stores/useLibraryStore"
import { useToastStore } from "@/stores/useToastStore"

const VOLUME_STORAGE_KEY = "sundaze:volume"
const SHUFFLE_STORAGE_KEY = "sundaze:shuffle"
const DEFAULT_VOLUME = 0.8

function readStoredShuffle(): boolean {
  try {
    return window.localStorage.getItem(SHUFFLE_STORAGE_KEY) === "1"
  } catch {
    return false
  }
}

function shuffleArray<T>(items: T[]): T[] {
  const shuffled = [...items]
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[shuffled[index], shuffled[swapIndex]] = [
      shuffled[swapIndex],
      shuffled[index],
    ]
  }
  return shuffled
}

function clampVolume(value: number): number {
  const clamped = Math.min(1, Math.max(0, value))
  return Math.round(clamped * 100) / 100
}

function readStoredVolume(): number {
  try {
    const raw = window.localStorage.getItem(VOLUME_STORAGE_KEY)
    if (raw !== null) {
      const parsed = Number(raw)
      if (Number.isFinite(parsed)) {
        return clampVolume(parsed)
      }
    }
  } catch {
    // Storage can be unavailable in restricted contexts; fall back to default.
  }
  return DEFAULT_VOLUME
}

const audio = new Audio()
audio.preload = "auto"
const initialVolume = readStoredVolume()
audio.volume = initialVolume
const initialShuffle = readStoredShuffle()

function findPlayableIndex(
  queue: Song[],
  fromIndex: number,
  direction: 1 | -1,
  wrap: boolean
): number {
  const length = queue.length
  if (length === 0) {
    return -1
  }

  for (let step = 1; step <= length; step += 1) {
    let index = fromIndex + direction * step
    if (wrap) {
      index = ((index % length) + length) % length
    } else if (index < 0 || index >= length) {
      break
    }

    if (!queue[index].missing) {
      return index
    }
  }

  return -1
}

export interface PlayerState {
  /** Playback order (shuffled when `shuffle` is on). */
  queue: Song[]
  /** Original unshuffled queue, restored when shuffle is turned off. */
  baseQueue: Song[]
  shuffle: boolean
  currentIndex: number
  currentSong: Song | null
  isPlaying: boolean
  isLoading: boolean
  currentTime: number
  duration: number
  volume: number
  error: string | null
  playQueue: (songs: Song[], startIndex: number) => void
  /** Starts a queue entry without changing the queue order. */
  startAtIndex: (index: number, autoplay?: boolean) => void
  toggleShuffle: () => void
  togglePlay: () => void
  play: () => void
  pause: () => void
  next: () => void
  previous: () => void
  seekTo: (seconds: number) => void
  seekBy: (deltaSeconds: number) => void
  setVolume: (volume: number) => void
  adjustVolume: (delta: number) => void
  /** Drops songs removed from the library from the playback queue. */
  removeSongsFromQueue: (songIds: number[]) => void
}

export const usePlayerStore = create<PlayerState>((set, get) => {
  const startTrack = (index: number, autoplay: boolean) => {
    const song = get().queue[index]
    if (!song) {
      return
    }

    if (song.missing) {
      useToastStore
        .getState()
        .push(`"${song.title}" is missing from disk.`, "error")
      return
    }

    set({
      currentIndex: index,
      currentSong: song,
      currentTime: 0,
      duration: song.durationSeconds > 0 ? song.durationSeconds : 0,
      isPlaying: false,
      isLoading: autoplay,
      error: null,
    })

    document.title = `${song.title} — Sundaze`

    audio.src = trackStreamUrl(song.id)
    audio.load()

    if (!autoplay) {
      return
    }

    void audio.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === "AbortError") {
        return
      }
      reportPlaybackFailure(
        song,
        `Couldn't play "${song.title}". The file may be missing or unreadable.`
      )
    })
  }

  const playCurrent = () => {
    const { currentSong, duration } = get()
    if (!currentSong) {
      return
    }

    const atEnd =
      audio.ended || (duration > 0 && audio.currentTime >= duration - 0.05)

    if (atEnd) {
      try {
        audio.currentTime = 0
      } catch {
        // Ignore if the media has not finished initialising yet.
      }
      set({ currentTime: 0 })
    }

    set({ error: null, isLoading: true })
    void audio.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === "AbortError") {
        return
      }
      set({ isPlaying: false, isLoading: false })
      useToastStore.getState().push("Playback couldn't start.", "error")
    })
  }

  return {
    queue: [],
    baseQueue: [],
    shuffle: initialShuffle,
    currentIndex: -1,
    currentSong: null,
    isPlaying: false,
    isLoading: false,
    currentTime: 0,
    duration: 0,
    volume: initialVolume,
    error: null,
    playQueue: (songs, startIndex) => {
      const selected = songs[startIndex]
      if (!selected) {
        return
      }
      if (selected.missing) {
        useToastStore
          .getState()
          .push(`"${selected.title}" is missing from disk.`, "error")
        return
      }

      const base = songs.map((song) => ({ ...song }))
      if (get().shuffle) {
        const rest = base.filter((song) => song.id !== selected.id)
        const shuffled = [base[startIndex], ...shuffleArray(rest)]
        set({ baseQueue: base, queue: shuffled, currentIndex: 0 })
        startTrack(0, true)
        return
      }

      set({ baseQueue: base, queue: base })
      startTrack(startIndex, true)
    },
    startAtIndex: (index, autoplay = true) => {
      startTrack(index, autoplay)
    },
    toggleShuffle: () => {
      const state = get()
      const nextShuffle = !state.shuffle
      try {
        window.localStorage.setItem(
          SHUFFLE_STORAGE_KEY,
          nextShuffle ? "1" : "0"
        )
      } catch {
        // Shuffle persistence is best-effort.
      }

      if (!state.currentSong) {
        set({ shuffle: nextShuffle })
        return
      }

      const base = state.baseQueue.length > 0 ? state.baseQueue : state.queue
      if (nextShuffle) {
        const current =
          state.queue.find((song) => song.id === state.currentSong?.id) ??
          base.find((song) => song.id === state.currentSong?.id) ??
          state.currentSong
        const rest = base.filter((song) => song.id !== current.id)
        set({
          shuffle: true,
          baseQueue: base,
          queue: [current, ...shuffleArray(rest)],
          currentIndex: 0,
        })
        return
      }

      const restored = base.map((song) => ({ ...song }))
      const restoredIndex = restored.findIndex(
        (song) => song.id === state.currentSong?.id
      )
      set({
        shuffle: false,
        queue: restored,
        currentIndex: restoredIndex >= 0 ? restoredIndex : 0,
      })
    },
    togglePlay: () => {
      const { currentSong } = get()
      if (!currentSong) {
        return
      }
      if (audio.paused || audio.ended) {
        playCurrent()
      } else {
        get().pause()
      }
    },
    play: () => {
      if (get().currentSong && (audio.paused || audio.ended)) {
        playCurrent()
      }
    },
    pause: () => {
      audio.pause()
      set({ isPlaying: false, isLoading: false })
    },
    next: () => {
      const { queue, currentIndex, currentSong } = get()
      if (!currentSong) {
        return
      }
      const index = findPlayableIndex(queue, currentIndex, 1, true)
      if (index >= 0) {
        startTrack(index, true)
      }
    },
    previous: () => {
      const { queue, currentIndex, currentSong } = get()
      if (!currentSong) {
        return
      }
      const index = findPlayableIndex(queue, currentIndex, -1, true)
      if (index >= 0) {
        startTrack(index, true)
      }
    },
    seekTo: (seconds) => {
      const { currentSong, duration } = get()
      if (!currentSong) {
        return
      }

      const realDuration =
        Number.isFinite(audio.duration) && audio.duration > 0
          ? audio.duration
          : duration
      if (!Number.isFinite(realDuration) || realDuration <= 0) {
        return
      }

      const target = Math.min(realDuration, Math.max(0, seconds))
      try {
        audio.currentTime = target
        set({ currentTime: target })
      } catch {
        // Seeking before metadata is ready is ignored safely.
      }
    },
    seekBy: (deltaSeconds) => {
      const state = get()
      if (!state.currentSong || state.duration <= 0) {
        return
      }
      const base = Number.isFinite(audio.currentTime)
        ? audio.currentTime
        : state.currentTime
      state.seekTo(base + deltaSeconds)
    },
    setVolume: (volume) => {
      const clamped = clampVolume(volume)
      audio.volume = clamped
      set({ volume: clamped })
      try {
        window.localStorage.setItem(VOLUME_STORAGE_KEY, String(clamped))
      } catch {
        // Volume persistence is best-effort.
      }
    },
    adjustVolume: (delta) => {
      get().setVolume(get().volume + delta)
    },
    removeSongsFromQueue: (songIds) => {
      const removed = new Set(songIds)
      const state = get()
      if (state.queue.length === 0 || removed.size === 0) {
        return
      }

      const nextQueue = state.queue.filter((song) => !removed.has(song.id))
      const nextBaseQueue = state.baseQueue.filter(
        (song) => !removed.has(song.id)
      )
      const currentRemoved =
        state.currentSong !== null && removed.has(state.currentSong.id)

      if (currentRemoved) {
        audio.pause()
        set({
          queue: nextQueue,
          baseQueue: nextBaseQueue,
          currentSong: null,
          currentIndex: -1,
          isPlaying: false,
          isLoading: false,
          currentTime: 0,
          duration: 0,
          error: null,
        })
        document.title = "Sundaze"
        audio.removeAttribute("src")
        audio.load()
        return
      }

      if (state.currentSong) {
        const nextIndex = nextQueue.findIndex(
          (song) => song.id === state.currentSong?.id
        )
        set({
          queue: nextQueue,
          baseQueue: nextBaseQueue,
          currentIndex: nextIndex,
        })
      } else {
        set({
          queue: nextQueue,
          baseQueue: nextBaseQueue,
          currentIndex: -1,
        })
      }
    },
  }
})

function reportPlaybackFailure(song: Song, message: string): void {
  const state = usePlayerStore.getState()
  if (state.currentSong?.id !== song.id) {
    return
  }
  if (state.error === message) {
    return
  }

  const markMissing = (item: Song) =>
    item.id === song.id ? { ...item, missing: true } : item
  usePlayerStore.setState({
    isPlaying: false,
    isLoading: false,
    error: message,
    queue: state.queue.map(markMissing),
    baseQueue: state.baseQueue.map(markMissing),
  })
  useToastStore.getState().push(message, "error")

  // Re-check disk state so the library only marks truly missing files.
  void useLibraryStore.getState().load()
}

audio.addEventListener("play", () => {
  usePlayerStore.setState({ isPlaying: true })
})

audio.addEventListener("pause", () => {
  usePlayerStore.setState({ isPlaying: false, isLoading: false })
})

audio.addEventListener("playing", () => {
  usePlayerStore.setState({ isPlaying: true, isLoading: false, error: null })
})

audio.addEventListener("waiting", () => {
  usePlayerStore.setState({ isLoading: true })
})

audio.addEventListener("canplay", () => {
  usePlayerStore.setState({ isLoading: false })
})

const syncDuration = () => {
  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    usePlayerStore.setState({ duration: audio.duration })
  }
}

audio.addEventListener("loadedmetadata", syncDuration)
audio.addEventListener("durationchange", syncDuration)

audio.addEventListener("timeupdate", () => {
  const state = usePlayerStore.getState()
  if (!state.currentSong) {
    return
  }
  const nextTime = Number.isFinite(audio.currentTime) ? audio.currentTime : 0
  if (Math.abs(nextTime - state.currentTime) > 0.01) {
    usePlayerStore.setState({ currentTime: nextTime })
  }
})

audio.addEventListener("ended", () => {
  const state = usePlayerStore.getState()
  const nextIndex = findPlayableIndex(state.queue, state.currentIndex, 1, false)

  if (nextIndex >= 0) {
    state.startAtIndex(nextIndex, true)
    return
  }

  try {
    audio.currentTime = 0
  } catch {
    // Ignore if the media element cannot be reset.
  }
  usePlayerStore.setState({
    isPlaying: false,
    isLoading: false,
    currentTime: 0,
  })
})

audio.addEventListener("error", () => {
  const state = usePlayerStore.getState()
  const song = state.currentSong
  const mediaError = audio.error
  if (!song || !mediaError || mediaError.code === 1) {
    return
  }
  reportPlaybackFailure(
    song,
    `Couldn't play "${song.title}". The file may be missing or unreadable.`
  )
})
