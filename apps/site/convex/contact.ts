import { internalMutation } from './_generated/server'
import { contactFields } from './lib/contact-fields'

export const store = internalMutation({
  args: contactFields,
  handler: async (ctx, args) => {
    const id = await ctx.db.insert('contactMessages', args)

    return { id }
  },
})
