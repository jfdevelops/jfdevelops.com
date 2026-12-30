import { ArrowDown, MapPin } from 'lucide-react'
import { Kicker } from '@/components/ui/kicker'
import { PageWrap } from '@/components/ui/page-wrap'
import { WorkflowFinder } from '../-components/workflow-finder'

export function Hero() {
  return (
    <section className="automation-stage">
      <PageWrap className="grid items-center gap-9 px-4 py-12 sm:py-20 lg:min-h-[80svh] lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
        <div>
          <Kicker>Business automation &amp; software</Kicker>
          <h1 className="mt-5 max-w-[10ch] font-display text-[clamp(3.75rem,9vw,8rem)] leading-[1.03] font-medium tracking-[-0.055em]">
            Make work <em className="block text-[#c9ff75]">flow.</em>
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-[#b6c8bf]">
            I help small businesses automate repetitive tasks, cut down on data entry, and build
            software around the way they actually work.
          </p>
          <a
            href="#workflows"
            className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#c9ff75] px-5 py-3 text-sm font-semibold text-[#102218]! no-underline hover:opacity-90"
          >
            Try an automation <ArrowDown size={17} aria-hidden="true" />
          </a>
          <p className="mt-5 flex items-center gap-2 text-sm text-sea-ink-soft">
            <MapPin size={16} aria-hidden="true" /> Independent consultant based on Long Island, NY
          </p>
        </div>
        <WorkflowFinder />
      </PageWrap>
    </section>
  )
}
