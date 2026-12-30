import { useState } from 'react'
import { IslandShell } from '@/components/ui/island-shell'
import { Kicker } from '@/components/ui/kicker'

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 })

export function SavingsCalculator({
  task,
  hours: sharedHours,
  onHoursChange,
}: {
  task?: string
  hours?: string
  onHoursChange?: (hours: string) => void
}) {
  const [localHours, setLocalHours] = useState('10')
  const hours = sharedHours ?? localHours
  const setHours = onHoursChange ?? setLocalHours
  const [rate, setRate] = useState('25')
  const [share, setShare] = useState(80)
  const annualHours = (Math.max(0, Number(hours) || 0) * 52 * share) / 100
  const annualValue = annualHours * Math.max(0, Number(rate) || 0)

  return (
    <IslandShell as="section" id="calculator" className="scroll-mt-32 rounded-2xl p-6 sm:p-10">
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div>
          <Kicker>{task ?? 'Savings calculator'}</Kicker>
          <h2 className="mt-3 font-display text-4xl leading-tight tracking-tight">
            What’s your time worth?
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-4">
            <label className="grid gap-2 text-sm font-medium">
              Weekly hours spent on repetitive tasks
              <input
                className="min-h-11 w-full self-end rounded-lg border border-line bg-foam px-3"
                type="number"
                min="0"
                step="any"
                value={hours}
                onChange={(event) => setHours(event.target.value)}
              />
            </label>
            <label className="grid gap-2 text-sm font-medium">
              Hourly labor cost (USD)
              <input
                className="min-h-11 w-full self-end rounded-lg border border-line bg-foam px-3"
                type="number"
                min="0"
                step="any"
                value={rate}
                onChange={(event) => setRate(event.target.value)}
              />
            </label>
            <label className="col-span-2 grid gap-2 text-sm font-medium">
              <span className="flex justify-between gap-2">
                Percentage of work automated <span aria-hidden="true">{share}%</span>
              </span>
              <input
                type="range"
                min="0"
                max="100"
                value={share}
                aria-valuetext={String(share).concat('%')}
                onChange={(event) => setShare(Number(event.target.value))}
                className="min-h-8 w-full accent-lagoon-deep"
              />
            </label>
          </div>
        </div>
        <div className="rounded-xl bg-brand-tint p-5 sm:p-7">
          <dl aria-live="polite" className="grid grid-cols-2 gap-5">
            <div className="col-span-2 border-b border-line pb-5">
              <dt className="text-sm font-semibold">Potential annual labor value recovered</dt>
              <dd className="mt-2 break-words font-display text-[clamp(2.25rem,6vw,4.5rem)] leading-none tracking-tight tabular-nums">
                {currency.format(annualValue)}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-sea-ink-soft">Monthly labor value</dt>
              <dd className="mt-2 text-2xl font-semibold tabular-nums">
                {currency.format(annualValue / 12)}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-sea-ink-soft">Hours recovered annually</dt>
              <dd className="mt-2 text-2xl font-semibold tabular-nums">
                {number.format(annualHours)}
              </dd>
            </div>
          </dl>
          <p className="mt-5 text-sm leading-relaxed text-sea-ink-soft">
            Illustrative estimate based on 52 weeks, before implementation and maintenance costs.
            Actual savings depend on your workflow.
          </p>
        </div>
      </div>
    </IslandShell>
  )
}
