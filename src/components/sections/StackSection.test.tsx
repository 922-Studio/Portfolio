import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { StackSection } from './StackSection'

describe('StackSection', () => {
  it('renders the AI group, infrastructure, the agent tools and the three honest tiers', () => {
    render(<StackSection />)
    const groups = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    expect(groups).toEqual(['AI development', 'Infrastructure & networking', 'More agent tools', 'Daily', 'Hands-on', 'Familiar'])
  })

  it('shows AI topics as plain icon tiles with short labels only', () => {
    render(<StackSection />)
    for (const label of [
      'Claude Code',
      'Agent Harness',
      'Loop Engineering',
      'Context Engineering',
      'Prompt Engineering',
      'MCP',
    ]) {
      const link = screen.getByRole('link', { name: label })
      expect(link.getAttribute('href')).toMatch(/^https:\/\//)
      expect(link.textContent).toBe(label)
    }
  })

  it('places tools in the junior tiers', () => {
    render(<StackSection />)
    expect(screen.getByRole('link', { name: 'Git' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Kubernetes' })).toBeInTheDocument()
    expect(screen.queryByText('Vue.js')).toBeNull()
  })

  it('links tomedo to its product page', () => {
    render(<StackSection />)
    const link = screen.getByRole('link', { name: /tomedo/ })
    expect(link).toHaveAttribute('href', 'https://tomedo.de/')
  })

  it('shows the technologies of my own servers as documentation links', () => {
    render(<StackSection />)
    for (const label of [
      'Traefik',
      'Cloudflare',
      'DigitalOcean',
      'Google Cloud',
      'Tailscale',
      'Docker Compose',
      'Self-hosted Runners',
      'Docker Registry',
      'Prometheus',
      'Grafana',
      'restic',
    ]) {
      expect(screen.getByRole('link', { name: label }).getAttribute('href')).toMatch(/^https:\/\//)
    }
  })

  it('lists no technology in two tiers', () => {
    render(<StackSection />)
    const labels = screen.getAllByRole('link').map((a) => a.textContent)
    expect(new Set(labels).size).toBe(labels.length)
  })

  it('lists Claude Code only once', () => {
    render(<StackSection />)
    expect(screen.getAllByText('Claude Code')).toHaveLength(1)
  })
})
