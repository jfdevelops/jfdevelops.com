'use node'

import { v } from 'convex/values'
import { internal } from '../_generated/api'
import { action } from '../_generated/server'
import { type ContactSubmission, contactFields } from '../lib/contact-fields'
import { sendEmail } from '../lib/email/client'
import { contactEmail, createContactSubject } from '../lib/email/templates/contact'

function requireEnvironmentValue(name: 'CONTACT_FROM_EMAIL' | 'CONTACT_TO_EMAIL') {
  const value = process.env[name]?.trim()

  if (!value) {
    throw new Error(name + ' is required to send contact emails.')
  }

  return value
}

function validateSubmission(args: ContactSubmission): ContactSubmission {
  const name = args.name.trim()
  const email = args.email.trim()
  const message = args.message.trim()
  const projectType = args.projectType?.trim()
  const workflow = args.workflow && {
    ...args.workflow,
    businessType: args.workflow.businessType.trim(),
    software: args.workflow.software.trim(),
  }

  if (!name || !email || !message || !(workflow ? workflow.businessType : projectType)) {
    throw new Error('Name, email, business details, and a description are required.')
  }

  if (
    name.length > 100 ||
    email.length > 320 ||
    (projectType?.length ?? 0) > 100 ||
    message.length > 5_000 ||
    (workflow && (workflow.businessType.length > 100 || workflow.software.length > 500))
  ) {
    throw new Error('One or more contact fields are too long.')
  }

  if (
    workflow?.weeklyHours !== undefined &&
    (!Number.isFinite(workflow.weeklyHours) || workflow.weeklyHours < 0)
  ) {
    throw new Error('Please provide a valid estimate of weekly hours.')
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Please provide a valid email address.')
  }

  return {
    name,
    email,
    message,
    ...(workflow ? { workflow } : { projectType }),
  }
}

export const submit = action({
  args: contactFields,
  returns: v.null(),
  handler: async (ctx, args): Promise<null> => {
    const submission = validateSubmission(args)
    const from = requireEnvironmentValue('CONTACT_FROM_EMAIL')
    const to = requireEnvironmentValue('CONTACT_TO_EMAIL')
    const { text, html } = await contactEmail(submission)

    await sendEmail({
      to,
      from,
      replyTo: { email: submission.email, name: submission.name },
      subject: createContactSubject({
        name: submission.name,
        topic: submission.projectType ?? 'Workflow Assessment',
      }),
      text,
      html,
    })

    await ctx.runMutation(internal.contact.store, submission)

    return null
  },
})
