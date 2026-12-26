
import { useState, useRef, useEffect } from 'react'
import {
  MessageSquare,
  ScanSearch,
  FileText,
  Trash2,
  ShieldCheck,
  LoaderCircle,
  TriangleAlert,
} from 'lucide-react'

import InvestigationResults from '../components/InvestigationResults'
import { analyzeMessage } from '../services/api'

const MAX_LENGTH = 5000

const SAMPLE_MESSAGE =
  'Congratulations! You have been selected for an internship. Pay Rs.999 registration fee immediately.'

function MessageScanner() {
  const [message, setMessage] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const requestRef = useRef(null)

  useEffect(() => {
    return () => {
      requestRef.current?.abort()
    }
  }, [])

  function updateMessage(value) {
    requestRef.current?.abort()
    requestRef.current = null

    setMessage(value)
    setResult(null)
    setError('')
    setLoading(false)
  }

  async function handleAnalyze(event) {
    event.preventDefault()

    if (!message.trim() || loading) return

    requestRef.current?.abort()

    const controller = new AbortController()
    requestRef.current = controller

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const data = await analyzeMessage(
        message,
        controller.signal
      )

      if (requestRef.current === controller) {
        setResult(data)
      }
    } catch (err) {
      if (
        err.name !== 'AbortError' &&
        requestRef.current === controller
      ) {
        setError(
          err instanceof TypeError
            ? 'Unable to connect to the server. Make sure the backend is running.'
            : err.message || 'Analysis failed. Please try again.'
        )
      }
    } finally {
      if (requestRef.current === controller) {
        setLoading(false)
        requestRef.current = null
      }
    }
  }

  return (
    <div className="mt-8 space-y-6">

      {/* Introduction */}
      <div className="flex items-center gap-4">
        <div className="rounded-xl bg-teal-500/10 p-3">
          <MessageSquare
            size={26}
            className="text-teal-400"
          />
        </div>

        <div>
          <h3 className="text-xl font-semibold text-white">
            Message Investigation
          </h3>

          <p className="mt-1 text-sm text-slate-400">
            Detect suspicious patterns before you respond.
          </p>
        </div>
      </div>

      {/* Message input */}
      <form
        onSubmit={handleAnalyze}
        className="rounded-2xl border border-slate-800 bg-[#111c2d] p-6"
      >
        <div className="mb-4 flex items-center justify-between">
          <label
            htmlFor="message"
            className="font-medium text-white"
          >
            Suspicious Message
          </label>

          <span className="text-xs text-slate-400">
            {message.length}/{MAX_LENGTH}
          </span>
        </div>

        <textarea
          id="message"
          value={message}
          onChange={(event) =>
            updateMessage(event.target.value)
          }
          maxLength={MAX_LENGTH}
          rows={7}
          placeholder="Paste a suspicious SMS, WhatsApp message, email or internship offer here..."
          className="w-full resize-y rounded-xl border border-slate-700 bg-[#080f1d] p-4 text-slate-200 placeholder:text-slate-500 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
        />

        {/* Sample and clear buttons */}
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => updateMessage(SAMPLE_MESSAGE)}
            className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
          >
            <FileText size={16} />
            Try Sample
          </button>

          <button
            type="button"
            onClick={() => updateMessage('')}
            className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm text-slate-400 hover:text-white"
          >
            <Trash2 size={16} />
            Clear
          </button>
        </div>

        {/* Analyze button */}
        <button
          type="submit"
          disabled={!message.trim() || loading}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 font-semibold text-white transition-colors hover:bg-teal-500 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
        >
          {loading ? (
            <>
              <LoaderCircle
                size={20}
                className="animate-spin"
              />
              Analyzing Message...
            </>
          ) : (
            <>
              <ScanSearch size={20} />
              Analyze Message
            </>
          )}
        </button>

        {/* Error message */}
        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
          >
            <TriangleAlert
              size={20}
              className="shrink-0"
            />
            <p>{error}</p>
          </div>
        )}
      </form>

      {/* Privacy notice */}
      <div className="flex items-start gap-3 rounded-xl border border-teal-500/20 bg-teal-500/5 p-4">
        <ShieldCheck
          size={22}
          className="shrink-0 text-teal-400"
        />

        <div>
          <h4 className="font-medium text-teal-400">
            Your Privacy Matters
          </h4>

          <p className="mt-1 text-sm text-slate-400">
            Remove passwords, OTPs, account numbers and
            personal details before analyzing messages.
          </p>
        </div>
      </div>

      {/* Loading state */}
      {loading ? (
        <section
          role="status"
          className="rounded-2xl border border-slate-800 bg-[#111c2d] p-10 text-center"
        >
          <LoaderCircle
            size={44}
            className="mx-auto mb-4 animate-spin text-teal-400"
          />

          <h3 className="text-lg font-semibold text-white">
            Investigation in Progress
          </h3>

          <p className="mt-2 text-sm text-slate-400">
            Checking your message for suspicious patterns...
          </p>
        </section>
      ) : (
        <InvestigationResults
          result={result}
          isDemo={false}
        />
      )}

    </div>
  )
}

export default MessageScanner
