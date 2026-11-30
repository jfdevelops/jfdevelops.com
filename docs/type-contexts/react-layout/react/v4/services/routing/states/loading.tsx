import { createRenderState } from '../../../layout/base'
import { ServicesPage } from '../../page-layout'

export const loadingState = createRenderState({
  state: 'Loading',
  render: function ServicesLoading() {
    return (
      <ServicesPage toolbar={<span>Loading search…</span>} actions={null}>
        <p role="status">Loading services…</p>
      </ServicesPage>
    )
  },
})
