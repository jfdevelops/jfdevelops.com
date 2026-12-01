import { defineResourceLayout } from './base'
import { defaultState } from './default-state'
import { layoutState } from './layout-state'

export const { createResourceLayout, createResourceConfig } = defineResourceLayout({
  render: {
    ...layoutState,
    ...defaultState,
  },
})
