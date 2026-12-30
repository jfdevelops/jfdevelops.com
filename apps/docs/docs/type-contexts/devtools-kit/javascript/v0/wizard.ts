// src/wizard.ts
import { IS_DEV } from '@jfdevelops/devtools-kit'
import { devtools } from './devtools'

export interface Step {
  id: string
  title: string
}

const visits = new Map<string, number>()

export function enterStep(step: Step) {
  const count = (visits.get(step.id) ?? 0) + 1

  visits.set(step.id, count)

  if (IS_DEV) {
    devtools.putEntity('step', step.id, { ...step, visits: count })
    devtools.emit({ type: 'step:enter', at: Date.now(), id: step.id })
  }
}

export function failValidation(step: Step, message: string) {
  if (IS_DEV) {
    devtools.emit({
      type: 'validation:fail',
      at: Date.now(),
      id: step.id,
      message,
    })
  }
}
