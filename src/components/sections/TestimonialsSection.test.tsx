import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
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
    expect(screen.queryAllByRole('region')).toHaveLength(0)
  })

  it('lays cards out in a one-column to two-column grid', () => {
    const { container } = render(<TestimonialsSection />)
    const grid = container.querySelector('#testimonials > div')!
    expect(grid.className).toContain('grid-cols-1')
    expect(grid.className).toContain('md:grid-cols-2')
  })

  it('uses the reduced quote heights and taller bottom fade', () => {
    const { container } = render(<TestimonialsSection />)
    const scroller = container.querySelector('[data-scrollable]')!
    expect(scroller.className).toContain('max-h-[16.2rem]')
    expect(scroller.className).toContain('sm:max-h-[14.4rem]')
    expect(container.querySelector('[data-fade="bottom"]')!.className).toContain('h-[70px]')
  })
})
