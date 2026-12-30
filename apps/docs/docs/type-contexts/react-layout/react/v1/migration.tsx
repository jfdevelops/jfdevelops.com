import { createDefinedResourceLayout } from '@jfdevelops/react-layout'

export const { resources } = createDefinedResourceLayout({
  resources: ['users', { value: 'posts', subResources: ['comments'] }],
})
