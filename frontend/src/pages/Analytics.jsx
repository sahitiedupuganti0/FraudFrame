
import { useState, useEffect } from 'react'

import {
  BarChart3,
  Database,
  Activity,
  ShieldAlert,
  ShieldCheck,
  TriangleAlert,
  RefreshCw,
  LoaderCircle,
  MessageSquare,
  BriefcaseBusiness,
  Link,
  Image,
  QrCode,
  Clock,
} from 'lucide-react'

import {
  getInvestigationAnalytics,
} from '../services/historyApi'


const scanners = [
  { key: 'message', label: 'Message', icon: MessageSquare },
  { key: 'job', label: 'Job', icon: BriefcaseBusiness },
  { key: 'url', label: 'URL', icon: Link },
  { key: 'screenshot', label: 'Screenshot', icon: Image },
  { key: 'qr', label: 'QR', icon: QrCode },
]


const riskConfig = [
  {
    key: 'high',
    label: 'High Risk',
    color: '#ef4444',
    text: 'text-red-400',
  },
  {
    key: 'medium',
    label: 'Medium Risk',
    color: '#f59e0b',
    text: 'text-amber-400',
  },
  {
    key: 'low',
    label: 'Low Risk',
    color: '#10b981',
    text: 'text-emerald-400',
  },
]


function percentage(value, total) {
  return total > 0
    ? Math.round((value / total) * 100)
    : 0
}


function StatCard({
  label,
  value,
  icon: Icon,
  color = 'text-teal-400',
}) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-5">

      <div className="flex items-center justify-between gap-3">

        <p className="text-sm text-slate-400">
          {label}
        </p>

        <Icon size={22} className={color} />

      </div>

      <p className={`mt-4 text-3xl font-bold ${color}`}>
        {value}
      </p>

    </section>
  )
}


function RiskDistribution({ distribution, total }) {

  const high = percentage(distribution.high, total)

  const mediumEnd = total > 0
    ? ((distribution.high + distribution.medium) / total) * 100
    : 0

  const highEnd = total > 0
    ? (distribution.high / total) * 100
    : 0

  const background = total > 0
    ? `conic-gradient(
        #ef4444 0% ${highEnd}%,
        #f59e0b ${highEnd}% ${mediumEnd}%,
        #10b981 ${mediumEnd}% 100%
      )`
    : '#334155'

  return (
    <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-6">

      <h3 className="text-lg font-semibold text-white">
        Risk Distribution
      </h3>

      <p className="mt-1 text-sm text-slate-400">
        Risk levels across saved investigations.
      </p>

      <div className="mt-8 flex flex-col items-center gap-8 sm:flex-row">

        <div
          className="flex h-44 w-44 shrink-0 items-center justify-center rounded-full"
          style={{ background }}
          role="img"
          aria-label={`Risk distribution: ${high}% high risk`}
        >

          <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-[#111c2d]">

            <p className="text-3xl font-bold text-white">
              {total}
            </p>

            <p className="text-xs text-slate-400">
              Investigations
            </p>

          </div>

        </div>

        <div className="w-full space-y-5">

          {riskConfig.map((risk) => (

            <div
              key={risk.key}
              className="flex items-center justify-between gap-3"
            >

              <div className="flex items-center gap-2">

                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: risk.color }}
                />

                <span className="text-sm text-slate-300">
                  {risk.label}
                </span>

              </div>

              <span className={`text-sm font-semibold ${risk.text}`}>

                {distribution[risk.key]} (
                {percentage(distribution[risk.key], total)}%)

              </span>

            </div>

          ))}

        </div>

      </div>

    </section>
  )
}


function ScannerDistribution({ distribution, total }) {

  return (
    <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-6">

      <h3 className="text-lg font-semibold text-white">
        Scanner Usage
      </h3>

      <p className="mt-1 text-sm text-slate-400">
        Saved investigations by scanner type.
      </p>

      <div className="mt-6 space-y-5">

        {scanners.map(({ key, label, icon: Icon }) => {

          const count = distribution[key] ?? 0

          const share = total > 0
            ? (count / total) * 100
            : 0

          return (

            <div key={key}>

              <div className="mb-2 flex items-center justify-between gap-3">

                <div className="flex items-center gap-2">

                  <Icon size={17} className="text-teal-400" />

                  <span className="text-sm text-slate-300">
                    {label}
                  </span>

                </div>

                <span className="text-xs text-slate-400">
                  {count} ({percentage(count, total)}%)
                </span>

              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-slate-800">

                <div
                  className="h-full rounded-full bg-teal-500 transition-all duration-500"
                  style={{ width: `${share}%` }}
                />

              </div>

            </div>

          )
        })}

      </div>

    </section>
  )
}


