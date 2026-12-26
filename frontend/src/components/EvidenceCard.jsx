import { TriangleAlert } from 'lucide-react'

function EvidenceCard({ evidence, index }) {
  return (
    <article className="rounded-xl border border-slate-700 bg-[#111c2d] p-4">

      {/* Evidence heading */}
      <div className="flex flex-wrap items-center justify-between gap-3">

        <div className="flex items-center gap-3">

          <div className="rounded-lg bg-amber-500/10 p-3">
            <TriangleAlert
              size={22}
              className="text-amber-400"
            />
          </div>

          <div>
            <h4 className="font-semibold capitalize text-white">
              {evidence.category.replace(/_/g, ' ')}
            </h4>

            <p className="mt-1 text-xs text-slate-400">
              Warning sign {index + 1}
            </p>
          </div>

        </div>

        {/* Risk contribution */}
        <span className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm font-semibold text-red-400">
          +{evidence.weight} points
        </span>

      </div>

      {/* Matched keywords */}
      <div className="mt-4 border-t border-slate-700 pt-4">

        <p className="mb-3 text-xs font-medium text-slate-400">
          Matched Keywords
        </p>

        <div className="flex flex-wrap gap-2">

          {evidence.matched_keywords.map((keyword) => (
            <span
              key={keyword}
              className="rounded-md border border-teal-500/20 bg-teal-500/10 px-3 py-1 text-sm text-teal-400"
            >
              {keyword}
            </span>
          ))}

        </div>

      </div>

    </article>
  )
}

export default EvidenceCard