import { defineResourceLayout } from '@jfdevelops/react-layout'

const { createResourceConfig } = defineResourceLayout({
  resources: ['users'],
  layout: { render: () => null },
})
export const resourceConfig = createResourceConfig({
  users: { component: null, errorComponent: null, detail: { component: null } },
})
export const forPaths = resourceConfig.forPaths
