import { createError } from '@jfdevelops/create-error'
import { z } from 'zod'

export const createRequestError = createError({
  definition: z.object({ code: z.string() }),
  data: {
    property: 'context',
    resolve: ({ input }) => input,
  },
  message: ({ data, implementation }) => implementation(data),
  properties: ({ definition }) => ({ code: definition.code }),
})

export class MissingUserError extends createRequestError({ code: 'missingUser' })
  .defineContext(z.object({ userId: z.string() }))
  .implement(({ userId }) => `User ${userId} was not found`) {}

const error = new MissingUserError({ userId: 'user_123' })

error.name // "MissingUserError"
error.message // "User user_123 was not found"
error.code // string
error.context.userId // string
error instanceof Error // true
error instanceof createRequestError.Error // true

export const userId = 'user_123'
export const cause = new Error('Request failed')
export const user: { id: string } | undefined = undefined

declare const ConcreteErrorClass: import('@jfdevelops/create-error').ConcreteErrorClass<
  unknown,
  Error
>
void ConcreteErrorClass
