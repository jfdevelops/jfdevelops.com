const projects = [
  {
    name: 'Nutrition with Dvora',
    focus: 'Practice scheduling',
    detail:
      'A simpler way for the practice to manage client appointments and keep its schedule up to date.',
  },
  {
    name: 'Glammed by Arielie',
    focus: 'Online booking',
    detail: 'A booking flow that lets clients schedule beauty services online.',
  },
  {
    name: 'Shidduch application',
    focus: 'Matchmaking',
    detail:
      'Custom software built around the criteria matchmakers use to evaluate potential introductions.',
  },
]

export function CaseStudies() {
  return (
    <section id="case-studies" className="scroll-mt-28" aria-labelledby="work-title">
      <h2 id="work-title" className="company-title">
        Selected <em>work.</em>
      </h2>
      <article className="work-feature">
        <div>
          <p className="flow-eyebrow">Healthcare · Data infrastructure</p>
          <h3 className="mt-5 max-w-[17ch] font-display text-3xl leading-tight tracking-tight sm:text-4xl">
            Half the database calls for a high-volume platform
          </h3>
          <p className="mt-4 max-w-md leading-relaxed text-sea-ink-soft">
            We reduced database round trips by 50% on a healthcare platform processing more than
            100,000 records a day.
          </p>
        </div>
        <figure className="work-chart">
          <figcaption>Database round trips</figcaption>
          <div className="work-series">
            Before<span>100%</span>
          </div>
          <div className="work-track">
            <div className="work-baseline" />
          </div>
          <div className="work-series">
            After<span>50%</span>
          </div>
          <div className="work-track">
            <div className="result-bar" />
          </div>
          <p className="mt-4 text-xs text-sea-ink-soft">Relative to the original workload</p>
        </figure>
      </article>
      {projects.map((project) => (
        <article key={project.name} className="work-row">
          <h3>{project.name}</h3>
          <p className="flow-eyebrow">{project.focus}</p>
          <p className="leading-relaxed text-sea-ink-soft">{project.detail}</p>
        </article>
      ))}
    </section>
  )
}
