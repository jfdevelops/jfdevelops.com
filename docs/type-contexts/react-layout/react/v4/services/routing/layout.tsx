import { defineResourceLayout } from '../../layout/base'
import { defaultState } from './states/default'
import { loadingState } from './states/loading'

const { createResourceLayout } = defineResourceLayout({
  render: {
    ...defaultState,
    ...loadingState,
  },
})

export const ResourcePage = createResourceLayout({
  resource: 'services',
  title: 'Services',
})
