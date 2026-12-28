import { z } from "zod"

/** Channels that take no arguments still validate that nothing was passed. */
export const noInputSchema = z.undefined()
