import { ArrowDown, CalendarDays, FileText, Plug, Table2 } from 'lucide-react'
import { useId, useState } from 'react'
import { IslandShell } from '@/components/ui/island-shell'

const workflows = [
  {
    id: 'spreadsheets',
    label: 'Drowning in spreadsheets',
    icon: Table2,
    example: 'Enter a customer or order once and give everyone the same view of its status.',
    outcome: 'Spend less time copying rows and reconciling different versions of the same file.',
  },
  {
    id: 'appointments',
    label: 'Coordinating appointments',
    icon: CalendarDays,
    example:
      'Let customers book available times and get confirmations, reminders, and cancellation updates automatically.',
    outcome: 'Spend less time chasing replies and updating the calendar by hand.',
  },
  {
    id: 'invoices',
    label: 'Creating quotes and invoices',
    icon: FileText,
    example:
      'Use the details from an approved quote to generate an invoice, track payment status, and send follow-ups.',
    outcome: 'Stop retyping the same job details every time a quote turns into an invoice.',
  },
  {
    id: 'integrations',
    label: 'Moving data between apps',
    icon: Plug,
    example:
      'Connect your existing tools so a new booking can update your customer list or create the next task.',
    outcome: 'Spend less time checking that each tool has the latest information.',
  },
]

export function WorkflowFinder() {
  const name = useId()
  const [selected, setSelected] = useState(workflows[0])

  return (
    <IslandShell id="workflows" className="scroll-mt-32 rounded-2xl p-5 sm:p-8">
      <fieldset>
        <legend className="mb-4 font-display text-3xl tracking-tight">
          What’s slowing down your business?
        </legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {workflows.map((workflow) => (
            <label key={workflow.id} className="relative cursor-pointer">
              <input
                type="radio"
                name={name}
                value={workflow.id}
                checked={selected.id === workflow.id}
                onChange={() => setSelected(workflow)}
                className="peer sr-only"
              />
              <span className="flex h-full min-h-14 items-center gap-2 rounded-xl border border-line px-3 py-2 text-sm font-medium transition peer-checked:border-lagoon-deep peer-checked:bg-brand-tint peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">
                <workflow.icon size={18} className="shrink-0" aria-hidden="true" />
                {workflow.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-5 rounded-xl bg-brand-tint p-4 sm:p-5" aria-live="polite">
        <h2 className="text-sm font-semibold">What could be automated?</h2>
        <p className="mt-2 leading-relaxed">{selected.example}</p>
        <p className="mt-2 text-sm leading-relaxed text-sea-ink-soft">{selected.outcome}</p>
      </div>
      <a
        href="#calculator"
        className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold"
      >
        Estimate your savings <ArrowDown size={16} aria-hidden="true" />
      </a>
    </IslandShell>
  )
}
