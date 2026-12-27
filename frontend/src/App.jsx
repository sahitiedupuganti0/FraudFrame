
import { useState } from 'react'
import { ShieldCheck, Construction } from 'lucide-react'

import Sidebar from './components/Sidebar'
import MessageScanner from './pages/MessageScanner'
import JobScanner from './pages/JobScanner'
import URLScanner from './pages/URLScanner'
import ScreenshotScanner from './pages/ScreenshotScanner'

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

  const [activePage, setActivePage] = useState('message')

  return (

    <div className="min-h-screen flex flex-col md:flex-row bg-[#080f1d]">

      {/* Sidebar navigation */}

      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
      />

      {/* Main investigation workspace */}

      <main className="flex-1 min-w-0 p-6 md:p-8">

        {/* Page header */}

        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">

          <div>

            <p className="text-sm text-teal-400">
              Investigation Workspace
            </p>

            <h2 className="mt-2 text-3xl font-bold text-white">
              {pageTitles[activePage]}
            </h2>

          </div>

          <div className="flex items-center gap-2 rounded-full border border-teal-500/20 bg-teal-500/10 px-4 py-2 text-sm text-teal-400">

            <ShieldCheck size={17} />

            Development Mode

          </div>

        </header>

        {/* Message Scanner */}

        {activePage === 'message' ? (

          <MessageScanner />

        ) : activePage === 'job' ? (

          /* Job Scanner */

          <JobScanner />

        ) : activePage === 'url' ? (

          /* URL Scanner */

          <URLScanner />

        ) : activePage === 'screenshot' ? (

          /* Screenshot Scanner */

          <ScreenshotScanner />

        ) : (

          /* Upcoming investigation modules */

          <section className="mt-8 min-h-[400px] rounded-2xl border border-slate-800 bg-[#111c2d] flex flex-col items-center justify-center p-8 text-center">

            <Construction
              size={48}
              className="mb-5 text-teal-400"
            />

            <h3 className="text-2xl font-semibold text-white">
              {pageTitles[activePage]}
            </h3>

            <p className="mt-3 text-slate-400">
              This workspace is under development.
            </p>

            <p className="mt-2 text-sm text-slate-500">
              ScamShield - Think Before You Trust.
            </p>

          </section>

        )}

      </main>

    </div>

  )

}

export default App
