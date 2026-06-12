import { useState, useEffect } from 'react'
import { campaignAPI, emailAPI } from '../api'

const STATUS_BADGE = {
  draft:     'bg-gray-100 text-gray-700',
  running:   'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
  failed:    'bg-red-100 text-red-700',
  paused:    'bg-yellow-100 text-yellow-700',
}

export default function Dashboard() {
  const [campaigns, setCampaigns] = useState([])
  const [stats, setStats] = useState({ sent: 0, opened: 0, failed: 0, pending: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [cRes, sRes] = await Promise.all([campaignAPI.list(), emailAPI.stats()])
        setCampaigns(cRes.data)
        setStats(sRes.data)
      } catch (e) {
        console.error(e)
      } finally { setLoading(false) }
    }
    load()
    const t = setInterval(load, 8000)
    return () => clearInterval(t)
  }, [])

  const totalCampaigns = campaigns.length
  const totalSent = stats.sent || 0
  const totalOpened = stats.opened || 0
  const openRate = totalSent > 0 ? Math.round((totalOpened / totalSent) * 100) : 0

  if (loading) return <div className="text-sm text-gray-400 py-12 text-center">Loading dashboard...</div>

  return (
    <div>
      {/* Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Campaigns', value: totalCampaigns },
          { label: 'Emails sent', value: totalSent },
          { label: 'Opened', value: totalOpened },
          { label: 'Open rate', value: openRate + '%' },
        ].map(m => (
          <div key={m.label} className="bg-white rounded-xl border border-gray-200 p-5">
            <p className="text-xs text-gray-500">{m.label}</p>
            <p className="text-2xl font-semibold mt-1">{m.value}</p>
          </div>
        ))}
      </div>

      {/* Campaign list */}
      <h2 className="text-base font-semibold mb-4">Campaigns</h2>
      {campaigns.length === 0
        ? <Empty text="No campaigns yet. Create one on the New campaign page." />
        : <div className="space-y-3">
            {campaigns.map(c => <CampaignCard key={c._id} c={c} />)}
          </div>
      }
    </div>
  )
}

function CampaignCard({ c }) {
  const pct = c.totalBusinesses > 0 ? Math.round((c.sentCount / c.totalBusinesses) * 100) : 0
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="font-medium text-sm">{c.name}</p>
          <p className="text-xs text-gray-400 mt-0.5">by {c.senderName} · {new Date(c.createdAt).toLocaleString()}</p>
        </div>
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_BADGE[c.status] || STATUS_BADGE.draft}`}>{c.status}</span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-1.5 mb-3">
        <div className="bg-gray-900 h-1.5 rounded-full transition-all" style={{ width: pct + '%' }} />
      </div>
      <div className="flex gap-4 text-xs text-gray-500">
        <span>✉️ {c.sentCount} sent</span>
        <span>👁 {c.openedCount} opened</span>
        <span>❌ {c.failedCount} failed</span>
        <span className="ml-auto">{pct}% delivery</span>
      </div>
    </div>
  )
}

function Empty({ text }) {
  return (
    <div className="text-center py-16 text-sm text-gray-400 bg-white rounded-xl border border-gray-200">
      <p className="text-2xl mb-2">📭</p>
      {text}
    </div>
  )
}
