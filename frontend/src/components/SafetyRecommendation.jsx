import {
  ShieldCheck,
  CheckCircle,
  Phone,
  ExternalLink,
} from 'lucide-react'

const safetyTips = [
  'Never share passwords, OTPs or banking credentials.',
  'Verify the sender through official channels.',
  'Avoid clicking unknown links or making urgent payments.',
  'Report suspected financial cyber fraud through official channels.',
]

function SafetyRecommendation({ recommendation }) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-6">

      {/* Heading */}
      <div className="flex items-center gap-3">

        <div className="rounded-xl bg-teal-500/10 p-3">
          <ShieldCheck
            size={26}
            className="text-teal-400"
          />
        </div>

        <div>
          <h3 className="text-lg font-semibold text-white">
            Safety Recommendation
          </h3>

          <p className="text-sm text-slate-400">
            Recommended next steps
          </p>
        </div>

      </div>

      {/* Backend recommendation */}
      <div className="mt-5 rounded-xl border border-teal-500/20 bg-teal-500/5 p-4">
        <p className="text-sm leading-relaxed text-slate-200">
          {recommendation}
        </p>
      </div>

      {/* General safety tips */}
      <div className="mt-6">

        <h4 className="mb-4 font-medium text-white">
          General Safety Guidelines
        </h4>

        <ul className="space-y-3">

          {safetyTips.map((tip) => (
            <li
              key={tip}
              className="flex items-start gap-3"
            >
              <CheckCircle
                size={17}
                className="mt-0.5 shrink-0 text-teal-400"
              />

              <span className="text-sm text-slate-400">
                {tip}
              </span>
            </li>
          ))}

        </ul>

      </div>

      {/* Indian cybercrime reporting */}
      <div className="mt-6 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">

        <div className="flex items-center gap-2 text-amber-400">
          <Phone size={18} />

          <h4 className="font-semibold">
            Cybercrime Helpline: 1930
          </h4>
        </div>

        <p className="mt-2 text-sm text-slate-400">
          If you have lost money to cyber fraud,
          report it immediately.
        </p>

        <a
          href="https://cybercrime.gov.in/"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-2 text-sm text-teal-400 hover:underline"
        >
          National Cyber Crime Reporting Portal
          <ExternalLink size={14} />
        </a>

      </div>

    </section>
  )
}

export default SafetyRecommendation