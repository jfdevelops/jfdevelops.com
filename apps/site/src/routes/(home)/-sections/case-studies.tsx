import { FeatureCard } from '@/components/ui/island-shell'
import { Kicker } from '@/components/ui/kicker'

const projects = [
  {
    name: 'Nutrition with Dvora',
    category: 'Appointment management',
    detail: 'Built software to simplify how a nutrition practice manages appointments.',
  },
  {
    name: 'Glammed by Arielie',
    category: 'Customer bookings',
    detail: 'Developed booking software to streamline how customers schedule beauty services.',
  },
  {
    name: 'Healthcare platform',
    category: 'Data processing',
    detail:
      'Reduced database round trips by 50% on a platform that processed more than 100,000 records daily.',
  },
  {
    name: 'Shidduch application',
    category: 'Custom software',
    detail: 'Built an application around the specific requirements of a matchmaking workflow.',
  },
]

export function CaseStudies() {
  return (
    <section id="case-studies" className="scroll-mt-32">
      <Kicker>Selected work</Kicker>
      <h2 className="mt-3 mb-6 font-display text-4xl tracking-tight">
        Real businesses, real workflows
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {projects.map((project) => (
          <FeatureCard as="article" key={project.name} className="rounded-xl p-6">
            <Kicker>{project.category}</Kicker>
            <h3 className="mt-2 font-display text-2xl">{project.name}</h3>
            <p className="mt-3 leading-relaxed text-sea-ink-soft">{project.detail}</p>
          </FeatureCard>
        ))}
      </div>
    </section>
  )
}
