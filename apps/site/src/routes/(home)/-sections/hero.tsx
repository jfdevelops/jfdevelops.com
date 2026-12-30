import { ArrowDown, MapPin } from 'lucide-react'
import { Kicker } from '@/components/ui/kicker'
import { WorkflowFinder } from '../-components/workflow-finder'

export function Hero() {
  return (
    <section className="grid items-center gap-10 lg:min-h-[min(72svh,52rem)] lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
      <div>
        <Kicker>Business automation &amp; software</Kicker>
        <h1 className="mt-5 max-w-[14ch] font-display text-[clamp(2.65rem,6vw,4.5rem)] leading-[1.03] font-medium tracking-[-0.055em]">
          Put your busywork <em>on autopilot.</em>
        </h1>
        <p className="mt-6 max-w-lg text-lg leading-relaxed text-sea-ink-soft">
          I help small businesses automate repetitive tasks, cut down on data entry, and build
          software around the way they actually work.
        </p>
        <a
          href="#workflows"
          className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-full bg-lagoon-deep px-5 py-3 text-sm font-semibold text-foam! no-underline hover:opacity-90"
        >
          Find out what you can automate <ArrowDown size={17} aria-hidden="true" />
        </a>
        <p className="mt-5 flex items-center gap-2 text-sm text-sea-ink-soft">
          <MapPin size={16} aria-hidden="true" /> Independent consultant based on Long Island, NY
        </p>
      </div>
      <WorkflowFinder />
    </section>
  )
}
