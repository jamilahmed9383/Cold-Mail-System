import { Routes, Route, NavLink } from 'react-router-dom'
import CreateCampaign from './pages/CreateCampaign'
import Dashboard from './pages/Dashboard'
import EmailLogs from './pages/EmailLogs'

export default function App() {
  const linkClass = ({ isActive }) =>
    `px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-100'
    }`

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg font-semibold">📧 Cold Email System</span>
          </div>
          <nav className="flex gap-1">
            <NavLink to="/" end className={linkClass}>New campaign</NavLink>
            <NavLink to="/dashboard" className={linkClass}>Dashboard</NavLink>
            <NavLink to="/logs" className={linkClass}>Email logs</NavLink>
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        <Routes>
          <Route path="/" element={<CreateCampaign />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/logs" element={<EmailLogs />} />
        </Routes>
      </main>
    </div>
  )
}
