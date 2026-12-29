import { z } from "zod"

/** Channels that take no arguments still validate that nothing was passed. */
export const noInputSchema = z.undefined()

const hexColorSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/)

export const windowThemeInputSchema = z.object({
  backgroundColor: hexColorSchema,
  symbolColor: hexColorSchema,
})

export const importPathsInputSchema = z.object({
  paths: z.array(z.string().min(1).max(4096)).min(1).max(5000),
})

export const removeSongsInputSchema = z.object({
  songIds: z.array(z.number().int().positive()).min(1).max(10000),
})

export const setFavoriteInputSchema = z.object({
  songId: z.number().int().positive(),
  favorite: z.boolean(),
})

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
