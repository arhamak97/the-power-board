import { useEffect, useRef, useState } from 'react'
import { Check, CreditCard, FileText, Mic2, X } from 'lucide-react'
import { useAppDispatch } from '../../../store/context'
import type { ModuleKey } from '../../../store/types'

interface OnboardingModalProps {
  isOpen: boolean
  onClose: () => void
}

const MODULE_OPTIONS: {
  key: ModuleKey
  label: string
  description: string
  icon: typeof Mic2
}[] = [
  {
    key: 'intake',
    label: 'Intake',
    description: 'Patient-facing intake & triage',
    icon: Mic2,
  },
  {
    key: 'scribe',
    label: 'Scribe',
    description: 'Real-time clinical documentation',
    icon: FileText,
  },
  {
    key: 'billing',
    label: 'Billing',
    description: 'Automated claim processing',
    icon: CreditCard,
  },
]

const SITE_OPTIONS = ['1–2 sites', '3–5 sites', '6–10 sites', '10+ sites'] as const

function ProgressIndicator({ step }: { step: 1 | 2 | 3 }) {
  return (
    <div className="flex items-center justify-center gap-2 px-6 pt-6">
      {[1, 2, 3].map((s) => {
        const isCompleted = s < step
        const isActive = s === step
        return (
          <div
            key={s}
            className={`flex h-2.5 w-2.5 items-center justify-center rounded-full transition-colors ${
              isCompleted
                ? 'bg-[#0D7A6B]'
                : isActive
                  ? 'bg-[#1B3A5C]'
                  : 'bg-[#E5E7EB]'
            }`}
          >
            {isCompleted && <Check className="h-1.5 w-1.5 text-white" strokeWidth={3} />}
          </div>
        )
      })}
    </div>
  )
}

