// src/tabs.tsx
import { createEventLogTab, type DevtoolsTab } from '@jfdevelops/devtools-kit-react'
import type { WizardViewModel } from './client'

export const stepsTab: DevtoolsTab<WizardViewModel> = {
  id: 'steps',
  label: 'Steps',
  count: (vm) => vm.steps.length,
  render: (vm) => (
    <ul>
      {vm.steps.map((step) => (
        <li key={step.id}>
          {step.title}, visits: {step.visits}
        </li>
      ))}
    </ul>
  ),
}

export const eventsTab = createEventLogTab<WizardViewModel>({
  select: (vm) =>
    vm.events.map((event) => ({
      type: event.type,
      at: event.at,
      detail: event.type === 'validation:fail' ? event.message : event.id,
    })),
})
