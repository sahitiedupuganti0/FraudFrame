import { useState } from 'react'
import {
  LayoutDashboard,
  MessageSquare,
  Briefcase,
  Link,
  ScanLine,
  QrCode,
  History,
  BarChart3,
  LockKeyhole,
  Menu,
  X,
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
  const [menuOpen, setMenuOpen] = useState(false)

  function navigateTo(page) {
    onNavigate(page)
    setMenuOpen(false)
  }

  return (
    <aside className="w-full shrink-0 border-b border-slate-800 bg-[#0b1424] lg:flex lg:min-h-screen lg:w-64 lg:flex-col lg:border-b-0 lg:border-r">

      <div className="flex items-center justify-between gap-3 border-b border-slate-800 p-4 lg:p-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="shrink-0 rounded-xl bg-teal-500/10 p-3">
            <svg
              width="28"
              height="28"
              viewBox="0 0 48 48"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-teal-400"
              aria-hidden="true"
            >
              <path d="M6 16V6h10 M32 6h10v10 M42 32v10H32 M16 42H6V32" />
              <path d="m14 23 7 7 14-14" />
            </svg>
          </div>

          <div className="min-w-0">
            <h1 className="text-xl font-bold text-white">
              Fraud<span className="text-teal-400">Frame</span>
            </h1>
            <p className="text-xs text-slate-400">
              Think Before You Trust.
            </p>
          </div>
        </div>

        <button
          type="button"
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
          aria-controls="workspace-navigation"
          onClick={() => setMenuOpen(open => !open)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white lg:hidden"
        >
          {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
        </button>
      </div>

      <nav
        id="workspace-navigation"
        aria-label="Main navigation"
        className={`${menuOpen ? 'block' : 'hidden'} p-3 lg:block lg:flex-1 lg:p-4`}
      >
        <p className="mb-3 px-3 text-xs font-semibold tracking-widest text-slate-500 lg:mb-4">
          WORKSPACE
        </p>

        <div className="grid grid-cols-1 gap-2 min-[480px]:grid-cols-2 lg:grid-cols-1">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => navigateTo(id)}
              aria-current={activePage === id ? 'page' : undefined}
              className={`flex min-h-11 w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                activePage === id
                  ? 'border-teal-500/20 bg-teal-500/10 text-teal-400'
                  : 'border-transparent text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon size={19} className="shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </nav>

      <div className="hidden border-t border-slate-800 p-4 lg:block">
        <div className="rounded-xl bg-slate-800/50 p-4">
          <div className="flex items-center gap-2 text-teal-400">
            <LockKeyhole size={16} aria-hidden="true" />
            <span className="text-sm font-medium">
              Privacy First
            </span>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            Never share passwords, OTPs or sensitive
            personal information.
          </p>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
