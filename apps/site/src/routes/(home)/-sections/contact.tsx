import { Mail } from 'lucide-react'
import { ContactForm } from '@/components/contact-form'

export function Contact({ task, hours }: { task: string; hours: string }) {
  return (
    <section id="contact" className="company-contact scroll-mt-28">
      <div>
        <p className="flow-eyebrow">Free workflow assessment</p>
        <h2 className="company-title mt-4">
          Where does your team <em>lose time?</em>
        </h2>
        <p className="mt-5 max-w-md leading-relaxed text-sea-ink-soft">
          Walk us through a task you repeat. We’ll review the steps, identify where automation could
          help, and discuss what it would take to get started.
        </p>
        <a
          href="mailto:hello@jfdevelops.com"
          className="mt-5 inline-flex min-h-11 items-center gap-2 font-semibold"
        >
          <Mail size={18} aria-hidden="true" /> hello@jfdevelops.com
        </a>
      </div>
      <ContactForm task={task} hours={hours} />
    </section>
  )
}
