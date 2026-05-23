const SUMMARY_ITEMS = [
  '4 Sites',
  '6 Clinics',
  '3 Active Modules',
  'Contract active until Dec 2025',
]

export function AccountSummaryBar() {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg bg-slate-100 px-4 py-2.5 text-sm text-slate-700">
      {SUMMARY_ITEMS.map((item, index) => (
        <span key={item} className="flex items-center gap-2">
          {index > 0 && <span className="text-slate-400">·</span>}
          <span>{item}</span>
        </span>
      ))}
    </div>
  )
}
