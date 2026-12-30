import { useConvexAction } from '@convex-dev/react-query'
import { useForm } from '@tanstack/react-form'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { api } from '../../convex/_generated/api'
import { FormInput } from './form/form-input'
import { FormLabel } from './form/form-label'
import { FormTextarea } from './form/form-textarea'
import { PillButton } from './pill-button'
import { FeatureCard } from './ui/island-shell'

export function ContactForm({ task, hours }: { task: string; hours: string }) {
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const submitMessage = useMutation({
    mutationFn: useConvexAction(api.actions.contact.submit),
  })

  const form = useForm({
    defaultValues: {
      name: '',
      email: '',
      businessType: '',
      software: '',
      weeklyHours: '',
      message: '',
    },
    onSubmit: async ({ value }) => {
      setError(null)
      try {
        const { businessType, software, weeklyHours, ...message } = value
        await submitMessage.mutateAsync({
          ...message,
          workflow: {
            businessType,
            software,
            ...(weeklyHours === '' ? {} : { weeklyHours: Number(weeklyHours) }),
          },
        })
        setSubmitted(true)
      } catch {
        setError(
          'Something went wrong sending your message. Please try again or email me directly.',
        )
      }
    },
  })

  if (submitted) {
    return (
      <FeatureCard className="rounded-xl p-6 text-center">
        <h3 className="font-display mb-2 text-xl font-bold text-sea-ink">
          Thanks &mdash; message received
        </h3>
        <p className="mb-4 text-sm leading-relaxed text-sea-ink-soft">
          I&apos;ll get back to you shortly. You can also email me directly using the option nearby.
        </p>
        <PillButton
          variant="secondary"
          onClick={() => {
            form.reset()
            setSubmitted(false)
          }}
        >
          Send another message
        </PillButton>
      </FeatureCard>
    )
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault()
        event.stopPropagation()
        form.handleSubmit()
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <form.Field name="name">
          {(field) => (
            <div>
              <FormLabel htmlFor="contact-name">Name</FormLabel>
              <FormInput
                id="contact-name"
                type="text"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
                autoComplete="name"
                maxLength={100}
                required
              />
            </div>
          )}
        </form.Field>

        <form.Field name="email">
          {(field) => (
            <div>
              <FormLabel htmlFor="contact-email">Email</FormLabel>
              <FormInput
                id="contact-email"
                type="email"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
                autoComplete="email"
                maxLength={320}
                required
              />
            </div>
          )}
        </form.Field>
      </div>

      <form.Field name="businessType">
        {(field) => (
          <div>
            <FormLabel htmlFor="contact-business-type">What type of business do you run?</FormLabel>
            <FormInput
              id="contact-business-type"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
              maxLength={100}
              required
            />
          </div>
        )}
      </form.Field>

      <button
        type="button"
        className="min-h-11 rounded-lg bg-brand-tint px-4 py-2 text-left text-sm font-medium"
        onClick={() => {
          const current = form.getFieldValue('message').trim()

          if (!current.includes(task)) {
            form.setFieldValue('message', [current, task].filter(Boolean).join('\\n'))
          }

          if (!form.getFieldValue('weeklyHours') && Number(hours) >= 0) {
            form.setFieldValue('weeklyHours', hours)
          }
        }}
      >
        Use my example · {task}
        {hours && Number(hours) >= 0 ? ` · ${hours} hours/week` : ''}
      </button>
      <form.Field name="message">
        {(field) => (
          <div>
            <FormLabel htmlFor="contact-message">What tasks take up most of your time?</FormLabel>
            <FormTextarea
              id="contact-message"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
              placeholder="Describe the steps you repeat or the part that takes longest"
              maxLength={5000}
              required
            />
          </div>
        )}
      </form.Field>

      <form.Field name="software">
        {(field) => (
          <div>
            <FormLabel htmlFor="contact-software">
              What software do you currently use? (optional)
            </FormLabel>
            <FormInput
              id="contact-software"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
              placeholder="Calendars, spreadsheets, booking apps, or anything else"
              maxLength={500}
            />
          </div>
        )}
      </form.Field>

      <form.Field name="weeklyHours">
        {(field) => (
          <div>
            <FormLabel htmlFor="contact-weekly-hours">
              About how many hours per week does this take? (optional)
            </FormLabel>
            <FormInput
              id="contact-weekly-hours"
              type="number"
              min={0}
              step="any"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
            />
          </div>
        )}
      </form.Field>

      {error ? (
        <p className="text-sm font-medium text-red-600" role="alert">
          {error}
        </p>
      ) : null}

      <form.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting]}>
        {([canSubmit, isSubmitting]) => (
          <PillButton type="submit" disabled={!canSubmit || isSubmitting}>
            {isSubmitting ? 'Sending...' : 'Request free assessment'}
          </PillButton>
        )}
      </form.Subscribe>
    </form>
  )
}
