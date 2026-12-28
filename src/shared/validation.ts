import { z } from "zod"

/** Channels that take no arguments still validate that nothing was passed. */
export const noInputSchema = z.undefined()

export const playlistNameSchema = z.string().trim().min(1).max(60)

export const idInputSchema = z.object({
  id: z.number().int().positive(),
})

export const createPlaylistInputSchema = z.object({
  name: playlistNameSchema,
})

export const renamePlaylistInputSchema = z.object({
  id: z.number().int().positive(),
  name: playlistNameSchema,
})

export const playlistSongInputSchema = z.object({
  playlistId: z.number().int().positive(),
  songId: z.number().int().positive(),
})
