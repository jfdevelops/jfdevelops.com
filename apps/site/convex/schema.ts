import { defineSchema, defineTable } from 'convex/server'
import { contactFields } from './lib/contact-fields'

export default defineSchema({
  contactMessages: defineTable(contactFields),
})
