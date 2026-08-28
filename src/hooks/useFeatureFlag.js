import { useState, useEffect } from 'react'

const STORAGE_KEY = 'hridai_features'

// Flags that default to ON when the user has no explicit preference stored.
// A flag is treated as "opt-out": absent → true, explicit false → false,
// explicit true → true. Add a flag name here to promote it to the default
// experience; the Settings toggle stays as the escape hatch.
const DEFAULT_ON = new Set(['vault_redesign'])

function readFlags() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function resolveFlag(flagName) {
  const raw = readFlags()[flagName]
  if (typeof raw === 'boolean') return raw
  return DEFAULT_ON.has(flagName)
}

/**
 * Read a per-user feature flag.
 *
 * Resolution order:
 *   1. localStorage `hridai_features.<flagName>` — respected if boolean,
 *      including an explicit false (this is how a user opts out of a
 *      DEFAULT_ON flag from the Settings toggle)
 *   2. `DEFAULT_ON` membership — true when the value is absent
 *   3. import.meta.env.VITE_<FLAGNAME>_DEFAULT === 'true' — QA preview
 *      override, evaluated last and always wins
 *
 * @param {string} flagName e.g. 'vault_redesign'
 * @returns {boolean}
 */
export function useFeatureFlag(flagName) {
  const [enabled, setEnabled] = useState(() => resolveFlag(flagName))

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY) setEnabled(resolveFlag(flagName))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [flagName])

  // Env override — applied last (highest precedence for QA preview builds)
  const envKey = `VITE_${flagName.toUpperCase()}_DEFAULT`
  if (import.meta.env[envKey] === 'true') return true

  return enabled
}

/**
 * Write a feature flag to localStorage (used by the Profile toggle).
 */
export function setFeatureFlag(flagName, value) {
  const flags = readFlags()
  flags[flagName] = !!value
  localStorage.setItem(STORAGE_KEY, JSON.stringify(flags))
  // Synthesise a storage event for the current tab (default storage event only fires across tabs).
  window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }))
}
