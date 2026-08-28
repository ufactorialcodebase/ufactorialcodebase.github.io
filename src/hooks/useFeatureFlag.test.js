import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useFeatureFlag, setFeatureFlag } from './useFeatureFlag'

describe('useFeatureFlag', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('returns true for a DEFAULT_ON flag (vault_redesign) when unset', () => {
    // Absent-in-localStorage is the "brand-new device" case — the whole point
    // of DEFAULT_ON is to make that path yield true so the redesign lands
    // without a per-device write.
    const { result } = renderHook(() => useFeatureFlag('vault_redesign'))
    expect(result.current).toBe(true)
  })

  it('returns false for a non-DEFAULT_ON flag when unset', () => {
    const { result } = renderHook(() => useFeatureFlag('some_experimental_flag'))
    expect(result.current).toBe(false)
  })

  it('returns true when flag is set true in localStorage', () => {
    localStorage.setItem('hridai_features', JSON.stringify({ vault_redesign: true }))
    const { result } = renderHook(() => useFeatureFlag('vault_redesign'))
    expect(result.current).toBe(true)
  })

  it('respects explicit false in localStorage even for a DEFAULT_ON flag', () => {
    // This is the escape hatch — a user who flipped the "Use classic layout"
    // toggle wrote false, and DEFAULT_ON must not override it.
    localStorage.setItem('hridai_features', JSON.stringify({ vault_redesign: false }))
    const { result } = renderHook(() => useFeatureFlag('vault_redesign'))
    expect(result.current).toBe(false)
  })

  it('returns DEFAULT_ON membership when localStorage has malformed JSON', () => {
    localStorage.setItem('hridai_features', 'not-json{')
    const { result } = renderHook(() => useFeatureFlag('vault_redesign'))
    expect(result.current).toBe(true)
  })

  it('setFeatureFlag updates localStorage and triggers re-render', () => {
    const { result } = renderHook(() => useFeatureFlag('vault_redesign'))
    expect(result.current).toBe(true) // DEFAULT_ON

    act(() => { setFeatureFlag('vault_redesign', false) })
    expect(result.current).toBe(false)

    act(() => { setFeatureFlag('vault_redesign', true) })
    expect(result.current).toBe(true)
  })
})
