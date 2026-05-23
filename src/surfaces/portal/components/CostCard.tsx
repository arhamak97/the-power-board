import { useState } from 'react'
import { useAppDispatch, useAppState } from '../../../store/context'
import { createClientChangeRequest } from '../utils/artifacts'

const SPEND = 8420
const CEILING = 12000
const PCT = Math.round((SPEND / CEILING) * 100)

export function CostCard() {
  const dispatch = useAppDispatch()
  const { artifacts } = useAppState()
  const [submitted, setSubmitted] = useState(false)

  function handleUpgrade() {
    const artifact = createClientChangeRequest(artifacts, {
      title: 'Upgrade request — May 2025',
      description: 'Client requested a contract upgrade to increase usage ceiling.',
      context: { contractorId: 'medgroup-partners' },
    })
    dispatch({ type: 'ADD_ARTIFACT', artifact })
    setSubmitted(true)
  }

  return (
    <section className="flex flex-col rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-slate-900">Current Spend</h2>

      <p className="mt-3 text-4xl font-semibold tracking-tight text-slate-900">
        ${SPEND.toLocaleString()}
      </p>
      <p className="mt-1 text-sm text-slate-500">of ${CEILING.toLocaleString()} contract ceiling</p>

      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-[#0D7A6B] transition-all"
          style={{ width: `${PCT}%` }}
        />
      </div>

      <span className="mt-3 inline-flex w-fit rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
        ↑ 12% vs last month
      </span>

      <div className="mt-auto pt-6">
        <button
          type="button"
          onClick={handleUpgrade}
          disabled={submitted}
          className="w-full rounded-md bg-navy px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-navy-light disabled:cursor-default disabled:opacity-70"
        >
          Request Upgrade
        </button>
        {submitted && (
          <p className="mt-2 text-center text-sm text-teal-700">
            Your request has been submitted.
          </p>
        )}
      </div>
    </section>
  )
}
