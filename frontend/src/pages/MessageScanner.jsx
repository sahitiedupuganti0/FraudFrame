import { useState } from 'react'
import {
  MessageSquare,
  ScanSearch,
  FileText,
  Trash2,
  ShieldCheck,
} from 'lucide-react'

import InvestigationResults from '../components/InvestigationResults'

const MAX_LENGTH = 5000

const SAMPLE_MESSAGE =
  'Congratulations! You have been selected for an internship. Pay Rs.999 registration fee immediately.'

// Temporary data for UI testing only
const DEMO_RESULT = {
  risk_score: 85,
  risk_level: 'High',

  evidence: [
    {
      category: 'payment_request',
      matched_keywords: ['pay'],
      weight: 35,
    },
    {
      category: 'urgency',
      matched_keywords: ['immediately'],
      weight: 20,
    },
    {
      category: 'upfront_fee',
      matched_keywords: ['registration fee'],
      weight: 30,
    },
  ],

  recommendation:
    'Do not pay the registration fee. Verify the employer through its official website before proceeding.',

  disclaimer:
    'This is illustrative test data. A risk score is not a verified probability of fraud.',
}

function MessageScanner() {
  const [message, setMessage] = useState('')
  const [notice, setNotice] = useState('')
  const [result, setResult] = useState(null)

  function updateMessage(value) {
    setMessage(value)
    setNotice('')
    setResult(null)
  }

  function handleAnalyze(event) {
    event.preventDefault()

    if (!message.trim()) return

    setResult(null)

    // Only the predefined sample has a demo result
    if (message.trim() === SAMPLE_MESSAGE) {
      setResult(DEMO_RESULT)
      setNotice('')
    } else {
      setNotice(
        'Live analysis is not connected yet. Use Try Sample to preview the results dashboard.'
      )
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
          disabled={!message.trim()}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 font-semibold text-white transition-colors hover:bg-teal-500 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
        >
          <ScanSearch size={20} />
          Analyze Message
        </button>

        {notice && (
          <p
            role="status"
            className="mt-4 rounded-lg border border-amber-500/20 bg-amber-500/10 p-3 text-sm text-amber-400"
          >
            {notice}
          </p>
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

      {/* Investigation results */}
      <InvestigationResults
        result={result}
        isDemo={true}
      />

    </div>
  )
}

export default MessageScanner