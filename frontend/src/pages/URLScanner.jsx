
import { useState, useRef, useEffect } from 'react'

import {
  Link,
  ScanSearch,
  Trash2,
  ShieldCheck,
  TriangleAlert,
  Globe,
  LoaderCircle,
  Network,
} from 'lucide-react'

import InvestigationResults from '../components/InvestigationResults'

import { analyzeURL } from '../services/api'


const MAX_LENGTH = 4096

const SAMPLE_URL =
  'http://192.0.2.10/verify-account'


// Reusable URL information row

function DetailRow({ label, value }) {

  return (

    <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-800 py-3 last:border-b-0">

      <span className="text-sm text-slate-400">
        {label}
      </span>

      <span className="max-w-full break-all text-sm font-medium text-white">

        {value}

      </span>

    </div>

  )
}


// URL intelligence component

function URLIntelligence({ result }) {

  const details = result.url_details

  return (

    <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-5">

      <div className="flex items-center gap-2 text-teal-400">

        <Network size={22} />

        <h3 className="font-semibold">
          URL Intelligence
        </h3>

      </div>


      <div className="mt-4 rounded-xl border border-slate-800 bg-[#080f1d] p-4">

        <p className="text-xs text-slate-400">
          Parsed Destination Hostname
        </p>

        <p className="mt-2 break-all font-mono text-lg font-semibold text-white">

          {details.hostname}

        </p>

      </div>


      <div className="mt-3">

        <DetailRow
          label="Protocol"
          value={details.protocol}
        />

        <DetailRow
          label="Host type"
          value={details.host_type}
        />

        <DetailRow
          label="Explicit port"
          value={details.port ?? 'Not specified'}
        />

        <DetailRow
          label="URL length"
          value={`${details.url_length} characters`}
        />

        <DetailRow
          label="Query parameters"
          value={details.has_query ? 'Present' : 'None'}
        />

        <DetailRow
          label="URL fragment"
          value={details.has_fragment ? 'Present' : 'None'}
        />

        <DetailRow
          label="Embedded user information"
          value={details.has_userinfo ? 'Detected' : 'Not detected'}
        />

        <DetailRow
          label="Known URL shortener"
          value={details.is_shortened ? 'Detected' : 'Not detected'}
        />

        <DetailRow
          label="Website visited"
          value={details.website_visited ? 'Yes' : 'No'}
        />

      </div>


      {details.has_userinfo && (

        <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-400">

          <TriangleAlert
            size={18}
            className="shrink-0"
          />

          <p>
            Embedded user information can make a URL
            appear misleading. Check the parsed hostname
            carefully.
          </p>

        </div>

      )}


      <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-xs text-amber-400">

        <TriangleAlert
          size={18}
          className="shrink-0"
        />

        <div>

          <p className="font-semibold">

            {result.verification_status}

          </p>

          <p className="mt-1 leading-relaxed">

            Website content, ownership, reputation and
            redirect destinations have not been verified.

          </p>

        </div>

      </div>

    </section>

  )
}


// Main URL Scanner page

