// src/components/vault/settings/FeatureFlagsSection.test.jsx
import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FeatureFlagsSection from './FeatureFlagsSection'

describe('FeatureFlagsSection', () => {
  beforeEach(() => { localStorage.clear() })

  it('renders the classic-layout escape-hatch toggle, off by default (user is on the redesigned Vault)', () => {
    render(<FeatureFlagsSection />)
    const toggle = screen.getByRole('switch', { name: /use classic layout/i })
    expect(toggle).toBeInTheDocument()
    expect(toggle).toHaveAttribute('aria-checked', 'false')
  })

  it('toggling on writes vault_redesign=false to localStorage', async () => {
    const user = userEvent.setup()
    render(<FeatureFlagsSection />)
    const toggle = screen.getByRole('switch', { name: /use classic layout/i })
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-checked', 'true')
    const stored = JSON.parse(localStorage.getItem('hridai_features'))
    expect(stored.vault_redesign).toBe(false)
  })

  it('reads existing classic opt-out state on mount (vault_redesign=false → switch ON)', () => {
    localStorage.setItem('hridai_features', JSON.stringify({ vault_redesign: false }))
    render(<FeatureFlagsSection />)
    const toggle = screen.getByRole('switch', { name: /use classic layout/i })
    expect(toggle).toHaveAttribute('aria-checked', 'true')
  })

  it('reads existing redesign-on state on mount (vault_redesign=true → switch OFF)', () => {
    localStorage.setItem('hridai_features', JSON.stringify({ vault_redesign: true }))
    render(<FeatureFlagsSection />)
    const toggle = screen.getByRole('switch', { name: /use classic layout/i })
    expect(toggle).toHaveAttribute('aria-checked', 'false')
  })

  it('toggling from classic-on back to off writes vault_redesign=true', async () => {
    localStorage.setItem('hridai_features', JSON.stringify({ vault_redesign: false }))
    const user = userEvent.setup()
    render(<FeatureFlagsSection />)
    const toggle = screen.getByRole('switch', { name: /use classic layout/i })
    expect(toggle).toHaveAttribute('aria-checked', 'true')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-checked', 'false')
    const stored = JSON.parse(localStorage.getItem('hridai_features'))
    expect(stored.vault_redesign).toBe(true)
  })
})
