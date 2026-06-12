import { useState } from 'react'
import toast from 'react-hot-toast'
import { businessAPI, campaignAPI } from '../api'

const CATEGORIES = [
  'Restaurant', 'Clinic', 'School', 'Hotel', 'Electronics shop',
  'Real estate agency', 'Salon', 'Gym & fitness', 'Pharmacy',
  'Law firm', 'Accounting firm', 'Auto workshop', 'Clothing store', 'Travel agency',
]

const CTA_OPTIONS = [
  { value: 'reply', label: 'Reply to this email' },
  { value: 'call',  label: 'Schedule a quick call' },
  { value: 'demo',  label: 'Book a free demo' },
  { value: 'visit', label: 'Visit our website' },
]

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-800',
  sent:    'bg-green-100 text-green-800',
  opened:  'bg-blue-100 text-blue-800',
  failed:  'bg-red-100 text-red-800',
}

export default function CreateCampaign() {
  const [form, setForm] = useState({
    senderName: '', senderContact: '', serviceDescription: '',
    category: '', location: '', ctaType: 'call',
  })
  const [businesses, setBusinesses] = useState([])
  const [preview, setPreview] = useState(null)
  const [campaign, setCampaign] = useState(null)
  const [loadingBiz, setLoadingBiz] = useState(false)
  const [loadingPreview, setLoadingPreview] = useState(false)
  const [launching, setLaunching] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleFind = async () => {
    if (!form.category) return toast.error('Select a category')
    if (!form.location.trim()) return toast.error('Enter a location')
    if (!form.serviceDescription.trim()) return toast.error('Describe your service')
    setLoadingBiz(true)
    try {
      const { data } = await businessAPI.find(form.category, form.location)
      setBusinesses(data.businesses)
      toast.success(`Found ${data.total} businesses`)
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to find businesses')
    } finally { setLoadingBiz(false) }
  }

  const handlePreview = async () => {
    setLoadingPreview(true)
    setPreview(null)
    try {
      const { data } = await campaignAPI.preview(form)
      setPreview(data)
    } catch (e) {
      toast.error(e.response?.data?.error || 'Preview failed')
    } finally { setLoadingPreview(false) }
  }

  const handleLaunch = async () => {
    if (businesses.length === 0) return toast.error('Find businesses first')
    setLaunching(true)
    try {
      const { data } = await campaignAPI.create(form)
      setCampaign(data)
      toast.success('Campaign launched! Emails are sending in the background.')
    } catch (e) {
      toast.error(e.response?.data?.error || 'Launch failed')
    } finally { setLaunching(false) }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* ── Left: Form ── */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-base font-semibold mb-5">Campaign setup</h2>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <Field label="Your name / company">
            <input className={inp} placeholder="Sarah Khan" value={form.senderName} onChange={e => set('senderName', e.target.value)} />
          </Field>
          <Field label="Contact (email / phone)">
            <input className={inp} placeholder="sarah@example.com" value={form.senderContact} onChange={e => set('senderContact', e.target.value)} />
          </Field>
        </div>

        <Field label="Service description">
          <textarea
            className={inp + ' resize-none'}
            rows={4}
            placeholder="Describe your service: what it does, key benefits, pricing, special offer..."
            value={form.serviceDescription}
            onChange={e => set('serviceDescription', e.target.value)}
          />
        </Field>

        <div className="grid grid-cols-2 gap-4 mt-4">
          <Field label="Business category">
            <select className={inp} value={form.category} onChange={e => set('category', e.target.value)}>
              <option value="">Select...</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Location (city / area)">
            <input className={inp} placeholder="Dhaka, Gulshan" value={form.location} onChange={e => set('location', e.target.value)} />
          </Field>
        </div>

        <Field label="Call to action" cls="mt-4">
          <select className={inp} value={form.ctaType} onChange={e => set('ctaType', e.target.value)}>
            {CTA_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </Field>

        <div className="flex gap-3 mt-6">
          <button onClick={handleFind} disabled={loadingBiz}
            className="flex-1 bg-gray-900 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-gray-700 disabled:opacity-50 transition-colors">
            {loadingBiz ? 'Searching...' : '🔍 Find businesses'}
          </button>
          <button onClick={handlePreview} disabled={loadingPreview}
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50 transition-colors">
            {loadingPreview ? 'Generating...' : '👁 Preview email'}
          </button>
        </div>
      </div>

      {/* ── Right: Results ── */}
      <div className="space-y-4">
        {/* Business list */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-base font-semibold mb-4">
            Businesses found {businesses.length > 0 && <span className="text-gray-400 font-normal">({businesses.length})</span>}
          </h2>
          {businesses.length === 0
            ? <p className="text-sm text-gray-400 text-center py-6">Fill in the form and click "Find businesses"</p>
            : <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {businesses.map((b, i) => (
                  <div key={i} className="flex items-center gap-3 py-2 border-b border-gray-100 last:border-0">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold flex items-center justify-center flex-shrink-0">
                      {b.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{b.name}</p>
                      <p className="text-xs text-gray-400 truncate">{b.email}</p>
                    </div>
                    <p className="text-xs text-gray-400 text-right">{b.city || b.address}</p>
                  </div>
                ))}
              </div>
          }
        </div>

        {/* Email preview */}
        {(loadingPreview || preview) && (
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-base font-semibold mb-3">Email preview</h2>
            {loadingPreview
              ? <p className="text-sm text-gray-400">Generating with AI...</p>
              : <>
                  <p className="text-xs text-gray-500 mb-1">Subject: <span className="text-gray-800 font-medium">{preview.subject}</span></p>
                  <pre className="text-sm text-gray-700 whitespace-pre-wrap font-sans bg-gray-50 rounded-lg p-4 max-h-48 overflow-y-auto border border-gray-100">{preview.body}</pre>
                  <p className="text-xs text-gray-400 mt-2">Preview for: {preview.previewFor} · {preview.totalFound} businesses total</p>
                </>
            }
          </div>
        )}

        {/* Launch panel */}
        {businesses.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            {campaign
              ? <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-sm text-green-800">
                  ✅ Campaign launched! Sending to {businesses.length} businesses in the background.
                  Check the <a href="/dashboard" className="underline">Dashboard</a> for live status.
                </div>
              : <button onClick={handleLaunch} disabled={launching}
                  className="w-full bg-gray-900 text-white rounded-lg px-4 py-3 text-sm font-medium hover:bg-gray-700 disabled:opacity-50 transition-colors">
                  {launching ? '⏳ Launching...' : `🚀 Launch campaign — send to ${businesses.length} businesses`}
                </button>
            }
          </div>
        )}
      </div>
    </div>
  )
}

const inp = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent'

function Field({ label, children, cls = '' }) {
  return (
    <div className={cls}>
      <label className="block text-xs text-gray-500 mb-1.5">{label}</label>
      {children}
    </div>
  )
}
