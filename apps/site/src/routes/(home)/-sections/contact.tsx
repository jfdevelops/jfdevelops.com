import { Mail } from 'lucide-react'
import type { ComponentPropsWithRef } from 'react'
import { ContactForm } from '@/components/contact-form'
import { FeatureCard, IslandShell } from '@/components/ui/island-shell'
import { Kicker } from '@/components/ui/kicker'
import { cn } from '@/lib/utils'

const email = 'hello@jfdevelops.com'

function Content({
  className,

  ...props
}: ComponentPropsWithRef<typeof IslandShell>) {
  return <IslandShell className={cn('rounded-2xl p-6 sm:p-8 mb-0', className)} {...props} />
}

export function Contact({ task, hours }: { task: string; hours: string }) {
  return (
    <section id="contact" className="scroll-mt-32">
      <div className="grid gap-4 lg:grid-cols-5">
        <Content className="lg:col-span-3">
          <Kicker>Contact</Kicker>
          <h2 className="mt-3 font-display text-4xl tracking-tight">
            Request a free workflow assessment
          </h2>
          <p className="mt-3 mb-6 text-sea-ink-soft">
            Tell me how the work gets done today. We’ll talk through where automation could save you
            time.
          </p>
          <ContactForm task={task} hours={hours} />
        </Content>

        <Content className="flex flex-col gap-4 bg-brand-tint shadow-none lg:col-span-2">
          <h3 className="font-display text-[32px] leading-[1.2] tracking-[-0.03em]">
            Talk to Joey directly.
          </h3>
          <p className="text-sm leading-relaxed text-sea-ink-soft">
            Email works too. A few lines about the task you’d like to spend less time on are enough
            to get started.
          </p>
          <div className="space-y-4">
            <FeatureCard
              as="a"
              href={`mailto:${email}`}
              className="flex min-h-11 items-start gap-3 rounded-xl p-4 no-underline"
            >
              <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-chip-line bg-chip-bg text-sea-ink">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-semibold text-sea-ink">Email me</span>
                <span className="block break-all text-xs text-sea-ink-soft">{email}</span>
              </span>
            </FeatureCard>
          </div>
        </Content>
      </div>
    </section>
  )
}
