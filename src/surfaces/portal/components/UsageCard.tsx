import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts'

const USAGE_DATA = [
  {
    name: 'Intake',
    percent: 73,
    label: '14,600 of 20,000 calls',
    fill: '#0d9488',
  },
  {
    name: 'Scribe',
    percent: 41,
    label: '8,200 of 20,000 calls',
    fill: '#2563eb',
  },
  {
    name: 'Billing',
    percent: 12,
    label: '2,400 of 20,000 calls',
    fill: '#64748b',
  },
]

export function UsageCard() {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-base font-semibold text-slate-900">Module Usage — May 2025</h2>

      <div className="h-[240px] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={USAGE_DATA}
            layout="vertical"
            margin={{ top: 8, right: 120, left: 8, bottom: 8 }}
          >
            <XAxis type="number" domain={[0, 100]} hide />
            <YAxis
              type="category"
              dataKey="name"
              width={64}
              tick={{ fill: '#334155', fontSize: 13, fontWeight: 500 }}
              axisLine={false}
              tickLine={false}
            />
            <Bar dataKey="percent" radius={[0, 4, 4, 0]} barSize={22}>
              {USAGE_DATA.map((entry) => (
                <Cell key={entry.name} fill={entry.fill} />
              ))}
              <LabelList
                dataKey="label"
                position="right"
                style={{ fill: '#64748b', fontSize: 11 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
        {USAGE_DATA.map((row) => (
          <span key={row.name}>
            <span className="font-medium text-slate-700">{row.name}</span> {row.percent}%
          </span>
        ))}
      </div>
    </section>
  )
}
