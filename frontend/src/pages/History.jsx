
import {
  useState,
  useEffect,
  useRef,
} from 'react'

import {
  History as HistoryIcon,
  Database,
  ShieldCheck,
  Trash2,
  RefreshCw,
  Filter,
  LoaderCircle,
  TriangleAlert,
  MessageSquare,
  BriefcaseBusiness,
  Link,
  Image,
  QrCode,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

import {
  getInvestigationHistory,
  deleteInvestigation,
  clearInvestigationHistory,
} from '../services/historyApi'


const PAGE_SIZE = 10


const scannerConfig = {
  message: {
    label: 'Message Scanner',
    icon: MessageSquare,
  },

  job: {
    label: 'Job Scanner',
    icon: BriefcaseBusiness,
  },

  url: {
    label: 'URL Scanner',
    icon: Link,
  },

  screenshot: {
    label: 'Screenshot Scanner',
    icon: Image,
  },

  qr: {
    label: 'QR Scanner',
    icon: QrCode,
  },
}


const riskStyles = {
  high: 'border-red-500/20 bg-red-500/10 text-red-400',

  medium: 'border-amber-500/20 bg-amber-500/10 text-amber-400',

  low: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400',
}


function formatDate(value) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Unknown date'
  }

  return date.toLocaleString()
}


