import { createDefinedResourceLayout } from '@jfdevelops/react-layout'
import { reactNode } from '@jfdevelops/react-layout-adapter-arktype'

export const adminLayoutDefinition = createDefinedResourceLayout({
  resources: ['services', 'appointments', 'dashboard'],
  options: {
    title: reactNode(),
  },
  composables: (create) => ({
    Layout: create({
      name: ({ resource, capitalize }) => `${capitalize(resource)}Layout`,
      wrapWith: 'main',
    }),
    Header: create({
      name: ({ resource, capitalize }) => `${capitalize(resource)}Header`,
      wrapWith: 'header',
    }),
    Content: create({
      name: ({ resource, capitalize }) => `${capitalize(resource)}Content`,
      wrapWith: 'section',
    }),
  }),
  props: {
    include: {
      title: true,
    },
  },
  name: ({ resource, capitalize }) => `${capitalize(resource)}Page`,
})

export const { createRenderState, defineResourceLayout, defineLazyDefaults } = adminLayoutDefinition
