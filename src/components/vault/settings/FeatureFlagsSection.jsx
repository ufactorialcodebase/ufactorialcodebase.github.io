// src/components/vault/settings/FeatureFlagsSection.jsx
//
// The redesigned Vault (grouped Memory/Notebook rail, warm palette) is the
// default. This section is the escape hatch: flipping the switch writes an
// explicit `vault_redesign: false` to localStorage, which the hook respects
// over the DEFAULT_ON promotion.
import { useFeatureFlag, setFeatureFlag } from '../../../hooks/useFeatureFlag'

export default function FeatureFlagsSection() {
  const redesignOn = useFeatureFlag('vault_redesign')
  const classicOn = !redesignOn

  const onToggle = () => setFeatureFlag('vault_redesign', classicOn) // flipping classic OFF writes true; flipping classic ON writes false

  return (
    <div className="space-y-3">
      <h2 className="text-base font-semibold text-[var(--text-primary)]">Vault view</h2>
      <p className="text-sm text-[var(--text-tertiary)]">
        Switch back to the earlier layout if the grouped rail isn't for you. Your data is unchanged.
      </p>

      <div className="flex items-start gap-3 p-3 rounded-lg bg-[var(--bg-tertiary)]">
        <button
          role="switch"
          type="button"
          aria-checked={classicOn}
          aria-label="Use classic layout"
          onClick={onToggle}
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
            classicOn ? 'bg-[var(--accent-indigo)]' : 'bg-[var(--border-active)]'
          }`}
        >
          <span
            className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
              classicOn ? 'translate-x-5' : 'translate-x-0.5'
            }`}
          />
        </button>
        <div>
          <div className="text-sm font-medium text-[var(--text-primary)]">Use classic layout</div>
          <div className="text-xs text-[var(--text-tertiary)] mt-0.5">
            Return to the earlier side-rail that lists every section individually — Self, Network, Topics, Dates, Todos, Lists, Artifacts, World — instead of the grouped Memory / Notebook clusters.
          </div>
        </div>
      </div>
    </div>
  )
}
