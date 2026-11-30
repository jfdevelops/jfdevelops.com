import { reactNode } from '@jfdevelops/react-layout-adapter-arktype'
import { createRenderState } from './base'

export const layoutState = createRenderState({
  state: 'Layout',
  props: {
    include: {
      title: true,
    },
    custom: {
      toolbar: reactNode(),
      actions: reactNode(),
    },
  },
  render: function Layout({ title, toolbar, actions, children }, { composables }) {
    return (
      <composables.Layout>
        <composables.Header>
          <h1>{title}</h1>
          <div>{toolbar}</div>
          <div>{actions}</div>
        </composables.Header>
        <composables.Content>{children}</composables.Content>
      </composables.Layout>
    )
  },
})
