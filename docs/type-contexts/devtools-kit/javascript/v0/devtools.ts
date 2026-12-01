// src/devtools.ts

import { createDevtools } from '@jfdevelops/devtools-kit'
import { z } from 'zod'

export const devtools = createDevtools({
  key: '__WIZARD_DEVTOOLS__',
  entities: {
    step: z.object({
      id: z.string(),
      title: z.string(),
      visits: z.number(),
    }),
  },
  events: z.discriminatedUnion('type', [
    z.object({ type: z.literal('step:enter'), at: z.number(), id: z.string() }),
    z.object({
      type: z.literal('validation:fail'),
      at: z.number(),
      id: z.string(),
      message: z.string(),
    }),
  ]),
})
