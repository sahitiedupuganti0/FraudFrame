
import { useContext } from 'react'

import {
  ScanSearch,
  Search,
  Info,
} from 'lucide-react'

import RiskScore from './RiskScore'
import EvidenceCard from './EvidenceCard'
import SafetyRecommendation from './SafetyRecommendation'
import SaveInvestigation from './SaveInvestigation'

import ScannerContext from '../services/ScannerContext'


const supportedScanners = [
  'message',
  'job',
  'url',
  'screenshot',
  'qr',
]


function InvestigationResults({
  result,
  isDemo = false,
}) {

  const scannerType = useContext(ScannerContext)

  if (!result) {
    return (
      <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-10 text-center">

        <ScanSearch
          size={44}
          className="mx-auto mb-4 text-slate-500"
        />

        <h3 className="text-lg font-semibold text-white">
          Investigation Results
        </h3>

        <p className="mt-2 text-sm text-slate-400">
          Complete an analysis to view investigation results.
        </p>

      </section>
    )
  }


  const canSave =
    !isDemo &&
    supportedScanners.includes(scannerType) &&
    Number.isInteger(result.risk_score) &&
    result.risk_score >= 0 &&
    result.risk_score <= 100


  return (
    <section className="space-y-6">

      {/* Results heading */}

      <div className="flex items-center gap-3">

        <ScanSearch
          size={26}
          className="text-teal-400"
        />

        <h3 className="text-xl font-semibold text-white">
          Investigation Results
        </h3>

      </div>


      {/* Demo warning */}

      {isDemo && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-400">

          <Info size={18} className="shrink-0" />

          <p>
            Demo result: This is illustrative test data,
            not a live scam analysis.
          </p>

        </div>
      )}


      {/* Risk score and evidence */}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        <RiskScore
          score={result.risk_score}
          riskLevel={result.risk_level}
        />

        <div className="space-y-4">

          <div className="flex items-center justify-between gap-3">

            <div className="flex items-center gap-2">

              <Search
                size={21}
                className="text-teal-400"
              />

              <h3 className="font-semibold text-white">
                Detected Evidence
              </h3>

            </div>

            <span className="text-xs text-slate-400">
              {result.evidence.length} warning signs
            </span>

          </div>


          {result.evidence.length > 0 ? (

            result.evidence.map((item, index) => (
              <EvidenceCard
                key={`${item.category}-${index}`}
                evidence={item}
                index={index}
              />
            ))

          ) : (

            <div className="rounded-xl border border-slate-800 bg-[#111c2d] p-6">

              <p className="text-sm text-slate-300">
                No matching warning signs were detected.
              </p>

              <p className="mt-2 text-xs text-slate-400">
                This does not guarantee that the
                investigated content is safe.
              </p>

            </div>

          )}

        </div>

      </div>


      {/* Safety recommendations */}

      <SafetyRecommendation
        recommendation={result.recommendation}
      />


      {/* Save investigation */}

      {canSave && (
        <SaveInvestigation
          key={`${scannerType}-${result.risk_score}`}
          scannerType={scannerType}
          riskScore={result.risk_score}
        />
      )}


      {/* Disclaimer */}

      {result.disclaimer && (
        <p className="text-center text-xs leading-relaxed text-slate-500">
          {result.disclaimer}
        </p>
      )}

    </section>
  )
}

export default InvestigationResults
