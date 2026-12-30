import { defineLazyDefaults } from './base'

export const ResourceCodeError = defineLazyDefaults.createRenderState({
  state: 'Error',
  render: function ResourceCodeError({ error, retry }) {
    return (
      <div role="alert">
        <p>{error.message}</p>
        <button type="button" onClick={retry}>
          Try again
        </button>
      </div>
    )
  },
})