function URLScanner() {

  const [url, setUrl] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const requestRef = useRef(null)


  // Cancel requests when leaving the page

  useEffect(() => {

    return () => {

      requestRef.current?.abort()
      requestRef.current = null

    }

  }, [])


  // Remove outdated results

  function resetAnalysis() {

    requestRef.current?.abort()
    requestRef.current = null

    setResult(null)
    setError('')
    setLoading(false)

  }


  function updateURL(value) {

    resetAnalysis()
    setUrl(value)

  }


  function loadSample() {

    updateURL(SAMPLE_URL)

  }


  function clearForm() {

    updateURL('')

  }


  // Submit URL to our own backend

  async function handleAnalyze(event) {

    event.preventDefault()

    if (!url.trim() || loading) return

    requestRef.current?.abort()

    const controller = new AbortController()

    requestRef.current = controller

    setLoading(true)
    setError('')
    setResult(null)


    try {

      const analysis = await analyzeURL(
        url,
        controller.signal
      )

      if (requestRef.current === controller) {

        setResult(analysis)

      }

    } catch (err) {

      if (
        err.name !== 'AbortError' &&
        requestRef.current === controller
      ) {

        setError(
          err instanceof TypeError
            ? 'Unable to connect to the FraudFrame server. Please check whether the backend is running.'
            : err.message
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

    <div className="mt-8 grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">

      {/* URL investigation form */}

      <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-6">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-teal-500/10 p-3 text-teal-400">

            <Link size={24} />

          </div>

          <div>

            <h3 className="text-xl font-semibold text-white">
              Investigate a URL
            </h3>

            <p className="mt-1 text-sm text-slate-400">
              Analyze suspicious links and phishing indicators.
            </p>

          </div>

        </div>


        <form onSubmit={handleAnalyze} className="mt-6">

          <div className="flex flex-wrap items-center justify-between gap-3">

            <label
              htmlFor="suspicious-url"
              className="flex items-center gap-2 text-sm font-medium text-slate-300"
            >

              <Globe size={16} />

              Suspicious URL

            </label>


            <div className="flex items-center gap-4">

              <button
                type="button"
                onClick={loadSample}
                className="text-sm font-medium text-teal-400 hover:text-teal-300"
              >
                Try Sample
              </button>

              <button
                type="button"
                onClick={clearForm}
                className="flex items-center gap-1 text-sm text-slate-400 hover:text-white"
              >

                <Trash2 size={14} />

                Clear

              </button>

            </div>

          </div>


          <textarea
            id="suspicious-url"
            value={url}
            maxLength={MAX_LENGTH}
            onChange={(event) => updateURL(event.target.value)}
            placeholder="Paste a suspicious URL here..."
            rows={4}
            required
            spellCheck={false}
            autoComplete="off"
            className="mt-3 w-full resize-y rounded-xl border border-slate-700 bg-[#080f1d] p-4 font-mono text-sm text-white outline-none focus:border-teal-500"
          />


          <p className="mt-2 text-right text-xs text-slate-500">

            {url.length}/{MAX_LENGTH} characters

          </p>


          <button
            type="submit"
            disabled={!url.trim() || loading}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 font-semibold text-white hover:bg-teal-500 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
          >

            {loading ? (

              <>

                <LoaderCircle
                  size={20}
                  className="animate-spin"
                />

                Investigating...

              </>

            ) : (

              <>

                <ScanSearch size={20} />

                Investigate URL

              </>

            )}

          </button>


          {error && (

            <div
              role="alert"
              className="mt-4 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
            >

              <TriangleAlert
                size={20}
                className="shrink-0"
              />

              <p>{error}</p>

            </div>

          )}

        </form>


        {/* Privacy and safety notice */}

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-teal-500/10 bg-teal-500/5 p-4">

          <ShieldCheck
            size={20}
            className="shrink-0 text-teal-400"
          />

          <div>

            <p className="text-sm font-medium text-teal-400">
              Safe Analysis
            </p>

            <p className="mt-1 text-xs leading-relaxed text-slate-400">

              FraudFrame analyzes URL structure without
              automatically opening the submitted website.

              Remove passwords, authentication tokens and
              other sensitive information before submitting.

            </p>

            <p className="mt-2 text-xs leading-relaxed text-slate-400">

              URLs without a protocol are assumed to use
              HTTPS for parsing only. Connection security
              is not independently verified.

            </p>

          </div>

        </div>


        {/* Analysis coverage */}

        <div className="mt-6 rounded-xl border border-slate-800 bg-[#080f1d] p-4">

          <h4 className="text-sm font-semibold text-slate-300">
            Analysis Coverage
          </h4>

          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">

            {[
              'HTTP and HTTPS inspection',
              'IP-based hostnames',
              'URL shortening services',
              'Suspicious keywords',
              'Brand impersonation indicators',
              'Excessive hostname labels',
              'Embedded user information',
              'Unusual network ports',
              'Punycode hostnames',
              'Excessive URL length',
              'Excessive hostname hyphens',
              'Encoded URL characters',
            ].map((item) => (

              <div
                key={item}
                className="flex items-center gap-2 text-xs text-slate-400"
              >

                <ShieldCheck
                  size={14}
                  className="shrink-0 text-teal-500"
                />

                {item}

              </div>

            ))}

          </div>

        </div>

      </section>


      {/* Investigation results */}

      <div className="min-w-0 space-y-6">

        {result && (

          <URLIntelligence result={result} />

        )}


        {loading ? (

          <section
            role="status"
            className="rounded-2xl border border-slate-800 bg-[#111c2d] p-10 text-center"
          >

            <LoaderCircle
              size={40}
              className="mx-auto animate-spin text-teal-400"
            />

            <h3 className="mt-4 text-lg font-semibold text-white">
              Investigating URL
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              Examining structural warning signs...
            </p>

          </section>

        ) : (

          <InvestigationResults
            result={result}
            isDemo={false}
          />

        )}

      </div>

    </div>

  )
}

export default URLScanner
