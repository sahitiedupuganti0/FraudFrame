import { useState } from 'react'
import { ShieldCheck } from 'lucide-react'

import Sidebar from './components/Sidebar'
import Overview from './pages/Overview'
import MessageScanner from './pages/MessageScanner'
import JobScanner from './pages/JobScanner'
import URLScanner from './pages/URLScanner'
import ScreenshotScanner from './pages/ScreenshotScanner'
import QRScanner from './pages/QRScanner'
import History from './pages/History'
import Analytics from './pages/Analytics'
import ScannerContext from './services/ScannerContext'

const pageTitles = {
  dashboard: 'Overview',
  message: 'Message Scanner',
  job: 'Job Scanner',
  url: 'URL Scanner',
  screenshot: 'Screenshot Scanner',
  qr: 'QR Scanner',
  history: 'Investigation History',
  analytics: 'Analytics',
}

function App() {
  const [activePage, setActivePage] = useState('dashboard')

  return (
    <ScannerContext.Provider value={activePage}>
      <div className="min-h-screen flex flex-col lg:flex-row bg-[#080f1d]">

        <Sidebar
          activePage={activePage}
          onNavigate={setActivePage}
        />

        <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-8">
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5 md:pb-6">
            <div className="min-w-0">
              <p className="text-sm text-teal-400">
                Investigation Workspace
              </p>
              <h2 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
                {pageTitles[activePage]}
              </h2>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-teal-500/20 bg-teal-500/10 px-3 py-2 text-xs text-teal-400 sm:px-4 sm:text-sm">
              <ShieldCheck size={17} className="shrink-0" aria-hidden="true" />
              Explainable analysis
            </div>
          </header>

          {activePage === 'message' ? (
            <MessageScanner />
          ) : activePage === 'job' ? (
            <JobScanner />
          ) : activePage === 'url' ? (
            <URLScanner />
          ) : activePage === 'screenshot' ? (
            <ScreenshotScanner />
          ) : activePage === 'qr' ? (
            <QRScanner />
          ) : activePage === 'history' ? (
            <History />
          ) : activePage === 'analytics' ? (
            <Analytics />
          ) : (
            <Overview onNavigate={setActivePage} />
          )}

        </main>
      </div>
    </ScannerContext.Provider>
  )
}

export default App
