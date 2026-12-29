
import {
  Link,
  Wallet,
  FileText,
  TriangleAlert,
  ShieldCheck,
} from 'lucide-react'

function DetailRow({ label, value }) {
  return (
    <div className="flex flex-wrap justify-between gap-2 border-b border-slate-800 py-3 last:border-0">
      <span className="text-sm text-slate-400">
        {label}
      </span>

      <span className="min-w-0 break-all text-sm font-medium text-white">
        {value || 'Not provided'}
      </span>
    </div>
  )
}

function QRClassification({ classification }) {
  if (!classification) return null

  const icons = {
    url: Link,
    upi: Wallet,
    text: FileText,
    unsupported: TriangleAlert,
  }

  const Icon =
    icons[classification.type] || TriangleAlert

  const isUnsupported =
    classification.type === 'unsupported'

  const details = classification.details

  return (
    <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-6">

      <div className="flex items-center gap-3">

        <div
          className={`rounded-xl p-3 ${
            isUnsupported
              ? 'bg-amber-500/10 text-amber-400'
              : 'bg-teal-500/10 text-teal-400'
          }`}
        >
          <Icon size={24} />
        </div>

        <div>
          <h3 className="text-xl font-semibold text-white">
            Payload Classification
          </h3>

          <p className="mt-1 text-sm text-slate-400">
            Identified QR content type
          </p>
        </div>

      </div>

      <div className="mt-5 rounded-xl border border-slate-800 bg-[#080f1d] p-4">

        <p className="text-xs text-slate-400">
          Detected Type
        </p>

        <p className={`mt-2 text-lg font-semibold ${
          isUnsupported
            ? 'text-amber-400'
            : 'text-teal-400'
        }`}>
          {classification.label}
        </p>

        <p className="mt-3 text-sm leading-relaxed text-slate-400">
          {classification.description}
        </p>

      </div>

      {classification.type === 'url' && (

        <div className="mt-4 rounded-xl border border-slate-800 bg-[#080f1d] p-4">

          <DetailRow
            label="Hostname"
            value={details.hostname}
          />

          <DetailRow
            label="Protocol"
            value={details.protocol}
          />

          <DetailRow
            label="Website opened"
            value="No"
          />

        </div>

      )}

      {classification.type === 'upi' && (

        <>

          <div className="mt-4 rounded-xl border border-slate-800 bg-[#080f1d] p-4">

            <h4 className="mb-2 font-semibold text-white">
              Payment Details
            </h4>

            <DetailRow
              label="UPI Address"
              value={details.payeeAddress}
            />

            <DetailRow
              label="Recipient Name"
              value={details.payeeName}
            />

            <DetailRow
              label="Requested Amount"
              value={details.amount}
            />

            <DetailRow
              label="Currency"
              value={details.currency}
            />

            <DetailRow
              label="Transaction Note"
              value={details.note}
            />

            <DetailRow
              label="Recipient Verification"
              value={details.verificationStatus}
            />

          </div>

          {classification.warnings.length > 0 && (

            <div className="mt-4 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">

              <div className="flex items-center gap-2 text-amber-400">

                <TriangleAlert size={18} />

                <h4 className="text-sm font-semibold">
                  Payment Observations
                </h4>

              </div>

              <ul className="mt-3 space-y-2">

                {classification.warnings.map(
                  (warning, index) => (

                    <li
                      key={index}
                      className="text-xs leading-relaxed text-amber-300"
                    >
                      • {warning}
                    </li>

                  )
                )}

              </ul>

            </div>

          )}

          <div className="mt-4 flex items-start gap-3 rounded-xl border border-teal-500/20 bg-teal-500/5 p-4">

            <ShieldCheck
              size={20}
              className="shrink-0 text-teal-400"
            />

            <div className="space-y-2 text-xs leading-relaxed text-slate-300">

              <p>
                Verify the recipient through a trusted source
                before making a payment.
              </p>

              <p>
                Never enter your UPI PIN to receive money.
              </p>

              <p>
                A valid-looking UPI address does not establish
                the identity or trustworthiness of its owner.
              </p>

            </div>

          </div>

        </>

      )}

      {classification.type === 'text' && (

        <div className="mt-4 rounded-xl border border-slate-800 bg-[#080f1d] p-4">

          <DetailRow
            label="Text length"
            value={`${details.characterCount} characters`}
          />

          <DetailRow
            label="Investigation engine"
            value="Message detection"
          />

        </div>

      )}

    </section>
  )
}

export default QRClassification
