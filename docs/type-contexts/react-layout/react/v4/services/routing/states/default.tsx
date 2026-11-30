import { createRenderState } from '../../../layout/base'
import { Services } from '../../page'

export const defaultState = createRenderState({
  state: 'default',
  render: function ServicesDefault() {
    return <Services />
  },
})
