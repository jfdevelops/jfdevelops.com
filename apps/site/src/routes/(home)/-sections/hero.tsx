import { WorkflowFinder } from '../-components/workflow-finder'

export function Hero({ onSelect }: { onSelect: (task: string) => void }) {
  return (
    <section className="flow-stage" id="workflows">
      <WorkflowFinder onSelect={onSelect} />
    </section>
  )
}
