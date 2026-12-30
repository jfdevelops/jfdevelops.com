import { createFileRoute } from '@tanstack/react-router'
import { PageWrap } from '@/components/ui/page-wrap'
import { About } from './-sections/about'
import { CaseStudies } from './-sections/case-studies'
import { Contact } from './-sections/contact'
import { Hero } from './-sections/hero'
import { SavingsCalculator } from './-sections/savings-calculator'

export const Route = createFileRoute('/(home)/')({ component: Home })

function Home() {
  return (
    <PageWrap as="main" className="space-y-20 px-4 pt-10 pb-8 sm:space-y-28 sm:pt-16">
      <Hero />
      <div className="home-scroll-reveal">
        <CaseStudies />
      </div>
      <div className="home-scroll-reveal">
        <SavingsCalculator />
      </div>
      <div className="home-scroll-reveal">
        <About />
      </div>
      <div className="home-scroll-reveal">
        <Contact />
      </div>
    </PageWrap>
  )
}
