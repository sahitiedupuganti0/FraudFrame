import { ShieldAlert } from 'lucide-react'

const riskColors = {
  low: '#4ade80',
  medium: '#fbbf24',
  high: '#f87171',
}

function RiskScore({ score, riskLevel }) {
  const safeScore = Math.min(100, Math.max(0, score))
  const level = riskLevel.toLowerCase()
  const color = riskColors[level] || '#94a3b8'

  const radius = 82
  const circumference = 2 * Math.PI * radius

  const offset =
    circumference - (safeScore / 100) * circumference

  return (
    <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-6">

      <div className="flex items-center gap-2">
        <ShieldAlert
          size={22}
          className="text-teal-400"
        />

        <h3 className="text-lg font-semibold text-white">
          Risk Assessment
        </h3>
      </div>

      {/* Circular risk gauge */}
      <div className="relative mx-auto mt-6 h-52 w-52">

        <svg
          viewBox="0 0 200 200"
          className="h-full w-full -rotate-90"
          aria-hidden="true"
        >
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="#263449"
            strokeWidth="12"
          />

          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="text-5xl font-bold"
            style={{ color }}
          >
            {safeScore}
          </span>

          <span className="mt-1 text-xs text-slate-400">
            OUT OF 100
          </span>
        </div>

      </div>

      {/* Risk level */}
      <div className="mt-5 text-center">

        <h4
          className="text-2xl font-bold capitalize"
          style={{ color }}
        >
          {level} Risk
        </h4>

        <p className="mt-2 text-sm text-slate-400">
          Rule-based risk score
        </p>

        <p className="mx-auto mt-4 max-w-sm text-xs leading-relaxed text-slate-500">
          This score represents detected warning signs,
          not a verified probability of fraud.
          Always verify suspicious messages independently.
        </p>

      </div>

    </section>
  )
}

export default RiskScore