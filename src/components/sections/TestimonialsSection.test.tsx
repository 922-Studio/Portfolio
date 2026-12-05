import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { TestimonialsSection } from './TestimonialsSection'

describe('TestimonialsSection', () => {
  it('renders the section heading', () => {
    render(<TestimonialsSection />)
    expect(screen.getByRole('heading', { level: 2, name: 'Testimonials' })).toBeInTheDocument()
  })

  it('renders both testimonials in order', () => {
    render(<TestimonialsSection />)
    expect(screen.getAllByRole('blockquote')).toHaveLength(2)
    const names = screen.getAllByText(/^(Sönke Busch|Dr\. Eva Jordan)$/).map((n) => n.textContent)
    expect(names[0]).toBe('Sönke Busch')
    expect(names).toContain('Dr. Eva Jordan')
  })

  it('renders an avatar image for each testimonial', () => {
    render(<TestimonialsSection />)
    const imgs = screen.getAllByRole('img')
    expect(imgs).toHaveLength(2)
    expect(imgs[1]).toHaveAttribute('src', '/images/testimonials/eva.webp')
    expect(imgs[1]).toHaveAttribute('alt', 'Dr. Eva Jordan')
  })

  it('renders Eva as three paragraphs with quote marks at the outer ends', () => {
    render(<TestimonialsSection />)
    const paras = screen.getAllByRole('blockquote')[1].querySelectorAll('p')
    expect(paras).toHaveLength(3)
    expect(paras[0].textContent?.startsWith('\u201C')).toBe(true)
    expect(paras[2].textContent?.endsWith('\u201D')).toBe(true)
    expect(paras[1].textContent).toContain('We feel very well looked after and supported by Gregor')
    expect(screen.getAllByRole('blockquote')[1].textContent).not.toContain('[…]')
  })

  it('renders the short testimonial as a single paragraph', () => {
    render(<TestimonialsSection />)
    expect(screen.getAllByRole('blockquote')[0].querySelectorAll('p')).toHaveLength(1)
  })

  it('keeps the quote regions non-focusable when nothing overflows', () => {
    render(<TestimonialsSection />)
    expect(screen.queryAllByRole('region', { name: /scrollable/ })).toHaveLength(0)
  })

  it('renders a labelled carousel with two labelled slides', () => {
    render(<TestimonialsSection />)
    const carousel = screen.getByRole('region', { name: 'Testimonials carousel' })
    expect(carousel).toHaveAttribute('aria-roledescription', 'carousel')
    const slides = screen.getAllByRole('group')
    expect(slides).toHaveLength(2)
    expect(slides[0]).toHaveAttribute('aria-roledescription', 'slide')
    expect(slides[0]).toHaveAttribute('aria-label', '1 of 2')
    expect(slides[1]).toHaveAttribute('aria-label', '2 of 2')
  })

  it('does not duplicate slides', () => {
    render(<TestimonialsSection />)
    expect(screen.getAllByRole('group')).toHaveLength(2)
    expect(screen.getAllByText('Dr. Eva Jordan').length).toBeLessThanOrEqual(2)
  })

  it('bounds navigation with aria-disabled arrows', () => {
    render(<TestimonialsSection />)
    const prev = screen.getByRole('button', { name: 'Previous testimonial' })
    const next = screen.getByRole('button', { name: 'Next testimonial' })
    const track = document.querySelector('[data-index]')!
    expect(prev).toHaveAttribute('aria-disabled', 'true')
    expect(next).toHaveAttribute('aria-disabled', 'false')
    fireEvent.click(prev)
    expect(track).toHaveAttribute('data-index', '0')
    fireEvent.click(next)
    expect(track).toHaveAttribute('data-index', '1')
    expect(next).toHaveAttribute('aria-disabled', 'true')
    expect(prev).toHaveAttribute('aria-disabled', 'false')
    fireEvent.click(next)
    expect(track).toHaveAttribute('data-index', '1')
    fireEvent.click(prev)
    expect(track).toHaveAttribute('data-index', '0')
  })

  it('keeps arrows keyboard focusable (aria-disabled, not disabled)', () => {
    render(<TestimonialsSection />)
    const prev = screen.getByRole('button', { name: 'Previous testimonial' })
    expect(prev).not.toBeDisabled()
    expect(prev.className).toContain('focus-visible:outline-2')
  })

  it('moves with ArrowLeft/ArrowRight on the focused carousel', () => {
    render(<TestimonialsSection />)
    const carousel = screen.getByRole('region', { name: 'Testimonials carousel' })
    const track = document.querySelector('[data-index]')!
    expect(carousel).toHaveAttribute('tabindex', '0')
    fireEvent.keyDown(carousel, { key: 'ArrowRight' })
    expect(track).toHaveAttribute('data-index', '1')
    fireEvent.keyDown(carousel, { key: 'ArrowRight' })
    expect(track).toHaveAttribute('data-index', '1')
    fireEvent.keyDown(carousel, { key: 'ArrowLeft' })
    expect(track).toHaveAttribute('data-index', '0')
    fireEvent.keyDown(carousel, { key: 'ArrowLeft' })
    expect(track).toHaveAttribute('data-index', '0')
  })

  it('swipes horizontally past the 50 px threshold only', () => {
    render(<TestimonialsSection />)
    const track = document.querySelector('[data-index]')!
    const viewport = track.parentElement!
    const swipe = (x0: number, y0: number, x1: number, y1: number) => {
      fireEvent.touchStart(viewport, { touches: [{ clientX: x0, clientY: y0 }] })
      fireEvent.touchEnd(viewport, { changedTouches: [{ clientX: x1, clientY: y1 }] })
    }
    swipe(200, 100, 160, 100) // too short
    expect(track).toHaveAttribute('data-index', '0')
    swipe(200, 100, 100, 260) // mostly vertical: belongs to the quote or page scroll
    expect(track).toHaveAttribute('data-index', '0')
    swipe(200, 100, 100, 110)
    expect(track).toHaveAttribute('data-index', '1')
    swipe(100, 100, 200, 100)
    expect(track).toHaveAttribute('data-index', '0')
  })

  it('only the active slide has a tab-stop quote scroller; slide transition honours reduced motion', () => {
    render(<TestimonialsSection />)
    const track = document.querySelector('[data-index]')!
    expect(track.className).toContain('motion-reduce:transition-none')
    expect(document.querySelector('[data-index]')!.parentElement!.className).toContain('touch-action:pan-y')
    const slides = screen.getAllByRole('group')
    expect(slides[0]).toHaveAttribute('data-active', 'true')
    expect(slides[1]).toHaveAttribute('data-active', 'false')
  })

  it('uses the reduced quote heights and taller bottom fade', () => {
    const { container } = render(<TestimonialsSection />)
    const scroller = container.querySelector('[data-scrollable]')!
    expect(scroller.className).toContain('max-h-[16.2rem]')
    expect(scroller.className).toContain('sm:max-h-[14.4rem]')
    expect(container.querySelector('[data-fade="bottom"]')!.className).toContain('h-[70px]')
  })
})
