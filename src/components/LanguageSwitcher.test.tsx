import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { LanguageSwitcher } from './LanguageSwitcher'

const params = vi.hoisted(() => ({ locale: 'en' }))

vi.mock('next/navigation', () => ({
  useParams: () => params,
  usePathname: () => '/',
}))

describe('LanguageSwitcher', () => {
  beforeEach(() => {
    params.locale = 'en'
  })

  it('renders a labelled group with both locales', () => {
    render(<LanguageSwitcher />)
    expect(screen.getByRole('group', { name: 'Language' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'EN' })).toHaveAttribute('lang', 'en')
    expect(screen.getByRole('link', { name: 'DE' })).toHaveAttribute('lang', 'de')
  })

  it('marks EN active and moves the thumb to 0 for en', () => {
    render(<LanguageSwitcher />)
    expect(screen.getByRole('link', { name: 'EN' })).toHaveAttribute('aria-current', 'true')
    expect(screen.getByRole('link', { name: 'DE' })).not.toHaveAttribute('aria-current')
    const thumb = screen.getByRole('group').querySelector('span[aria-hidden]') as HTMLElement
    expect(thumb.style.transform).toBe('translateX(0%)')
  })

  it('marks DE active and moves the thumb by 100% for de', () => {
    params.locale = 'de'
    render(<LanguageSwitcher />)
    expect(screen.getByRole('link', { name: 'DE' })).toHaveAttribute('aria-current', 'true')
    expect(screen.getByRole('link', { name: 'EN' })).not.toHaveAttribute('aria-current')
    const thumb = screen.getByRole('group').querySelector('span[aria-hidden]') as HTMLElement
    expect(thumb.style.transform).toBe('translateX(100%)')
  })
})
