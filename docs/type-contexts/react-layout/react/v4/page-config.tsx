import { createResourceConfig } from './layout/layout'
import { servicesConfig } from './services/routing/config'

export const resourcePageConfig = createResourceConfig({
  ...servicesConfig,
})