function RecentInvestigations({ records }) {

  return (
    <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-6">

      <div className="flex items-center gap-3">

        <Clock size={22} className="text-teal-400" />

        <h3 className="text-lg font-semibold text-white">
          Recent Investigations
        </h3>

      </div>

      {records.length === 0 ? (

        <p className="mt-6 text-sm text-slate-400">
          No saved investigations yet.
        </p>

      ) : (

        <div className="mt-5 divide-y divide-slate-800">

          {records.map((record) => {

            const scanner = scanners.find(
              (item) => item.key === record.scanner_type,
            )

            const Icon = scanner?.icon || Database

            const risk = riskConfig.find(
              (item) => item.key === record.risk_level,
            )

            return (

              <div
                key={record.id}
                className="flex flex-wrap items-center justify-between gap-4 py-4"
              >

                <div className="flex items-center gap-3">

                  <Icon size={21} className="text-teal-400" />

                  <div>

                    <p className="text-sm font-medium text-white">
                      {scanner?.label || 'Unknown'} Scanner
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {new Date(record.created_at).toLocaleString()}
                    </p>

                  </div>

                </div>

                <div className="text-right">

                  <p className="font-semibold text-white">
                    {record.risk_score}/100
                  </p>

                  <p className={`text-xs ${risk?.text || 'text-slate-400'}`}>
                    {risk?.label || 'Unknown Risk'}
                  </p>

                </div>

              </div>

            )
          })}

        </div>

      )}

    </section>
  )
}


function Analytics() {

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)


  useEffect(() => {

    const controller = new AbortController()

    async function loadAnalytics() {

      setLoading(true)
      setError('')

      try {

        const response = await getInvestigationAnalytics(
          controller.signal,
        )

        if (controller.signal.aborted) {
          return
        }

        if (
          !Number.isInteger(response.total_investigations) ||
          response.total_investigations < 0 ||
          !response.risk_distribution ||
          !response.scanner_distribution ||
          !Array.isArray(response.recent_investigations)
        ) {
          throw new Error('Invalid analytics response.')
        }

        setData(response)

      } catch (err) {

        if (!controller.signal.aborted) {

          setData(null)

          setError(
            err instanceof TypeError
              ? 'Unable to connect to the analytics service.'
              : err.message,
          )

        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false)
        }

      }
    }

    loadAnalytics()

    return () => controller.abort()

  }, [refreshKey])


  function refresh() {
    setRefreshKey((value) => value + 1)
  }


  return (
    <div className="mt-8 space-y-6">

      <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-6">

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div className="flex items-center gap-3">

            <BarChart3 size={28} className="text-teal-400" />

            <div>

              <h3 className="text-xl font-semibold text-white">
                Investigation Analytics
              </h3>

              <p className="mt-1 text-sm text-slate-400">
                Understand patterns in your saved investigations.
              </p>

            </div>

          </div>

          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"
          >

            <RefreshCw
              size={17}
              className={loading ? 'animate-spin' : ''}
            />

            Refresh

          </button>

        </div>

      </section>


      {loading ? (

        <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-12 text-center">

          <LoaderCircle
            size={36}
            className="mx-auto animate-spin text-teal-400"
          />

          <p className="mt-4 text-sm text-slate-400">
            Loading analytics...
          </p>

        </section>

      ) : error ? (

        <section
          role="alert"
          className="rounded-2xl border border-red-500/20 bg-red-500/10 p-6"
        >

          <div className="flex items-center gap-3 text-red-400">

            <TriangleAlert size={22} />

            <p>{error}</p>

          </div>

          <button
            type="button"
            onClick={refresh}
            className="mt-4 rounded-xl bg-teal-500 px-4 py-2 text-sm font-semibold text-slate-950"
          >
            Try Again
          </button>

        </section>

      ) : data && (

        <>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

            <StatCard
              label="Total Investigations"
              value={data.total_investigations}
              icon={Database}
            />

            <StatCard
              label="Average Risk Score"
              value={
                data.average_risk_score === null
                  ? 'N/A'
                  : `${data.average_risk_score}/100`
              }
              icon={Activity}
            />

            <StatCard
              label="High Risk"
              value={data.risk_distribution.high}
              icon={ShieldAlert}
              color="text-red-400"
            />

            <StatCard
              label="Medium Risk"
              value={data.risk_distribution.medium}
              icon={TriangleAlert}
              color="text-amber-400"
            />

            <StatCard
              label="Low Risk"
              value={data.risk_distribution.low}
              icon={ShieldCheck}
              color="text-emerald-400"
            />

            <StatCard
              label="High Risk Share"
              value={
                data.total_investigations === 0
                  ? 'N/A'
                  : `${percentage(
                      data.risk_distribution.high,
                      data.total_investigations,
                    )}%`
              }
              icon={BarChart3}
              color="text-red-400"
            />

          </div>


          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

            <RiskDistribution
              distribution={data.risk_distribution}
              total={data.total_investigations}
            />

            <ScannerDistribution
              distribution={data.scanner_distribution}
              total={data.total_investigations}
            />

          </div>


          <RecentInvestigations
            records={data.recent_investigations}
          />


          <section className="flex items-start gap-3 rounded-2xl border border-teal-500/20 bg-teal-500/5 p-5">

            <ShieldCheck
              size={23}
              className="shrink-0 text-teal-400"
            />

            <div>

              <h3 className="font-semibold text-white">
                Understanding These Statistics
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-slate-400">

                These statistics represent only investigation
                summaries saved using this browser's history
                token. They are not global scam statistics,
                confirmed fraud counts, or measurements of
                detection accuracy.

                Risk scores are heuristic indicators and
                saved scores are submitted by the client.

              </p>

            </div>

          </section>

        </>

      )}

    </div>
  )
}

export default Analytics
