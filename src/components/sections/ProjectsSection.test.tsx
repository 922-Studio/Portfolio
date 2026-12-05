import { describe, it, expect, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { ProjectsSection, AUTOSCROLL_RESUME_MS } from './ProjectsSection'

// Prevent auto-advance timer from firing during tests
vi.useFakeTimers()

afterEach(() => {
  vi.clearAllTimers()
})

describe('ProjectsSection', () => {
  it('renders the section heading', () => {
    render(<ProjectsSection />)
    expect(screen.getByRole('heading', { name: 'Projects' })).toBeInTheDocument()
  })

  it('renders all project titles (at least once each)', () => {
    render(<ProjectsSection />)
    // Carousel triples the slides - use getAllBy to handle duplicates
    expect(screen.getAllByText('krimispiele.com').length).toBeGreaterThan(0)
    expect(screen.getAllByText('samhain-verlag.de').length).toBeGreaterThan(0)
    expect(screen.getAllByText('krimidinnerverzeichnis.de').length).toBeGreaterThan(0)
    expect(screen.getAllByText('My homelab').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Reusable CI/CD workflows').length).toBeGreaterThan(0)
    expect(screen.getAllByText('My dashboard').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Samhain content platform').length).toBeGreaterThan(0)
    expect(screen.getAllByText('My own agent harness (orchestrator) for Claude Code').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Nodewar – browser idle game').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Samhain murder-mystery dinner app').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Part-time job: IT and tomedo at a medical practice').length).toBeGreaterThan(0)
  })

  it('renders Previous and Next navigation buttons', () => {
    render(<ProjectsSection />)
    expect(screen.getByRole('button', { name: 'Previous project' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next project' })).toBeInTheDocument()
  })

  it('renders clickable technology tag links', () => {
    render(<ProjectsSection />)
    expect(screen.getAllByRole('link', { name: 'React' }).length).toBeGreaterThan(0)
    expect(screen.getAllByRole('link', { name: 'Docker' }).length).toBeGreaterThan(0)
  })

  it('responds to clicking the Next button without throwing', () => {
    render(<ProjectsSection />)
    fireEvent.click(screen.getByRole('button', { name: 'Next project' }))
    expect(screen.getAllByText('krimispiele.com').length).toBeGreaterThan(0)
  })

  it('responds to clicking the Previous button without throwing', () => {
    render(<ProjectsSection />)
    fireEvent.click(screen.getByRole('button', { name: 'Previous project' }))
    expect(screen.getAllByText('krimispiele.com').length).toBeGreaterThan(0)
  })

  it('only links to the public workflows repository, not to private repos', () => {
    render(<ProjectsSection />)
    const repoLinks = screen.getAllByTitle('GitHub').map((a) => a.getAttribute('href'))
    expect(new Set(repoLinks)).toEqual(new Set(['https://github.com/922-Studio/workflows']))
  })

  it('renders tags without a docs link as plain text and with one as link', () => {
    render(<ProjectsSection />)
    expect(screen.getAllByRole('link', { name: 'FastAPI' }).length).toBeGreaterThan(0)
  })

  it('marks AI-natively built projects with the Claude Code badge', () => {
    render(<ProjectsSection />)
    // 8 of 11 cards carry the badge; the carousel renders every card three times
    expect(screen.getAllByText('Built with Claude Code')).toHaveLength(8 * 3)
  })

  it('leads with the agent harness card', () => {
    render(<ProjectsSection />)
    const titles = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    expect(titles[0]).toBe('My own agent harness (orchestrator) for Claude Code')
    expect(titles).toHaveLength(11 * 3)
  })

  it('shows the homelab card right after the agent harness', () => {
    render(<ProjectsSection />)
    const titles = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    expect(titles[1]).toBe('My homelab')
    expect(screen.getAllByText(/five servers of my own/)).toHaveLength(3)
  })

  it('links the Samhain app card to its public Play Store listing', () => {
    render(<ProjectsSection />)
    const links = screen
      .getAllByRole('link')
      .filter((a) => a.getAttribute('href') === 'https://play.google.com/store/apps/details?id=de.samhainverlag.krimidinner')
    expect(links).toHaveLength(3)
  })

  it('renders the medical practice card without a link', () => {
    render(<ProjectsSection />)
    const title = screen.getAllByText('Part-time job: IT and tomedo at a medical practice')[0]
    expect(title.closest('a')).toBeNull()
  })

  it('shows the medical practice card tags as docs links', () => {
    render(<ProjectsSection />)
    for (const tag of ['tomedo', 'macOS', 'Windows Server', 'Proxmox VE', 'UniFi', 'Synology DSM', 'NUT']) {
      const links = screen.getAllByRole('link', { name: tag })
      expect(links.length).toBeGreaterThan(0)
      expect(links[0].getAttribute('href')).toMatch(/^https:\/\//)
    }
  })

  it('renders project live links as external anchors', () => {
    render(<ProjectsSection />)
    const liveLinks = screen
      .getAllByRole('link')
      .filter((el) => el.getAttribute('rel') === 'noopener noreferrer')
    expect(liveLinks.length).toBeGreaterThan(0)
  })

  it('shows diagram images with their own alt text on the harness, homelab and workflows cards', () => {
    render(<ProjectsSection />)
    for (const [file, alt] of [
      ['diagram-orchestrator.svg', /^Diagram: Gregor talks to the head/],
      ['diagram-homelab.svg', /^Diagram: visitors reach the app host/],
      ['diagram-workflows.svg', /^Diagram: project repos call/],
    ] as const) {
      const imgs = screen.getAllByAltText(alt)
      expect(imgs).toHaveLength(3)
      expect(imgs[0].getAttribute('src')).toContain(file)
    }
  })

  it('keeps the medical practice card without an image', () => {
    render(<ProjectsSection />)
    const card = screen.getAllByText('Part-time job: IT and tomedo at a medical practice')[0].closest('div.flex-col')!
    expect(card.querySelector('img')).toBeNull()
  })
})

describe('ProjectsSection autoscroll', () => {
  const track = () => document.querySelector('#projects .flex.gap-6') as HTMLElement
  const pos = () => track().style.transform
  const tick = (ms: number) => act(() => { vi.advanceTimersByTime(ms) })

  // jsdom has no real :focus-visible: stub it to tell keyboard focus from mouse-click focus
  const keyboardFocus = (visible: boolean) => {
    const link = screen.getAllByRole('link', { name: 'React' })[0]
    vi.spyOn(link, 'matches').mockImplementation((q: string) => (q === ':focus-visible' ? visible : false))
    fireEvent.focus(link)
    return link
  }

  const inputs: Record<string, () => void> = {
    wheel: () => fireEvent.wheel(document.querySelector('#projects .overflow-hidden')!),
    touch: () => fireEvent.touchStart(track(), { touches: [{ clientX: 100 }] }),
    drag: () => fireEvent.pointerDown(document.querySelector('#projects .overflow-hidden')!),
    arrow: () => fireEvent.click(screen.getByRole('button', { name: 'Next project' })),
    keyboard: () => fireEvent.keyDown(document.querySelector('#projects')!, { key: 'ArrowRight' }),
    focus: () => keyboardFocus(true),
  }

  it('uses a 5 s quiet period', () => {
    expect(AUTOSCROLL_RESUME_MS).toBe(5000)
  })

  it('advances on its own while idle', () => {
    render(<ProjectsSection />)
    const start = pos()
    tick(4000)
    expect(pos()).not.toBe(start)
  })

  for (const [name, input] of Object.entries(inputs)) {
    it(`pauses on ${name} input and resumes after the quiet period`, () => {
      render(<ProjectsSection />)
      input()
      const afterInput = pos()
      if (name === 'focus') fireEvent.blur(screen.getAllByRole('link', { name: 'React' })[0])
      tick(AUTOSCROLL_RESUME_MS - 1)
      expect(pos()).toBe(afterInput)
      tick(1) // quiet period over: interval restarts here
      tick(3999)
      expect(pos()).toBe(afterInput)
      tick(1)
      expect(pos()).not.toBe(afterInput)
    })
  }

  it('stays paused while focus is inside, past the quiet period', () => {
    render(<ProjectsSection />)
    keyboardFocus(true)
    const p = pos()
    tick(AUTOSCROLL_RESUME_MS + 8000)
    expect(pos()).toBe(p)
  })

  it('resumes after a mouse click that leaves an element focused', () => {
    render(<ProjectsSection />)
    keyboardFocus(false) // click focus: not :focus-visible, no blur follows
    const p = pos()
    tick(AUTOSCROLL_RESUME_MS - 1)
    expect(pos()).toBe(p)
    tick(1)
    tick(3999)
    expect(pos()).toBe(p)
    tick(1)
    expect(pos()).not.toBe(p)
  })

  it('restarts the quiet period on every new input', () => {
    render(<ProjectsSection />)
    inputs.wheel()
    const p = pos()
    tick(3000)
    inputs.wheel()
    tick(AUTOSCROLL_RESUME_MS - 1)
    expect(pos()).toBe(p)
    tick(1)
    tick(3999)
    expect(pos()).toBe(p)
    tick(1)
    expect(pos()).not.toBe(p)
  })

  it('does not autoscroll with prefers-reduced-motion', () => {
    vi.stubGlobal('matchMedia', (q: string) => ({
      matches: q.includes('reduce'), media: q, addEventListener: vi.fn(), removeEventListener: vi.fn(),
    }))
    render(<ProjectsSection />)
    const p = pos()
    tick(30000)
    expect(pos()).toBe(p)
    vi.unstubAllGlobals()
  })
})
