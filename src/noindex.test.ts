import { describe, it, expect, afterEach, vi } from 'vitest'
import { isNoindex } from './noindex'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('isNoindex', () => {
  it.each(['', 'false', '1'])('is off for %j', (value) => {
    vi.stubEnv('SITE_NOINDEX', value)
    expect(isNoindex()).toBe(false)
  })

  it('is on for "true"', () => {
    vi.stubEnv('SITE_NOINDEX', 'true')
    expect(isNoindex()).toBe(true)
  })
})
