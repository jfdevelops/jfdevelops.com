export function CaseStudies() {
  return (
    <section id="case-studies" className="scroll-mt-28" aria-labelledby="work-title">
      <h2 id="work-title" className="company-title">
        Selected <em>work.</em>
      </h2>
      <article className="work-feature">
        <div>
          <p className="flow-eyebrow">Custom booking software</p>
          <h3 className="work-heading">One booking platform, two industries</h3>
          <p className="mt-4 max-w-md leading-relaxed text-sea-ink-soft">
            We built a booking platform that adapts to how each business schedules its services. A
            makeup artist and a nutrition practice use the same foundation for different parts of
            the appointment process.
          </p>
        </div>
        <dl className="booking-clients">
          <div>
            <dt>
              <a
                className="inline-flex min-h-11 items-center gap-2 underline underline-offset-4"
                href="https://glammedbyarielie.com/"
              >
                Glammed by Arielie<span aria-hidden="true">↗</span>
              </a>
            </dt>
            <dd>Clients book makeup services online through a step-by-step booking form.</dd>
          </div>
          <div>
            <dt>
              <a
                className="inline-flex min-h-11 items-center gap-2 underline underline-offset-4"
                href="https://nutritionwithdvora.com/"
              >
                Nutrition with Dvora<span aria-hidden="true">↗</span>
              </a>
            </dt>
            <dd>
              The practice manages nutrition appointments and keeps its client schedule up to date.
            </dd>
          </div>
        </dl>
      </article>
      <article className="work-feature border-y border-line">
        <div>
          <p className="flow-eyebrow">Interactive storytelling</p>
          <h3 className="work-heading">The King of Vinland’s Saga</h3>
        </div>
        <p className="max-w-lg text-lg leading-relaxed text-sea-ink-soft">
          An illustrated website invites readers into the world of the novel. A cinematic opening
          leads into the story, a map of Vinland, and the historical research behind the book.
        </p>
      </article>
    </section>
  )
}
