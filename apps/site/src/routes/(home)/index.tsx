import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { PageWrap } from '@/components/ui/page-wrap'
import { About } from './-sections/about'
import { CaseStudies } from './-sections/case-studies'
import { Contact } from './-sections/contact'
import { Hero } from './-sections/hero'
import { SavingsCalculator } from './-sections/savings-calculator'

export const Route = createFileRoute('/(home)/')({ component: Home })

function Home() {
  const [task, setTask] = useState('Drowning in spreadsheets')
  const [hours, setHours] = useState('10')

  return (
    <main>
      <Hero onSelect={setTask} />
      <PageWrap className="space-y-20 px-4 py-16 sm:space-y-28 sm:py-24">
        <div className="home-scroll-reveal">
          <SavingsCalculator task={task} hours={hours} onHoursChange={setHours} />
        </div>
        <div className="home-scroll-reveal">
          <CaseStudies />
        </div>
        <div className="home-scroll-reveal">
          <About />
        </div>
        <div className="home-scroll-reveal">
          <Contact task={task} hours={hours} />
        </div>
      </PageWrap>
    </main>
  )
}
