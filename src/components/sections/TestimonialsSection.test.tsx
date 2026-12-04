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
})
