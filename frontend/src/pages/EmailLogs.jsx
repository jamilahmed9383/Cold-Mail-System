import { useState, useEffect } from 'react'
import { emailAPI } from '../api'

const STATUS_BADGE = {
  pending: 'bg-yellow-100 text-yellow-800',
  sent:    'bg-green-100 text-green-800',
  opened:  'bg-blue-100 text-blue-800',
  replied: 'bg-purple-100 text-purple-800',
  bounced: 'bg-orange-100 text-orange-800',
  failed:  'bg-red-100 text-red-800',
}

const FILTERS = ['all', 'sent', 'opened', 'failed', 'pending']

export default function EmailLogs() {
  const [logs, setLogs] = useState([])
  const [filter, setFilter] = useState('all')
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const params = { page, limit: 20 }
        if (filter !== 'all') params.status = filter
        const { data } = await emailAPI.list(params)
        setLogs(data.logs)
        setTotal(data.total)
      } catch (e) {
        console.error(e)
      } finally { setLoading(false) }
    }
    load()
  }, [filter, page])

  return (
    <div>
      {/* Filters */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {FILTERS.map(f => (
          <button key={f} onClick={() => { setFilter(f); setPage(1) }}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors capitalize ${
              filter === f ? 'bg-gray-900 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}>{f}</button>
        ))}
        <span className="ml-auto text-sm text-gray-400 self-center">{total} total</span>
      </div>

      {loading
        ? <div className="text-sm text-gray-400 py-12 text-center">Loading logs...</div>
        : logs.length === 0
          ? <div className="text-center py-16 text-sm text-gray-400 bg-white rounded-xl border border-gray-200">
              <p className="text-2xl mb-2">📭</p>No emails in this filter.
            </div>
          : <>
              {/* Table */}
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="grid grid-cols-[1fr_140px_100px_80px_80px] gap-3 px-5 py-3 border-b border-gray-100 text-xs text-gray-400 font-medium uppercase tracking-wide">
                  <div>Business</div><div>Campaign</div><div>Sent at</div><div>Status</div><div></div>
                </div>
                {logs.map(log => (
                  <div key={log._id}
                    className="grid grid-cols-[1fr_140px_100px_80px_80px] gap-3 px-5 py-3 border-b border-gray-50 last:border-0 hover:bg-gray-50 items-center text-sm">
                    <div className="min-w-0">
                      <p className="font-medium truncate">{log.businessName}</p>
                      <p className="text-xs text-gray-400 truncate">{log.businessEmail}</p>
                    </div>
                    <div className="text-xs text-gray-500 truncate">{log.campaignId?.toString().slice(-6)}</div>
                    <div className="text-xs text-gray-400">
                      {log.sentAt ? new Date(log.sentAt).toLocaleTimeString() : '—'}
                    </div>
                    <div>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_BADGE[log.status] || 'bg-gray-100 text-gray-700'}`}>
                        {log.status}
                      </span>
                    </div>
                    <div>
                      <button onClick={() => setSelected(log)}
                        className="text-xs text-gray-500 hover:text-gray-900 border border-gray-200 rounded px-2 py-1 hover:bg-gray-50">
                        View
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {total > 20 && (
                <div className="flex justify-center gap-2 mt-4">
                  {Array.from({ length: Math.ceil(total / 20) }, (_, i) => (
                    <button key={i} onClick={() => setPage(i + 1)}
                      className={`w-8 h-8 rounded-lg text-sm font-medium ${
                        page === i + 1 ? 'bg-gray-900 text-white' : 'bg-white border border-gray-200 hover:bg-gray-50'
                      }`}>{i + 1}</button>
                  ))}
                </div>
              )}
            </>
      }

      {/* Email detail modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-start mb-4">
              <h3 className="font-semibold">{selected.businessName}</h3>
              <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-700 text-lg leading-none">×</button>
            </div>
            <p className="text-xs text-gray-500 mb-1">To: <span className="text-gray-700">{selected.businessEmail}</span></p>
            <p className="text-xs text-gray-500 mb-4">Subject: <span className="text-gray-700 font-medium">{selected.subject}</span></p>
            <pre className="text-sm whitespace-pre-wrap font-sans bg-gray-50 rounded-lg p-4 max-h-64 overflow-y-auto border border-gray-100">
              {selected.body}
            </pre>
            <div className="flex justify-between items-center mt-4">
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_BADGE[selected.status]}`}>{selected.status}</span>
              <span className="text-xs text-gray-400">{selected.sentAt ? new Date(selected.sentAt).toLocaleString() : 'Not sent yet'}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
