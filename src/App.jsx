import React, { useEffect, useMemo, useRef, useState } from 'react'
import SlideOver from './components/SlideOver'
import OpportunitiesTable from './components/OpportunitiesTable'
import { isValidEmail } from './lib/validate'
import { loadPrefs, savePrefs } from './lib/storage'

const UI_KEY = 'msc:prefs:v1'
const STATUSES = ['New', 'Contacted', 'Qualified', 'Unqualified', 'Converted']

export default function App() {
  const [leads, setLeads] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [selected, setSelected] = useState(null)
  const [opportunities, setOpportunities] = useState([])

  const prefs = useRef(loadPrefs(UI_KEY, { query: '', status: 'All', sort: 'score_desc' }))
  const [query, setQuery] = useState(prefs.current.query)
  const [statusFilter, setStatusFilter] = useState(prefs.current.status)
  const [sortKey, setSortKey] = useState(prefs.current.sort)

  // Load leads (simulate latency + occasional error)
  useEffect(() => {
    setLoading(true)
    setLoadError('')
    const timer = setTimeout(async () => {
      try {
        // 10% chance to fail to showcase error state
        if (Math.random() < 0.1) throw new Error('Network error while loading leads.')
        const res = await fetch('/data/leads.json')
        if (!res.ok) throw new Error('Failed to fetch leads.json')
        const data = await res.json()
        setLeads(data)
      } catch (err) {
        setLoadError(err.message || 'Error loading leads')
      } finally {
        setLoading(false)
      }
    }, 500)

    return () => clearTimeout(timer)
  }, [])

  // Persist UI prefs
  useEffect(() => {
    savePrefs(UI_KEY, { query, status: statusFilter, sort: sortKey })
  }, [query, statusFilter, sortKey])

  const filtered = useMemo(() => {
    let items = [...leads]
    const q = query.trim().toLowerCase()
    if (q) {
      items = items.filter(
        (l) =>
          l.name.toLowerCase().includes(q) ||
          l.company.toLowerCase().includes(q)
      )
    }
    if (statusFilter !== 'All') {
      items = items.filter((l) => l.status === statusFilter)
    }
    if (sortKey === 'score_desc') {
      items.sort((a, b) => b.score - a.score)
    } else if (sortKey === 'score_asc') {
      items.sort((a, b) => a.score - b.score)
    }
    return items
  }, [leads, query, statusFilter, sortKey])

  const openLead = (lead) => setSelected(lead)
  const closePanel = () => setSelected(null)

  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  // Optimistic inline edit save with simulated failure (20% chance)
  const saveLead = async (draft) => {
    setSaveError('')
    setSaving(true)

    const prev = leads
    const updated = leads.map((l) => (l.id === draft.id ? { ...l, ...draft } : l))
    setLeads(updated)

    // Fake latency & potential failure
    await new Promise((r) => setTimeout(r, 800))
    const failed = Math.random() < 0.2
    if (failed) {
      setLeads(prev) // rollback
      setSaveError('Failed to save changes. Rolled back. Try again.')
      setSaving(false)
      return false
    }

    setSaving(false)
    return true
  }

  const [oppStage, setOppStage] = useState('Qualification')
  const [oppAmount, setOppAmount] = useState('')

  const convertToOpportunity = async (lead) => {
    // Save latest changes to lead first if panel edited
    if (!lead.email || !isValidEmail(lead.email)) {
      setSaveError('Please provide a valid email before converting.')
      return
    }
    // Create opportunity
    const opp = {
      id: 'OPP-' + String(lead.id),
      name: lead.name,
      stage: oppStage || 'Qualification',
      amount: oppAmount ? Number(oppAmount) : null,
      accountName: lead.company,
    }
    setOpportunities((prev) => [opp, ...prev])
    // Mark lead converted (optimistic)
    await saveLead({ ...lead, status: 'Converted' })
    setOppAmount('')
    setOppStage('Qualification')
    closePanel()
  }

  const resetFilters = () => {
    setQuery('')
    setStatusFilter('All')
    setSortKey('score_desc')
  }

  return (
    <div className="mx-auto max-w-6xl p-4">
      <header className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Mini Seller Console</h1>
      </header>

      {/* Controls */}
      <section className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-4">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="col-span-2 rounded-xl border bg-white px-3 py-2 outline-none focus:ring"
          placeholder="Search by name or company…"
          aria-label="Search"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border bg-white px-3 py-2 outline-none focus:ring"
          aria-label="Filter by status"
        >
          <option>All</option>
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          value={sortKey}
          onChange={(e) => setSortKey(e.target.value)}
          className="rounded-xl border bg-white px-3 py-2 outline-none focus:ring"
          aria-label="Sort by score"
        >
          <option value="score_desc">Score (high → low)</option>
          <option value="score_asc">Score (low → high)</option>
        </select>
        <div className="sm:col-span-4">
          <button
            onClick={resetFilters}
            className="rounded-lg border px-3 py-2 text-sm hover:bg-gray-50"
          >
            Reset
          </button>
        </div>
      </section>

      {/* States for loading / error / empty */}
      {loading ? (
        <div className="rounded-xl border bg-white p-6 text-gray-500">Loading leads…</div>
      ) : loadError ? (
        <div className="rounded-xl border bg-white p-6">
          <div className="text-red-600">{loadError}</div>
          <button
            onClick={() => {
              // Simple retry: re-run the effect logic
              setLoading(true)
              setLoadError('')
              setTimeout(async () => {
                try {
                  const res = await fetch('/data/leads.json')
                  if (!res.ok) throw new Error('Failed to fetch leads.json')
                  const data = await res.json()
                  setLeads(data)
                } catch (err) {
                  setLoadError(err.message || 'Error loading leads')
                } finally {
                  setLoading(false)
                }
              }, 300)
            }}
            className="mt-3 rounded-lg border px-3 py-2 text-sm hover:bg-gray-50"
          >
            Retry
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border bg-white p-6 text-gray-500">
          No leads match the current search / filters.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-white">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-left">
              <tr>
                <th className="px-3 py-2 font-medium">ID</th>
                <th className="px-3 py-2 font-medium">Name</th>
                <th className="px-3 py-2 font-medium">Company</th>
                <th className="px-3 py-2 font-medium">Email</th>
                <th className="px-3 py-2 font-medium">Source</th>
                <th className="px-3 py-2 font-medium">Score</th>
                <th className="px-3 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((l) => (
                <tr
                  key={l.id}
                  className="cursor-pointer border-t hover:bg-gray-50"
                  onClick={() => openLead(l)}
                >
                  <td className="px-3 py-2">{l.id}</td>
                  <td className="px-3 py-2">{l.name}</td>
                  <td className="px-3 py-2">{l.company}</td>
                  <td className="px-3 py-2">{l.email}</td>
                  <td className="px-3 py-2">{l.source}</td>
                  <td className="px-3 py-2">{l.score}</td>
                  <td className="px-3 py-2">{l.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <OpportunitiesTable opportunities={opportunities} />

      {/* Slide-over for lead details */}
      {selected && (
        <LeadPanel
          lead={selected}
          open
          onClose={closePanel}
          onSave={saveLead}
          saving={saving}
          saveError={saveError}
          setSaveError={setSaveError}
          onConvert={convertToOpportunity}
          oppStage={oppStage}
          setOppStage={setOppStage}
          oppAmount={oppAmount}
          setOppAmount={setOppAmount}
        />
      )}
    </div>
  )
}

function LeadPanel({
  lead,
  open,
  onClose,
  onSave,
  saving,
  saveError,
  setSaveError,
  onConvert,
  oppStage,
  setOppStage,
  oppAmount,
  setOppAmount,
}) {
  const [draft, setDraft] = useState(null);
  const current = draft ?? lead ?? {};
  
  useEffect(() => {
    setDraft(lead)
    setSaveError('')
  }, [lead, setSaveError])

  if (!lead) return null

  const onChange = (field) => (e) => setDraft(prev => ({ ...(prev ?? lead ?? {}), [field]: e.target.value }));

  const handleSave = async () => {
    const toSave = current;
    if (!isValidEmail(toSave.email)) {
      setSaveError('Please enter a valid email.');
      return;
    }
    const ok = await onSave(toSave);
    if (ok) onClose();
  };

  const handleCancel = () => {
    setDraft(lead) // revert local draft
    setSaveError('')
    onClose()
  }

  return (
    <SlideOver key={lead.id} open={open} title={`Lead • ${lead.name}`} onClose={onClose}>
      <div className="space-y-4">
        {saveError && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-2 text-sm text-red-700">
            {saveError}
          </div>
        )}
        <div className="grid grid-cols-1 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600">Email</label>
            <input
              value={current.email || ''}
              onChange={onChange('email')}
              className="w-full rounded-lg border px-3 py-2 outline-none focus:ring"
              placeholder="name@company.com"
              type="email"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600">Status</label>
            <select
              value={current.status ?? 'New'}
              onChange={onChange('status')}
              className="w-full rounded-lg border px-3 py-2 outline-none focus:ring"
            >
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleSave}
            disabled={saving}
            className="rounded-lg bg-black px-4 py-2 text-white disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
          <button onClick={handleCancel} className="rounded-lg border px-4 py-2">
            Cancel
          </button>
        </div>

        <hr className="my-2" />

        <div className="space-y-3">
          <h4 className="text-sm font-semibold">Convert to Opportunity</h4>
          <div className="grid grid-cols-1 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">Stage</label>
              <select
                value={oppStage}
                onChange={(e) => setOppStage(e.target.value)}
                className="w-full rounded-lg border px-3 py-2 outline-none focus:ring"
              >
                <option>Qualification</option>
                <option>Discovery</option>
                <option>Proposal</option>
                <option>Negotiation</option>
                <option>Closed Won</option>
                <option>Closed Lost</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">Amount (optional)</label>
              <input
                value={oppAmount}
                onChange={(e) => setOppAmount(e.target.value)}
                className="w-full rounded-lg border px-3 py-2 outline-none focus:ring"
                placeholder="e.g. 15000"
                inputMode="numeric"
              />
            </div>
          </div>
          <button
            onClick={() => onConvert(current)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
          >
            Convert Lead
          </button>
        </div>

        <div className="pt-4 text-xs text-gray-500">
          Tip: Saves are optimistic and may randomly fail to demonstrate rollback.
        </div>
      </div>
    </SlideOver>
  )
}
