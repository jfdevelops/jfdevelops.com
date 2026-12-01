import { defineResourceLayout } from '@jfdevelops/react-layout'

const { createResourceConfig } = defineResourceLayout({
  resources: ['users'],
  layout: { render: () => null },
})
export const resourceConfig = createResourceConfig({
  users: { component: null, errorComponent: null, detail: { component: null } },
})

import type { ComponentTypes } from '@jfdevelops/react-layout'
export type ExampleComponentTypes = ComponentTypes<typeof resourceConfig>
