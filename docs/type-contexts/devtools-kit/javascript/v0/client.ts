// src/client.ts
import { devtools } from './devtools'

export const client = devtools.createClient((snapshot) => ({
  steps: snapshot.entities.step,
  events: snapshot.events,
}))

export type WizardViewModel = ReturnType<typeof client.getViewModel>