function History() {

  const [records, setRecords] = useState([])
  const [total, setTotal] = useState(0)

  const [scannerType, setScannerType] = useState('')
  const [riskLevel, setRiskLevel] = useState('')

  const [page, setPage] = useState(0)
  const [refreshKey, setRefreshKey] = useState(0)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')

  const [deleting, setDeleting] = useState(null)
  const [clearing, setClearing] = useState(false)

  const actionRef = useRef(null)

  const busy = deleting !== null || clearing


  // Cancel pending mutation requests on unmount

  useEffect(() => {
    return () => {
      actionRef.current?.abort()
      actionRef.current = null
    }
  }, [])


  // Load saved investigations

  useEffect(() => {

    const controller = new AbortController()

    async function loadHistory() {

      setLoading(true)
      setError('')

      try {

        const data = await getInvestigationHistory(
          {
            scannerType,
            riskLevel,
            limit: PAGE_SIZE,
            offset: page * PAGE_SIZE,
          },
          controller.signal,
        )

        if (controller.signal.aborted) {
          return
        }

        if (
          !Array.isArray(data.records) ||
          !Number.isInteger(data.total) ||
          data.total < 0
        ) {
          throw new Error('Invalid history response.')
        }

        setRecords(data.records)
        setTotal(data.total)

        const lastPage = Math.max(
          0,
          Math.ceil(data.total / PAGE_SIZE) - 1,
        )

        if (page > lastPage) {
          setPage(lastPage)
        }

      } catch (err) {

        if (!controller.signal.aborted) {

          setRecords([])
          setTotal(0)

          setError(
            err instanceof TypeError
              ? 'Unable to connect to the history service.'
              : err.message,
          )

        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false)
        }

      }
    }

    loadHistory()

    return () => controller.abort()

  }, [
    scannerType,
    riskLevel,
    page,
    refreshKey,
  ])


  function refreshHistory() {
    setRefreshKey((previous) => previous + 1)
  }


  function handleScannerChange(event) {
    setScannerType(event.target.value)
    setPage(0)
    setNotice('')
    setActionError('')
  }


  function handleRiskChange(event) {
    setRiskLevel(event.target.value)
    setPage(0)
    setNotice('')
    setActionError('')
  }


  function resetFilters() {
    setScannerType('')
    setRiskLevel('')
    setPage(0)
    setNotice('')
    setActionError('')
  }


  async function handleDelete(id) {

    if (actionRef.current || loading) {
      return
    }

    const confirmed = window.confirm(
      'Delete this investigation? This action cannot be undone.',
    )

    if (!confirmed) {
      return
    }

    const controller = new AbortController()

    actionRef.current = controller

    setDeleting(id)
    setActionError('')
    setNotice('')

    try {

      await deleteInvestigation(
        id,
        controller.signal,
      )

      if (actionRef.current === controller) {

        setNotice('Investigation deleted successfully.')

        refreshHistory()

      }

    } catch (err) {

      if (
        err.name !== 'AbortError' &&
        actionRef.current === controller
      ) {
        setActionError(err.message)
      }

    } finally {

      if (actionRef.current === controller) {

        actionRef.current = null

        setDeleting(null)

      }
    }
  }


  async function handleClearHistory() {

    if (actionRef.current || loading) {
      return
    }

    const confirmed = window.confirm(
      'Delete ALL saved investigations associated with this browser, including records outside the current filters? This cannot be undone.',
    )

    if (!confirmed) {
      return
    }

    const controller = new AbortController()

    actionRef.current = controller

    setClearing(true)
    setActionError('')
    setNotice('')

    try {

      const data = await clearInvestigationHistory(
        controller.signal,
      )

      if (actionRef.current === controller) {

        setNotice(
          `${data.deleted_count} investigation(s) deleted.`,
        )

        setPage(0)

        refreshHistory()

      }

    } catch (err) {

      if (
        err.name !== 'AbortError' &&
        actionRef.current === controller
      ) {
        setActionError(err.message)
      }

    } finally {

      if (actionRef.current === controller) {

        actionRef.current = null

        setClearing(false)

      }
    }
  }


  const firstRecord =
    total === 0
      ? 0
      : page * PAGE_SIZE + 1

  const lastRecord = Math.min(
    (page + 1) * PAGE_SIZE,
    total,
  )


  return (

    <div className="mt-8 space-y-6">

      {/* Header */}

      <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-6">

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div className="flex items-center gap-3">

            <HistoryIcon
              size={28}
              className="text-teal-400"
            />

            <div>

              <h3 className="text-xl font-semibold text-white">
                Saved Investigations
              </h3>

              <p className="mt-1 text-sm text-slate-400">
                View and manage your investigation summaries.
              </p>

            </div>

          </div>


          <button
            type="button"
            onClick={refreshHistory}
            disabled={loading || busy}
            className="flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
          >

            <RefreshCw
              size={17}
              className={loading ? 'animate-spin' : ''}
            />

            Refresh

          </button>

        </div>

      </section>


      {/* Summary cards */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

        <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-6">

          <p className="text-sm text-slate-400">
            Matching Investigations
          </p>

          <p className="mt-2 text-3xl font-bold text-teal-400">
            {loading || error ? '--' : total}
          </p>

        </section>


        <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-6">

          <p className="text-sm text-slate-400">
            Storage
          </p>

          <div className="mt-3 flex items-center gap-2 text-lg font-semibold text-white">

            <Database
              size={22}
              className="text-teal-400"
            />

            SQLite Database

          </div>

        </section>

      </div>


      {/* Filters */}

      <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-6">

        <div className="mb-4 flex items-center gap-2">

          <Filter
            size={20}
            className="text-teal-400"
          />

          <h3 className="font-semibold text-white">
            Filter Investigations
          </h3>

        </div>


        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

          <div>

            <label
              htmlFor="scanner-filter"
              className="mb-2 block text-sm text-slate-400"
            >
              Scanner Type
            </label>

            <select
              id="scanner-filter"
              value={scannerType}
              onChange={handleScannerChange}
              disabled={busy}
              className="w-full rounded-xl border border-slate-700 bg-[#080f1d] p-3 text-sm text-white outline-none focus:border-teal-500"
            >

              <option value="">
                All Scanners
              </option>

              {Object.entries(scannerConfig).map(
                ([value, config]) => (
                  <option
                    key={value}
                    value={value}
                  >
                    {config.label}
                  </option>
                ),
              )}

            </select>

          </div>


          <div>

            <label
              htmlFor="risk-filter"
              className="mb-2 block text-sm text-slate-400"
            >
              Risk Level
            </label>

            <select
              id="risk-filter"
              value={riskLevel}
              onChange={handleRiskChange}
              disabled={busy}
              className="w-full rounded-xl border border-slate-700 bg-[#080f1d] p-3 text-sm text-white outline-none focus:border-teal-500"
            >

              <option value="">All Risk Levels</option>
              <option value="high">High Risk</option>
              <option value="medium">Medium Risk</option>
              <option value="low">Low Risk</option>

            </select>

          </div>


          <div className="flex items-end">

            <button
              type="button"
              onClick={resetFilters}
              disabled={busy}
              className="w-full rounded-xl border border-slate-700 p-3 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
            >
              Reset Filters
            </button>

          </div>

        </div>

      </section>


      {/* Status messages */}

      {notice && (
        <div
          role="status"
          className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400"
        >
          {notice}
        </div>
      )}


      {(error || actionError) && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
        >

          <TriangleAlert
            size={20}
            className="shrink-0"
          />

          <p>{error || actionError}</p>

        </div>
      )}


      {/* History records */}

      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#111c2d]">

        {loading ? (

          <div className="p-12 text-center">

            <LoaderCircle
              size={36}
              className="mx-auto animate-spin text-teal-400"
            />

            <p className="mt-4 text-sm text-slate-400">
              Loading investigation history...
            </p>

          </div>

        ) : error ? (

          <div className="p-10 text-center">

            <p className="text-slate-400">
              History could not be loaded.
            </p>

            <button
              type="button"
              onClick={refreshHistory}
              className="mt-4 rounded-xl bg-teal-500 px-5 py-2 text-sm font-semibold text-slate-950"
            >
              Try Again
            </button>

          </div>

        ) : records.length === 0 ? (

          <div className="p-12 text-center">

            <HistoryIcon
              size={48}
              className="mx-auto text-slate-600"
            />

            <h3 className="mt-4 font-semibold text-white">
              No investigations found
            </h3>

            <p className="mt-2 text-sm text-slate-400">

              {scannerType || riskLevel
                ? 'Try changing your filters.'
                : 'Save an investigation from any supported scanner to see it here.'}

            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-left text-sm">

              <thead className="border-b border-slate-800 bg-[#080f1d] text-slate-400">

                <tr>

                  <th className="p-4 font-medium">
                    Scanner
                  </th>

                  <th className="p-4 font-medium">
                    Score
                  </th>

                  <th className="p-4 font-medium">
                    Risk Level
                  </th>

                  <th className="p-4 font-medium">
                    Saved At
                  </th>

                  <th className="p-4 font-medium">
                    Action
                  </th>

                </tr>

              </thead>


              <tbody>

                {records.map((record) => {

                  const config =
                    scannerConfig[record.scanner_type]

                  const ScannerIcon =
                    config?.icon || HistoryIcon

                  return (

                    <tr
                      key={record.id}
                      className="border-b border-slate-800 last:border-0 hover:bg-slate-800/30"
                    >

                      <td className="whitespace-nowrap p-4">

                        <div className="flex items-center gap-3">

                          <ScannerIcon
                            size={20}
                            className="text-teal-400"
                          />

                          <span className="font-medium text-white">
                            {config?.label || 'Unknown Scanner'}
                          </span>

                        </div>

                      </td>


                      <td className="whitespace-nowrap p-4 font-semibold text-white">

                        {record.risk_score}/100

                      </td>


                      <td className="whitespace-nowrap p-4">

                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-medium capitalize ${
                            riskStyles[record.risk_level] ||
                            'border-slate-700 text-slate-400'
                          }`}
                        >

                          {record.risk_level} Risk

                        </span>

                      </td>


                      <td className="whitespace-nowrap p-4 text-slate-400">

                        {formatDate(record.created_at)}

                      </td>


                      <td className="p-4">

                        <button
                          type="button"
                          onClick={() => handleDelete(record.id)}
                          disabled={busy}
                          aria-label={`Delete investigation ${record.id}`}
                          title="Delete investigation"
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                        >

                          {deleting === record.id ? (

                            <LoaderCircle
                              size={18}
                              className="animate-spin"
                            />

                          ) : (

                            <Trash2 size={18} />

                          )}

                        </button>

                      </td>

                    </tr>

                  )
                })}

              </tbody>

            </table>

          </div>

        )}


        {/* Pagination */}

        {!loading && !error && total > 0 && (

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 p-4">

            <p className="text-xs text-slate-400">

              Showing {firstRecord}–{lastRecord} of {total}

            </p>


            <div className="flex items-center gap-3">

              <button
                type="button"
                aria-label="Previous page"
                disabled={page === 0 || busy}
                onClick={() => setPage((value) => value - 1)}
                className="rounded-lg border border-slate-700 p-2 text-slate-300 disabled:opacity-30"
              >

                <ChevronLeft size={18} />

              </button>


              <span className="text-sm text-slate-300">

                Page {page + 1}

              </span>


              <button
                type="button"
                aria-label="Next page"
                disabled={lastRecord >= total || busy}
                onClick={() => setPage((value) => value + 1)}
                className="rounded-lg border border-slate-700 p-2 text-slate-300 disabled:opacity-30"
              >

                <ChevronRight size={18} />

              </button>

            </div>

          </div>

        )}

      </section>


      {/* Privacy and deletion controls */}

      <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-6">

        <div className="flex items-start gap-3">

          <ShieldCheck
            size={23}
            className="shrink-0 text-teal-400"
          />

          <div>

            <h3 className="font-semibold text-white">
              Privacy and Data Control
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-slate-400">

              Only scanner types, risk scores, risk levels
              and timestamps are stored in saved summaries.
              Original content and payment details are
              not included.

            </p>

            <p className="mt-2 text-xs leading-relaxed text-slate-500">

              History access is linked to this browser's
              stored token. Clearing browser storage can
              remove your ability to access saved records.

            </p>

          </div>

        </div>


        <button
          type="button"
          onClick={handleClearHistory}
          disabled={loading || busy || Boolean(error)}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
        >

          {clearing ? (

            <LoaderCircle
              size={18}
              className="animate-spin"
            />

          ) : (

            <Trash2 size={18} />

          )}

          {clearing
            ? 'Deleting History...'
            : 'Clear All History'}

        </button>

      </section>

    </div>

  )
}

export default History
