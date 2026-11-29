import { it } from 'vitest'

it('reports the intentional failure for issue #110', () => {
  throw new Error('Intentional quality-gate failure for issue #110')
})
