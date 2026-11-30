import '../../layout/lazy-defaults'
import { defineResourceLayout } from '../../layout/base'
import { createResourceConfig } from '../../layout/layout'

const Page = defineResourceLayout.lazy({
  resource: 'services',
  load: () => import('./layout'),
})

export const servicesConfig = createResourceConfig.forResource('services', {
  component: <Page />,
  pendingComponent: <Page.Loading />,
})
