import { useAppDispatch } from '../../../store/context'

export function PortalHeader() {
  const dispatch = useAppDispatch()

  return (
    <header className="border-t-4 border-[#0D7A6B] pt-6">
      <button
        type="button"
        onClick={() => dispatch({ type: 'SET_VIEW', view: 'landing' })}
        className="mb-4 text-sm text-[#595959] transition-colors hover:text-navy"
      >
        ← Back to site
      </button>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-sans text-3xl font-semibold tracking-tight text-[#1A1A1A]">
          MedGroup Partners
        </h1>
        <span className="rounded-full bg-teal-100 px-3 py-0.5 text-sm font-semibold text-teal-700">
          Premium
        </span>
      </div>
    </header>
  )
}
