
import {
  ShieldCheck,
  ScanSearch,
  Wallet,
  TriangleAlert,
  Globe,
} from 'lucide-react'

import InvestigationResults from './InvestigationResults'

function DetailRow({ label, value }) {
  return (
    <div className="flex flex-wrap justify-between gap-2 border-b border-slate-800 py-3 last:border-0">
      <span className="text-sm text-slate-400">
        {label}
      </span>

      <span className="min-w-0 break-all text-sm font-medium text-white">
        {value ?? 'Not provided'}
      </span>
    </div>
  )
}

function QRInvestigationResults({ result }) {
  if (!result) return null

  const isUPI = result.type === 'upi'
  const urlDetails =
    result.analysis?.url_details

  return (
    <div className="space-y-6">

      {/* Investigation metadata */}

      <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-6">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-teal-500/10 p-3 text-teal-400">
            <ScanSearch size={24} />
          </div>

          <div>
            <h3 className="text-xl font-semibold text-white">
              QR Investigation Complete
            </h3>

            <p className="mt-1 text-sm text-slate-400">
              Investigation summary
            </p>
          </div>

        </div>

        <div className="mt-5 rounded-xl border border-slate-800 bg-[#080f1d] p-4">

          <DetailRow
            label="Investigation Source"
            value={result.source}
          />

          <DetailRow
            label="Detection Engine"
            value={result.engine}
          />

          <DetailRow
            label="Processing Location"
            value={
              isUPI
                ? 'Local browser'
                : 'ScamShield backend'
            }
          />

          <DetailRow
            label="QR Image Uploaded"
            value="No"
          />

          <DetailRow
            label="External Website Opened"
            value="No"
          />

          <DetailRow
            label="Payment Initiated"
            value="No"
          />

        </div>

      </section>

      {/* URL intelligence */}

      {result.type === 'url' && urlDetails && (

        <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-6">

          <div className="flex items-center gap-3">

            <Globe
              size={24}
              className="text-teal-400"
            />

            <h3 className="text-lg font-semibold text-white">
              URL Intelligence
            </h3>

          </div>

          <div className="mt-4 rounded-xl border border-slate-800 bg-[#080f1d] p-4">

            <DetailRow
              label="Hostname"
              value={urlDetails.hostname}
            />

            <DetailRow
              label="Protocol"
              value={urlDetails.protocol}
            />

            <DetailRow
              label="Host Type"
              value={urlDetails.host_type}
            />

            <DetailRow
              label="URL Length"
              value={`${urlDetails.url_length} characters`}
            />

            <DetailRow
              label="Shortened URL"
              value={
                urlDetails.is_shortened
                  ? 'Yes'
                  : 'No'
              }
            />

            <DetailRow
              label="Embedded User Information"
              value={
                urlDetails.has_userinfo
                  ? 'Detected'
                  : 'Not detected'
              }
            />

          </div>

          <p className="mt-4 text-xs leading-relaxed text-amber-400">
            Structural analysis only. The website
            has not been visited or independently
            verified.
          </p>

        </section>

      )}

      {/* UPI investigation */}

      {isUPI ? (

        <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-6">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-teal-500/10 p-3 text-teal-400">
              <Wallet size={24} />
            </div>

            <div>

              <h3 className="text-xl font-semibold text-white">
                UPI Payment Investigation
              </h3>

              <p className="mt-1 text-sm text-slate-400">
                Local payment parameter inspection
              </p>

            </div>

          </div>

          <div className="mt-5 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">

            <div className="flex items-center gap-2 text-amber-400">

              <TriangleAlert size={20} />

              <h4 className="font-semibold">
                Recipient Unverified
              </h4>

            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              ScamShield cannot verify the recipient's
              identity, bank account ownership or
              transaction legitimacy.
            </p>

            <p className="mt-3 text-xs text-amber-300">
              No numerical fraud score has been assigned.
            </p>

          </div>

          <div className="mt-5 rounded-xl border border-slate-800 bg-[#080f1d] p-4">

            <DetailRow
              label="Recipient Address"
              value={
                result.details.payeeAddress ||
                'Not provided'
              }
            />

            <DetailRow
              label="Recipient Name"
              value={
                result.details.payeeName ||
                'Not provided'
              }
            />

            <DetailRow
              label="Requested Amount"
              value={
                result.details.amount ||
                'Not specified'
              }
            />

            <DetailRow
              label="Currency"
              value={
                result.details.currency ||
                'Not specified'
              }
            />

            <DetailRow
              label="Basic Address Format"
              value={
                result.details.addressFormatValid
                  ? 'Matches expected pattern'
                  : 'Missing or unexpected format'
              }
            />

          </div>

          <div className="mt-5">

            <h4 className="font-semibold text-white">
              Payment Observations
            </h4>

            {result.warnings.length > 0 ? (

              <ul className="mt-3 list-disc space-y-2 pl-5">

                {result.warnings.map(
                  (warning, index) => (

                    <li
                      key={index}
                      className="text-sm leading-relaxed text-amber-300"
                    >
                      {warning}
                    </li>

                  )
                )}

              </ul>

            ) : (

              <p className="mt-3 text-sm text-slate-400">
                No configured payment-format warnings
                were triggered. This does not establish
                that the recipient is trustworthy.
              </p>

            )}

          </div>

          <div className="mt-6 rounded-xl border border-teal-500/20 bg-teal-500/5 p-4">

            <div className="flex items-center gap-2 text-teal-400">

              <ShieldCheck size={20} />

              <h4 className="font-semibold">
                Safety Recommendations
              </h4>

            </div>

            <ul className="mt-4 list-disc space-y-3 pl-5">

              {result.recommendations.map(
                (recommendation, index) => (

                  <li
                    key={index}
                    className="text-sm leading-relaxed text-slate-300"
                  >
                    {recommendation}
                  </li>

                )
              )}

            </ul>

          </div>

        </section>

      ) : (

        <InvestigationResults
          result={result.analysis}
          isDemo={false}
        />

      )}

    </div>
  )
}

export default QRInvestigationResults
