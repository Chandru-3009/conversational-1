import { cn } from './utils'

describe('cn', () => {
  test('merges class names and removes duplicates', () => {
    expect(cn('p-2', 'p-2')).toBe('p-2')
  })

  test('merges conditional and array inputs', () => {
    const active = true
    expect(cn('px-2', ['py-1'], { hidden: false, block: true }, active && 'text-sm')).toBe(
      'px-2 py-1 block text-sm'
    )
  })
})

