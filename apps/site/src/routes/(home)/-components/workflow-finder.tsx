import { ArrowDown, CalendarDays, Check, FileText, Play, Plug, Table2, Zap } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'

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

export function WorkflowFinder({ onSelect }: { onSelect?: (task: string) => void }) {
  const name = useId()
  const stage = useRef<HTMLDivElement>(null)
  const [selected, setSelected] = useState(workflows[0])
  const [progress, setProgress] = useState(0)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const element = stage.current
    const container = element?.parentElement

    if (!element || !container) {
      return
    }

    function measure() {
      if (element) {
        element.style.setProperty(
          '--flow-top',
          `${String(Math.min(80, window.innerHeight - element.offsetHeight - 12))}px`,
        )
      }
    }

    measure()
    window.addEventListener('resize', measure)
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    let frame = 0
    let start = 0

    function update(time: number) {
      frame = 0

      if (!element || !container || motion?.matches) {
        return
      }

      if (playing) {
        start ||= time
        const fraction = Math.min(1, (time - start) / 2300)
        setProgress(fraction)

        if (fraction < 1) {
          frame = requestAnimationFrame(update)
        } else {
          setPlaying(false)
        }

        return
      }

      const travel = container.offsetHeight - element.offsetHeight

      if (travel > 0) {
        const offset = parseFloat(getComputedStyle(element).top) || 0
        setProgress(
          Math.max(0, Math.min(1, (offset - container.getBoundingClientRect().top) / travel)),
        )
      }
    }

    function scroll() {
      if (playing) {
        setPlaying(false)
      }

      if (!frame && !motion?.matches) {
        frame = requestAnimationFrame(update)
      }
    }

    if (playing) {
      frame = requestAnimationFrame(update)
    }

    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('resize', scroll)

    return () => {
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('resize', scroll)
      window.removeEventListener('resize', measure)

      if (frame) {
        cancelAnimationFrame(frame)
      }
    }
  }, [playing])

  function runWorkflow() {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    setProgress(reduced ? 1 : 0)
    setPlaying(!reduced)
  }

  const step = Math.min(2, Math.floor(progress * 3))
  const icons = [selected.icon, Zap, Check]

  return (
    <div className="flow-screen" ref={stage}>
      <div className="flow-inner">
        <div className="flow-copy">
          <p className="flow-eyebrow">JF Develops · Business automation</p>
          <h1>
            Give yourself
            <br />
            <em>time back.</em>
          </h1>
          <p className="flow-intro">
            Pick a task you repeat. Scroll to see how we’d automate it for your business.
          </p>
          <fieldset className="flow-options">
            <legend className="sr-only">What’s slowing down your business?</legend>
            {workflows.map((workflow) => (
              <label key={workflow.id}>
                <input
                  type="radio"
                  name={name}
                  checked={workflow.id === selected.id}
                  onChange={() => {
                    setSelected(workflow)
                    onSelect?.(workflow.label)
                    setPlaying(false)
                    setProgress(0)
                  }}
                  className="sr-only"
                />
                <span>
                  <workflow.icon size={17} aria-hidden="true" />
                  {workflow.label}
                </span>
              </label>
            ))}
          </fieldset>
        </div>
        <div className="flow-demo">
          <div className="flow-map">
            <svg viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true">
              <path
                d="M 90 54 C 90 164 310 36 310 150 S 90 130 90 246"
                fill="none"
                stroke="#b7c7c2"
                strokeWidth="3"
                strokeDasharray="5 6"
              />
              <path
                d="M 90 54 C 90 164 310 36 310 150 S 90 130 90 246"
                fill="none"
                stroke="#08785e"
                strokeWidth="5"
                strokeLinecap="round"
                pathLength="1"
                strokeDasharray="1"
                strokeDashoffset={1 - progress}
              />
            </svg>
            {selected.steps.map((label, index) => {
              const Icon = icons[index]

              return (
                <div
                  key={label}
                  className="flow-ticket"
                  data-active={index === step}
                  data-done={progress >= (index + 1) / 3}
                >
                  <span>
                    <Icon size={21} aria-hidden="true" />
                  </span>
                  <div>
                    <small>{['Trigger', 'Automation', 'Result'][index]}</small>
                    <strong>{label}</strong>
                  </div>
                </div>
              )
            })}
          </div>
          <div className="flow-controls">
            <button type="button" onClick={runWorkflow} disabled={playing}>
              <Play size={15} aria-hidden="true" />
              {progress === 1 ? 'Run again' : 'Run workflow'}
            </button>
            <span role="status">
              {progress === 1
                ? 'Workflow complete'
                : progress > 0
                  ? selected.steps[step]
                  : 'Ready to run'}
            </span>
          </div>
          <p className="flow-detail">{progress >= 0.67 ? selected.outcome : selected.example}</p>
          <a href="#calculator">
            Estimate your savings <ArrowDown size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  )
}
