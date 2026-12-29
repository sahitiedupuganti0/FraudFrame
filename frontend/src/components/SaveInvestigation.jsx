
import { useState, useRef, useEffect } from 'react'

import {
  Database,
  Save,
  ShieldCheck,
  LoaderCircle,
  CheckCircle2,
  TriangleAlert,
} from 'lucide-react'

import {
  saveInvestigation,
} from '../services/historyApi'


function SaveInvestigation({
  scannerType,
  riskScore,
}) {
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const requestRef = useRef(null)

  useEffect(() => {
    return () => {
      requestRef.current?.abort()
      requestRef.current = null
    }
  }, [])


  async function handleSave() {
    if (requestRef.current || saving || saved) {
      return
    }

    const controller = new AbortController()

    requestRef.current = controller

    setSaving(true)
    setError('')

    try {
      await saveInvestigation(
        scannerType,
        riskScore,
        controller.signal,
      )

      if (requestRef.current === controller) {
        setSaved(true)
      }

    } catch (err) {
      if (
        err.name !== 'AbortError' &&
        requestRef.current === controller
      ) {
        setError(
          err instanceof TypeError
            ? 'Unable to confirm the save. Check your connection and history before retrying.'
            : err.message,
        )
      }

    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null
        setSaving(false)
      }
    }
  }


  return (
    <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-6">

      <div className="flex items-start gap-3">

        <div className="rounded-xl bg-teal-500/10 p-3">

          <Database
            size={24}
            className="text-teal-400"
          />

        </div>

        <div>

          <h3 className="font-semibold text-white">
            Save Investigation
          </h3>

          <p className="mt-1 text-sm text-slate-400">
            Add this investigation summary to your history.
          </p>

        </div>

      </div>


      <div className="mt-5 rounded-xl border border-slate-800 bg-[#080f1d] p-4">

        <p className="text-xs text-slate-400">
          Information that will be saved
        </p>

        <div className="mt-3 grid grid-cols-2 gap-3">

          <div>

            <p className="text-xs text-slate-500">
              Scanner
            </p>

            <p className="mt-1 capitalize text-sm font-medium text-white">
              {scannerType}
            </p>

          </div>

          <div>

            <p className="text-xs text-slate-500">
              Risk Score
            </p>

            <p className="mt-1 text-sm font-medium text-white">
              {riskScore}/100
            </p>

          </div>

        </div>

        <p className="mt-3 text-xs text-slate-500">
          The risk level and save timestamp will also
          be recorded.
        </p>

      </div>


      <button
        type="button"
        onClick={handleSave}
        disabled={saving || saved}
        className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
          saved
            ? 'cursor-default bg-emerald-500/10 text-emerald-400'
            : saving
              ? 'cursor-not-allowed bg-slate-700 text-slate-300'
              : 'bg-teal-500 text-slate-950 hover:bg-teal-400'
        }`}
      >

        {saving ? (
          <>
            <LoaderCircle
              size={18}
              className="animate-spin"
            />

            Saving Investigation...
          </>
        ) : saved ? (
          <>
            <CheckCircle2 size={18} />

            Investigation Saved
          </>
        ) : (
          <>
            <Save size={18} />

            Save Investigation
          </>
        )}

      </button>


      {saved && (
        <p
          role="status"
          className="mt-3 text-center text-sm text-emerald-400"
        >
          Your investigation summary has been saved.
        </p>
      )}


      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
        >

          <TriangleAlert
            size={18}
            className="shrink-0"
          />

          <p>{error}</p>

        </div>
      )}


      <div className="mt-5 flex items-start gap-2">

        <ShieldCheck
          size={18}
          className="shrink-0 text-teal-400"
        />

        <p className="text-xs leading-relaxed text-slate-400">
          Original messages, job descriptions, URLs,
          images, evidence text and payment details
          are not included in saved history.
          Access is linked to this browser's stored
          history token.
        </p>

      </div>

    </section>
  )
}

export default SaveInvestigation
