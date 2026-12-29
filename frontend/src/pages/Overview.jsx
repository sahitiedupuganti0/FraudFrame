
import {
  ShieldCheck,
  ShieldAlert,
  MessageSquare,
  BriefcaseBusiness,
  Link,
  Image,
  QrCode,
  History,
  BarChart3,
  ArrowRight,
  LockKeyhole,
  ScanSearch,
  Eye,
  Database,
} from 'lucide-react'


const features = [
  {
    id: 'message',
    title: 'Message Scanner',
    description: 'Investigate suspicious SMS, WhatsApp messages and fraud-related instructions.',
    icon: MessageSquare,
  },
  {
    id: 'job',
    title: 'Job Scanner',
    description: 'Identify suspicious recruitment fees, fake internships and employment warning signs.',
    icon: BriefcaseBusiness,
  },
  {
    id: 'url',
    title: 'URL Scanner',
    description: 'Inspect website addresses for structural phishing indicators without visiting them.',
    icon: Link,
  },
  {
    id: 'screenshot',
    title: 'Screenshot Scanner',
    description: 'Extract text from screenshots locally and investigate the reviewed content.',
    icon: Image,
  },
  {
    id: 'qr',
    title: 'QR Scanner',
    description: 'Decode QR codes, inspect suspicious links and review UPI payment details.',
    icon: QrCode,
  },
  {
    id: 'history',
    title: 'Investigation History',
    description: 'View, filter and manage your explicitly saved investigation summaries.',
    icon: History,
  },
  {
    id: 'analytics',
    title: 'Analytics',
    description: 'Explore risk distributions and scanner usage across your saved investigations.',
    icon: BarChart3,
  },
]


const workflow = [
  {
    number: '01',
    title: 'Submit',
    description: 'Choose a scanner and provide suspicious content.',
    icon: ScanSearch,
  },
  {
    number: '02',
    title: 'Investigate',
    description: 'Inspect detected warning signs and risk indicators.',
    icon: Eye,
  },
  {
    number: '03',
    title: 'Take Action',
    description: 'Follow safety recommendations and optionally save a summary.',
    icon: ShieldCheck,
  },
]


function Overview({ onNavigate }) {

  return (

    <div className="mt-8 space-y-8">

      {/* Hero */}

      <section className="relative overflow-hidden rounded-3xl border border-teal-500/20 bg-gradient-to-br from-[#102b35] via-[#111c2d] to-[#080f1d] p-7 md:p-10">

        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-teal-500/10 blur-3xl" />

        <div className="relative">

          <div className="inline-flex items-center gap-2 rounded-full border border-teal-500/20 bg-teal-500/10 px-3 py-2 text-xs font-medium text-teal-400">

            <ShieldCheck size={16} />

            Explainable Fraud Investigation

          </div>

          <h1 className="mt-6 text-4xl font-bold tracking-tight text-white md:text-5xl">

            Think Before
            <span className="text-teal-400"> You Trust.</span>

          </h1>

          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-slate-300 md:text-base">

            FraudFrame helps students, job seekers and
            everyday users investigate suspicious digital
            content, understand fraud warning signs and
            make safer decisions.

          </p>

          <button
            type="button"
            onClick={() => onNavigate('message')}
            className="mt-7 inline-flex items-center gap-3 rounded-xl bg-teal-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-teal-400"
          >

            Start Investigation

            <ArrowRight size={19} />

          </button>

        </div>

      </section>


      {/* Feature summary */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-5">

          <ScanSearch size={25} className="text-teal-400" />

          <p className="mt-4 text-3xl font-bold text-white">
            5
          </p>

          <p className="mt-1 text-sm text-slate-400">
            Investigation Tools
          </p>

        </section>

        <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-5">

          <Eye size={25} className="text-teal-400" />

          <p className="mt-4 text-xl font-bold text-white">
            Explainable
          </p>

          <p className="mt-1 text-sm text-slate-400">
            Evidence-based Risk Indicators
          </p>

        </section>

        <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-5">

          <LockKeyhole size={25} className="text-teal-400" />

          <p className="mt-4 text-xl font-bold text-white">
            Privacy-focused
          </p>

          <p className="mt-1 text-sm text-slate-400">
            Optional Summary Storage
          </p>

        </section>

      </div>


      {/* Investigation tools */}

      <section>

        <h2 className="text-2xl font-bold text-white">
          Investigation Workspace
        </h2>

        <p className="mt-2 text-sm text-slate-400">
          Select a tool to begin your investigation.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">

          {features.map(({ id, title, description, icon: Icon }) => (

            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              className="group rounded-2xl border border-slate-800 bg-[#111c2d] p-6 text-left transition hover:border-teal-500/50 hover:bg-[#142337]"
            >

              <div className="flex items-center justify-between gap-3">

                <div className="rounded-xl bg-teal-500/10 p-3">

                  <Icon size={25} className="text-teal-400" />

                </div>

                <ArrowRight
                  size={20}
                  className="text-slate-500 transition group-hover:translate-x-1 group-hover:text-teal-400"
                />

              </div>

              <h3 className="mt-5 font-semibold text-white">
                {title}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {description}
              </p>

            </button>

          ))}

        </div>

      </section>


      {/* Workflow */}

      <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-6">

        <h2 className="text-xl font-semibold text-white">
          How FraudFrame Works
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">

          {workflow.map(({ number, title, description, icon: Icon }) => (

            <div
              key={number}
              className="rounded-xl border border-slate-800 bg-[#080f1d] p-5"
            >

              <div className="flex items-center justify-between">

                <Icon size={25} className="text-teal-400" />

                <span className="text-xl font-bold text-slate-600">
                  {number}
                </span>

              </div>

              <h3 className="mt-4 font-semibold text-white">
                {title}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {description}
              </p>

            </div>

          ))}

        </div>

      </section>


      {/* Privacy */}

      <section className="rounded-2xl border border-slate-800 bg-[#111c2d] p-6">

        <div className="flex items-start gap-3">

          <Database
            size={25}
            className="shrink-0 text-teal-400"
          />

          <div>

            <h3 className="font-semibold text-white">
              Privacy and Data Handling
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-slate-400">

              Screenshot OCR and QR decoding are performed
              in your browser. OCR engine assets may be
              downloaded when required.

              Message, job and URL analysis use the backend.

              Only investigation summaries are stored
              when you explicitly choose to save them.
              UPI payment inspection remains local.

            </p>

          </div>

        </div>

      </section>


      {/* Limitations */}

      <section className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-6">

        <div className="flex items-start gap-3">

          <ShieldAlert
            size={25}
            className="shrink-0 text-amber-400"
          />

          <div>

            <h3 className="font-semibold text-amber-400">
              Important Safety Notice
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-slate-400">

              FraudFrame uses heuristic detection rules.
              Results are warning indicators, not proof
              that content is fraudulent or legitimate.

              Always verify employers, payment recipients
              and sensitive requests independently.

            </p>

            <p className="mt-3 text-sm text-slate-300">

              For suspected financial cyber fraud in India,
              contact 1930 or visit{' '}

              <a
                href="https://cybercrime.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-teal-400 underline"
              >
                cybercrime.gov.in
              </a>

              .

            </p>

          </div>

        </div>

      </section>


      <footer className="border-t border-slate-800 py-5 text-center text-xs text-slate-500">

        FraudFrame — Think Before You Trust.

      </footer>

    </div>

  )
}

export default Overview
