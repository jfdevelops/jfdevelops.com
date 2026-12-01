import { z } from 'zod'

export const definition = z.object({ code: z.string(), scope: z.string() })
