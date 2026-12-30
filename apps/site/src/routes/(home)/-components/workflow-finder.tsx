import {
  ArrowDown,
  ArrowRight,
  CalendarDays,
  Check,
  FileText,
  Play,
  Plug,
  Table2,
} from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { IslandShell } from '@/components/ui/island-shell'
import { cn } from '@/lib/utils'

const workflows = [
  {
    id: 'spreadsheets',
    steps: ['Customer details', 'Shared record', 'Team notified'],
    label: 'Drowning in spreadsheets',
    icon: Table2,
    example: 'Enter a customer or order once and give everyone the same view of its status.',
    outcome: 'Spend less time copying rows and reconciling different versions of the same file.',
  },
  {
    id: 'appointments',
    steps: ['New booking', 'Calendar updated', 'Reminder sent'],
    label: 'Coordinating appointments',
    icon: CalendarDays,
    example:
      'Let customers book available times and get confirmations, reminders, and cancellation updates automatically.',
    outcome: 'Spend less time chasing replies and updating the calendar by hand.',
  },
  {
    id: 'invoices',
    steps: ['Quote approved', 'Invoice created', 'Payment tracked'],
    label: 'Creating quotes and invoices',
    icon: FileText,
    example:
      'Use the details from an approved quote to generate an invoice, track payment status, and send follow-ups.',
    outcome: 'Stop retyping the same job details every time a quote turns into an invoice.',
  },
  {
    id: 'integrations',
    steps: ['New booking', 'Apps synced', 'Task assigned'],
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

  const [completed, setCompleted] = useState(0)
  const [running, setRunning] = useState(false)
  const finished = completed === selected.steps.length

  useEffect(() => {
    if (!running || finished) {
      return
    }

    const timer = window.setTimeout(() => setCompleted(completed + 1), 420)

    return () => window.clearTimeout(timer)
  }, [running, finished, completed])

  function runWorkflow() {
    setCompleted(
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ? selected.steps.length : 0,
    )
    setRunning(true)
  }

  return (
    <IslandShell id="workflows" className="workflow-console scroll-mt-32 rounded-3xl p-5 sm:p-8">
      <fieldset>
        <legend className="mb-5 font-display text-3xl tracking-tight">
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
                onChange={() => {
                  setSelected(workflow)
                  setCompleted(0)
                  setRunning(false)
                }}
                className="peer sr-only"
              />
              <span className="flex h-full min-h-14 items-center gap-2 rounded-xl border border-white/20 px-3 py-2 text-sm font-medium transition hover:bg-white/10 peer-checked:border-[#95f2cb] peer-checked:bg-[#1a5043] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">
                <workflow.icon size={18} className="shrink-0" aria-hidden="true" />
                {workflow.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div
        className="mt-5 rounded-2xl border border-white/15 bg-white/8 p-4 sm:p-5"
        aria-live="polite"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold">Example automation</h2>
          <button
            type="button"
            onClick={runWorkflow}
            disabled={running && !finished}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#c9ff75] px-3 text-sm font-bold text-[#102218] disabled:opacity-60"
          >
            <Play size={15} aria-hidden="true" /> {finished ? 'Run again' : 'Run workflow'}
          </button>
        </div>
        <ol key={selected.id} className="workflow-steps my-4 grid gap-2 sm:grid-cols-3">
          {selected.steps.map((step, index) => (
            <li
              key={step}
              className={cn(
                'workflow-node flex min-h-14 items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm font-semibold',
                index < completed && 'workflow-node-complete',
              )}
            >
              {step}
              {index < completed ? (
                <Check aria-hidden="true" size={16} />
              ) : (
                <ArrowRight
                  aria-hidden="true"
                  size={15}
                  className="workflow-arrow shrink-0 text-[#95f2cb]"
                />
              )}
            </li>
          ))}
        </ol>
        <p role="status" className="min-h-5 text-xs font-semibold text-[#c9ff75]">
          {finished
            ? 'Workflow complete'
            : running
              ? `${selected.steps[completed]}…`
              : 'Ready to run'}
        </p>
        <p className="mt-2 leading-relaxed">{selected.example}</p>
        <p className="mt-2 text-sm leading-relaxed text-[#b5dace]">{selected.outcome}</p>
      </div>
      <a
        href="#calculator"
        className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#95f2cb]!"
      >
        Estimate your savings <ArrowDown size={16} aria-hidden="true" />
      </a>
    </IslandShell>
  )
}
