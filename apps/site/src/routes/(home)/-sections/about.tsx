import { MapPin } from 'lucide-react'
import { Kicker } from '@/components/ui/kicker'

export function About() {
  return (
    <section
      id="about"
      className="grid scroll-mt-32 gap-5 border-y border-line py-9 md:grid-cols-2 md:gap-12"
    >
      <div>
        <Kicker>Meet your developer</Kicker>
        <h2 className="mt-3 font-display text-4xl tracking-tight">Hi, I’m Joey Finkel.</h2>
        <p className="mt-4 flex items-center gap-2 text-sm text-sea-ink-soft">
          <MapPin size={16} aria-hidden="true" /> Long Island, New York
        </p>
      </div>
      <div className="space-y-4 leading-relaxed text-sea-ink-soft">
        <p>
          I’m an independent software consultant with nearly four years of professional engineering
          experience across healthcare and small-business software.
        </p>
        <p>
          I start by learning how your team works today. Then we figure out which steps can be
          automated, which tools can be connected, and where custom software would earn its keep.
          You’ll work directly with me from the first conversation through launch.
        </p>
      </div>
    </section>
  )
}
