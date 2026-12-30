import type { Infer } from 'convex/values'
import { v } from 'convex/values'

export const contactFields = {
  name: v.string(),
  email: v.string(),
  projectType: v.optional(v.string()),
  message: v.string(),
  workflow: v.optional(
    v.object({
      businessType: v.string(),
      software: v.string(),
      weeklyHours: v.optional(v.number()),
    }),
  ),
}

export const contactSubmission = v.object(contactFields)
export type ContactSubmission = Infer<typeof contactSubmission>
