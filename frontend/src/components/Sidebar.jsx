import {
  ShieldCheck,
  LayoutDashboard,
  MessageSquare,
  Briefcase,
  Link,
  ScanLine,
  QrCode,
  History,
  BarChart3,
  LockKeyhole,
} from 'lucide-react'

const navigation = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'message', label: 'Message Scanner', icon: MessageSquare },
  { id: 'job', label: 'Job Scanner', icon: Briefcase },
  { id: 'url', label: 'URL Scanner', icon: Link },
  { id: 'screenshot', label: 'Screenshot Scanner', icon: ScanLine },
  { id: 'qr', label: 'QR Scanner', icon: QrCode },
  { id: 'history', label: 'History', icon: History },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
]

function Sidebar({ activePage, onNavigate }) {
  return (
    <aside className="w-full md:w-64 md:min-h-screen shrink-0 border-r border-slate-800 bg-[#0b1424] flex flex-col">

      {/* Brand */}
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-teal-500/10 p-3">
            <ShieldCheck size={28} className="text-teal-400" />
          </div>

          <div>
            <h1 className="text-xl font-bold text-white">
              Scam<span className="text-teal-400">Shield</span>
            </h1>
            <p className="text-xs text-slate-400">
              Think Before You Trust.
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav aria-label="Main navigation" className="flex-1 p-4">
        <p className="px-3 mb-4 text-xs font-semibold tracking-widest text-slate-500">
          WORKSPACE
        </p>

        <div className="space-y-2">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              aria-current={activePage === id ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-left transition-colors ${
                activePage === id
                  ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white border border-transparent'
              }`}
            >
              <Icon size={19} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-800">
        <div className="rounded-xl bg-slate-800/50 p-4">
          <div className="flex items-center gap-2 text-teal-400">
            <LockKeyhole size={16} />
            <span className="text-sm font-medium">
              Privacy First
            </span>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            Never share passwords, OTPs or sensitive
            personal information.
          </p>
        </div>

        <p className="mt-4 text-center text-xs text-slate-500">
          ScamShield v0.1.0
        </p>
      </div>

    </aside>
  )
}

export default Sidebar