export function OnboardingModal({ isOpen, onClose }: OnboardingModalProps) {
  const dispatch = useAppDispatch()
  const submittedRef = useRef(false)

  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [orgName, setOrgName] = useState('')
  const [contactName, setContactName] = useState('')
  const [email, setEmail] = useState('')
  const [selectedModules, setSelectedModules] = useState<ModuleKey[]>([])
  const [estimatedSites, setEstimatedSites] = useState<string>(SITE_OPTIONS[0])
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!isOpen) {
      setStep(1)
      setOrgName('')
      setContactName('')
      setEmail('')
      setSelectedModules([])
      setEstimatedSites(SITE_OPTIONS[0])
      setErrors({})
      submittedRef.current = false
    }
  }, [isOpen])

  useEffect(() => {
    if (step !== 3 || submittedRef.current) return
    submittedRef.current = true

    const moduleLabels = selectedModules.map(
      (key) => MODULE_OPTIONS.find((m) => m.key === key)?.label ?? key,
    )

    dispatch({
      type: 'ADD_ARTIFACT',
      artifact: {
        id: `PB-${Date.now().toString().slice(-4)}`,
        type: 'client_change_request',
        title: `Onboarding Request — ${orgName}`,
        description: `New onboarding request from ${contactName} (${email}). 
Modules of interest: ${moduleLabels.join(', ')}. 
Estimated sites: ${estimatedSites}.`,
        status: 'submitted',
        submittedBy: { name: contactName, role: 'client' },
        context: {},
        timeline: [
          {
            id: `tl-${Date.now()}`,
            type: 'created',
            actor: { name: contactName, role: 'client' },
            timestamp: new Date().toISOString(),
            payload: { note: 'Onboarding request submitted via landing page' },
          },
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    })
  }, [step, orgName, contactName, email, selectedModules, estimatedSites, dispatch])

  if (!isOpen) return null

  function validateStep1(): boolean {
    const nextErrors: Record<string, string> = {}
    if (!orgName.trim()) nextErrors.orgName = 'Organisation name is required'
    if (!contactName.trim()) nextErrors.contactName = 'Contact name is required'
    if (!email.trim()) nextErrors.email = 'Work email is required'
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  function validateStep2(): boolean {
    if (selectedModules.length === 0) {
      setErrors({ modules: 'Select at least one module' })
      return false
    }
    setErrors({})
    return true
  }

  function toggleModule(key: ModuleKey) {
    setSelectedModules((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    )
    setErrors((prev) => {
      const next = { ...prev }
      delete next.modules
      return next
    })
  }

  const moduleLabels = selectedModules.map(
    (key) => MODULE_OPTIONS.find((m) => m.key === key)?.label ?? key,
  )

  const inputClass =
    'w-full px-3 py-2 border border-[#E5E7EB] rounded-[6px] text-sm font-sans focus:outline-none focus:border-[#1B3A5C] transition-colors'
  const labelClass = 'block text-sm font-medium text-[#1A1A1A] mb-1'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6 backdrop-blur-sm"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="onboarding-modal-enter relative w-full max-w-[560px] overflow-hidden rounded-xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <ProgressIndicator step={step} />

        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 text-[#595959] transition-colors hover:text-[#1A1A1A]"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="px-6 pb-6 pt-2">
          {step === 1 && (
            <>
              <h2 className="font-sans text-xl font-semibold text-[#1A1A1A]">Let&apos;s get you started</h2>
              <p className="mt-1 text-sm text-[#595959]">Tell us about your organisation</p>

              <div className="mt-6 space-y-4">
                <div>
                  <label htmlFor="onboarding-org" className={labelClass}>
                    Organisation Name *
                  </label>
                  <input
                    id="onboarding-org"
                    type="text"
                    value={orgName}
                    onChange={(e) => {
                      setOrgName(e.target.value)
                      setErrors((prev) => {
                        const next = { ...prev }
                        delete next.orgName
                        return next
                      })
                    }}
                    placeholder="e.g. Northeast Medical Group"
                    className={inputClass}
                  />
                  {errors.orgName && <p className="mt-1 text-xs text-red-600">{errors.orgName}</p>}
                </div>

                <div>
                  <label htmlFor="onboarding-contact" className={labelClass}>
                    Primary Contact Name *
                  </label>
                  <input
                    id="onboarding-contact"
                    type="text"
                    value={contactName}
                    onChange={(e) => {
                      setContactName(e.target.value)
                      setErrors((prev) => {
                        const next = { ...prev }
                        delete next.contactName
                        return next
                      })
                    }}
                    placeholder="e.g. Dr. Sarah Ahmed"
                    className={inputClass}
                  />
                  {errors.contactName && (
                    <p className="mt-1 text-xs text-red-600">{errors.contactName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="onboarding-email" className={labelClass}>
                    Work Email *
                  </label>
                  <input
                    id="onboarding-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      setErrors((prev) => {
                        const next = { ...prev }
                        delete next.email
                        return next
                      })
                    }}
                    placeholder="you@organisation.com"
                    className={inputClass}
                  />
                  {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                </div>
              </div>

              <div className="mt-8 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    if (validateStep1()) setStep(2)
                  }}
                  className="rounded-[6px] bg-[#1B3A5C] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#2A5080]"
                >
                  Continue →
                </button>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="font-sans text-xl font-semibold text-[#1A1A1A]">
                What does your team need?
              </h2>
              <p className="mt-1 text-sm text-[#595959]">
                Select all that apply — we&apos;ll tailor your onboarding
              </p>

              <div className="mt-6">
                <p className="mb-3 text-sm font-medium text-[#1A1A1A]">Modules</p>
                <div className="grid grid-cols-3 gap-3">
                  {MODULE_OPTIONS.map(({ key, label, description, icon: Icon }) => {
                    const selected = selectedModules.includes(key)
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => toggleModule(key)}
                        className={`rounded-lg p-4 text-left transition-colors ${
                          selected
                            ? 'border-2 border-[#1B3A5C] bg-[#F7F9FB]'
                            : 'cursor-pointer border border-[#E5E7EB] hover:border-[#1B3A5C]/40'
                        }`}
                      >
                        <Icon className="mb-2 h-5 w-5 text-[#1B3A5C]" />
                        <p className="text-sm font-semibold text-[#1A1A1A]">{label}</p>
                        <p className="mt-1 text-xs leading-relaxed text-[#595959]">{description}</p>
                      </button>
                    )
                  })}
                </div>
                {errors.modules && (
                  <p className="mt-2 text-xs text-red-600">{errors.modules}</p>
                )}
              </div>

              <div className="mt-6">
                <label htmlFor="onboarding-sites" className={labelClass}>
                  Estimated number of sites
                </label>
                <select
                  id="onboarding-sites"
                  value={estimatedSites}
                  onChange={(e) => setEstimatedSites(e.target.value)}
                  className={inputClass}
                >
                  {SITE_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-8 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-sm font-medium text-[#595959] transition-colors hover:text-[#1A1A1A]"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (validateStep2()) setStep(3)
                  }}
                  className="rounded-[6px] bg-[#1B3A5C] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#2A5080]"
                >
                  Continue →
                </button>
              </div>
            </>
          )}

          {step === 3 && (
            <div className="flex flex-col items-center py-4 text-center">
              <div className="onboarding-check-pop flex h-14 w-14 items-center justify-center rounded-full bg-[#0D7A6B]">
                <Check className="h-7 w-7 text-white" strokeWidth={2.5} />
              </div>

              <h2 className="mt-6 font-serif text-2xl italic text-[#1A1A1A]">Request received.</h2>
              <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[#595959]">
                Thank you, {contactName}. A Boston Health AI team member will be in touch with you at{' '}
                {email} within 24 hours.
              </p>

              <hr className="my-6 w-full border-[#E5E7EB]" />

              <p className="text-xs tracking-wide text-[#595959]">
                Interested in: {moduleLabels.join(' · ')}
              </p>

              <hr className="my-6 w-full border-[#E5E7EB]" />

              <button
                type="button"
                onClick={onClose}
                className="rounded-[6px] border border-[#1B3A5C] px-6 py-2.5 text-sm font-medium text-[#1B3A5C] transition-colors hover:bg-[#F7F9FB]"
              >
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
