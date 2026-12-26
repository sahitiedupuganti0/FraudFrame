
import { useState, useRef, useEffect } from 'react'

import {
  BriefcaseBusiness,
  Building2,
  FileText,
  ScanSearch,
  Trash2,
  ShieldCheck,
  LoaderCircle,
  TriangleAlert,
} from 'lucide-react'

import InvestigationResults from '../components/InvestigationResults'
import { analyzeJob } from '../services/api'

const MAX_LENGTH = 5000

const SAMPLE_JOB = {
  company: 'Example Technologies',
  role: 'Software Development Intern',
  description:
    'Congratulations! You have been selected for a remote internship. Pay Rs.999 registration fee immediately. No interview required.',
}

function JobScanner() {

  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [description, setDescription] = useState('')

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


  // Reset outdated analysis

  function resetAnalysis() {

    requestRef.current?.abort()
    requestRef.current = null

    setResult(null)
    setError('')
    setLoading(false)
  }


  // Load sample job

  function loadSample() {

    resetAnalysis()

    setCompany(SAMPLE_JOB.company)
    setRole(SAMPLE_JOB.role)
    setDescription(SAMPLE_JOB.description)
  }


  // Clear all fields

  function clearForm() {

    resetAnalysis()

    setCompany('')
    setRole('')
    setDescription('')
  }


  // Submit job for real analysis

  async function handleAnalyze(event) {

    event.preventDefault()

    if (!description.trim() || loading) return

    requestRef.current?.abort()

    const controller = new AbortController()

    requestRef.current = controller

    setLoading(true)
    setError('')
    setResult(null)

    try {

      const analysis = await analyzeJob(
        description,
        company,
        role,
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
            ? 'Unable to connect to the ScamShield server. Please check whether the backend is running.'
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

      {/* Job investigation form */}

      <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-6">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-teal-500/10 p-3 text-teal-400">
            <BriefcaseBusiness size={24} />
          </div>

          <div>

            <h3 className="text-xl font-semibold text-white">
              Investigate a Job Offer
            </h3>

            <p className="mt-1 text-sm text-slate-400">
              Analyze suspicious jobs and internships.
            </p>

          </div>

        </div>

        <form onSubmit={handleAnalyze} className="mt-6">

          {/* Company name */}

          <label
            htmlFor="job-company"
            className="flex items-center gap-2 text-sm font-medium text-slate-300"
          >
            <Building2 size={16} />
            Company Name (Optional)
          </label>

          <input
            id="job-company"
            type="text"
            value={company}
            maxLength={200}
            onChange={(event) => {
              resetAnalysis()
              setCompany(event.target.value)
            }}
            placeholder="Enter company name"
            className="mt-2 w-full rounded-xl border border-slate-700 bg-[#080f1d] px-4 py-3 text-white outline-none focus:border-teal-500"
          />


          {/* Job role */}

          <label
            htmlFor="job-role"
            className="mt-5 flex items-center gap-2 text-sm font-medium text-slate-300"
          >
            <BriefcaseBusiness size={16} />
            Job Role (Optional)
          </label>

          <input
            id="job-role"
            type="text"
            value={role}
            maxLength={200}
            onChange={(event) => {
              resetAnalysis()
              setRole(event.target.value)
            }}
            placeholder="e.g. Software Development Intern"
            className="mt-2 w-full rounded-xl border border-slate-700 bg-[#080f1d] px-4 py-3 text-white outline-none focus:border-teal-500"
          />


          {/* Job description */}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">

            <label
              htmlFor="job-description"
              className="flex items-center gap-2 text-sm font-medium text-slate-300"
            >
              <FileText size={16} />
              Job Description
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
            id="job-description"
            value={description}
            maxLength={MAX_LENGTH}
            onChange={(event) => {
              resetAnalysis()
              setDescription(event.target.value)
            }}
            placeholder="Paste the job description, internship offer or recruitment message here..."
            rows={8}
            required
            className="mt-3 w-full resize-y rounded-xl border border-slate-700 bg-[#080f1d] p-4 text-white outline-none focus:border-teal-500"
          />

          <p className="mt-2 text-right text-xs text-slate-500">
            {description.length}/{MAX_LENGTH} characters
          </p>


          {/* Analyze button */}

          <button
            type="submit"
            disabled={!description.trim() || loading}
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
                Investigate Job Offer
              </>
            )}

          </button>


          {/* Error handling */}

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


        {/* Privacy notice */}

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-teal-500/10 bg-teal-500/5 p-4">

          <ShieldCheck
            size={20}
            className="shrink-0 text-teal-400"
          />

          <div>

            <p className="text-sm font-medium text-teal-400">
              Privacy First
            </p>

            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Remove phone numbers, personal email addresses,
              identity documents and banking information before
              submitting a job offer.
            </p>

          </div>

        </div>

      </section>


      {/* Investigation results */}

      <div className="space-y-6">

        {result && (

          <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-5">

            <div className="flex items-center gap-2 text-teal-400">

              <Building2 size={20} />

              <h3 className="font-semibold">
                Recruitment Profile
              </h3>

            </div>

            <p className="mt-4 break-words text-lg font-semibold text-white">
              {result.company || 'Company not provided'}
            </p>

            <p className="mt-1 break-words text-sm text-slate-400">
              {result.role || 'Job role not provided'}
            </p>

            <div className="mt-4 flex items-center gap-2 rounded-lg border border-amber-500/20 bg-amber-500/10 p-3 text-sm text-amber-400">

              <TriangleAlert
                size={17}
                className="shrink-0"
              />

              {result.verification_status}

            </div>

          </section>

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
              Investigating Job Offer
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              Checking recruitment warning signs...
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

export default JobScanner
