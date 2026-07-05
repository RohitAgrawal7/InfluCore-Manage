import { useState } from 'react'
import { Plus, Pencil, Trash2, Megaphone, Calendar, Users } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { PageHeader } from '../components/ui/PageHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { SearchInput } from '../components/ui/SearchInput'
import { Modal, ModalFooter } from '../components/ui/Modal'
import { Input, Select, Textarea } from '../components/ui/FormFields'
import { EmptyState } from '../components/ui/EmptyState'
import { formatCurrency, formatDate, formatNumber } from '../lib/utils'
import type { Campaign, CampaignStatus } from '../types'

const emptyCampaign: Omit<Campaign, 'id' | 'createdAt' | 'updatedAt'> = {
  name: '',
  brandId: '',
  clientId: '',
  description: '',
  budget: 0,
  spent: 0,
  startDate: '',
  endDate: '',
  status: 'draft',
  influencers: [],
  metrics: { reach: 0, impressions: 0, engagement: 0, clicks: 0, conversions: 0, roi: 0 },
  tags: [],
}

export default function Campaigns() {
  const { state, dispatch, generateId } = useApp()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [detailModal, setDetailModal] = useState<Campaign | null>(null)
  const [editing, setEditing] = useState<Campaign | null>(null)
  const [form, setForm] = useState(emptyCampaign)
  const [tagsInput, setTagsInput] = useState('')

  const filtered = state.campaigns.filter((c) => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase())
    const matchStatus = !statusFilter || c.status === statusFilter
    return matchSearch && matchStatus
  })

  const getBrandName = (id: string) => state.brands.find((b) => b.id === id)?.name ?? '—'
  const getInfluencerName = (id: string) => state.influencers.find((i) => i.id === id)?.name ?? '—'

  const openForm = (campaign?: Campaign) => {
    if (campaign) {
      setEditing(campaign)
      setForm({ ...campaign })
      setTagsInput(campaign.tags.join(', '))
    } else {
      setEditing(null)
      setForm({
        ...emptyCampaign,
        brandId: state.brands[0]?.id ?? '',
        clientId: state.clients[0]?.id ?? '',
      })
      setTagsInput('')
    }
    setModalOpen(true)
  }

  const save = () => {
    const now = new Date().toISOString()
    const tags = tagsInput.split(',').map((t) => t.trim()).filter(Boolean)
    const payload = { ...form, tags }
    if (editing) {
      dispatch({ type: 'UPDATE_CAMPAIGN', payload: { ...editing, ...payload, updatedAt: now } })
    } else {
      dispatch({
        type: 'ADD_CAMPAIGN',
        payload: { ...payload, id: generateId('camp'), createdAt: now, updatedAt: now },
      })
    }
    setModalOpen(false)
  }

  const budgetProgress = (c: Campaign) => Math.min(100, Math.round((c.spent / c.budget) * 100))

  return (
    <div>
      <PageHeader
        title="Campaign Management"
        description="Create and assign campaigns. Track progress, deadlines, approvals, and deliverables."
        actions={
          <Button onClick={() => openForm()}>
            <Plus className="h-4 w-4" /> New Campaign
          </Button>
        }
      />

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <SearchInput value={search} onChange={setSearch} placeholder="Search campaigns..." className="sm:max-w-xs" />
        <Select label="" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="sm:max-w-[180px]">
          <option value="">All statuses</option>
          <option value="draft">Draft</option>
          <option value="active">Active</option>
          <option value="paused">Paused</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Megaphone className="h-8 w-8" />}
            title="No campaigns found"
            description="Create your first campaign to start managing influencer partnerships."
            action={<Button onClick={() => openForm()}>New Campaign</Button>}
          />
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((campaign) => (
            <Card key={campaign.id}>
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-slate-900">{campaign.name}</h3>
                    <Badge status={campaign.status} />
                  </div>
                  <p className="text-sm text-slate-500 mb-3">{campaign.description}</p>
                  <div className="flex flex-wrap gap-4 text-sm text-slate-600">
                    <span className="flex items-center gap-1"><Building2Icon /> {getBrandName(campaign.brandId)}</span>
                    <span className="flex items-center gap-1"><Calendar className="h-4 w-4" /> {formatDate(campaign.startDate)} – {formatDate(campaign.endDate)}</span>
                    <span className="flex items-center gap-1"><Users className="h-4 w-4" /> {campaign.influencers.length} influencers</span>
                  </div>
                </div>

                <div className="lg:w-64 shrink-0">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-500">Budget</span>
                    <span className="font-medium">{formatCurrency(campaign.spent)} / {formatCurrency(campaign.budget)}</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-brand-600 rounded-full transition-all"
                      style={{ width: `${budgetProgress(campaign)}%` }}
                    />
                  </div>
                  {campaign.metrics.roi > 0 && (
                    <p className="text-xs text-emerald-600 mt-1 font-medium">ROI: {campaign.metrics.roi}x</p>
                  )}
                </div>

                <div className="flex gap-2 shrink-0">
                  <Button variant="secondary" size="sm" onClick={() => setDetailModal(campaign)}>Details</Button>
                  <Button variant="secondary" size="sm" onClick={() => openForm(campaign)}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => dispatch({ type: 'DELETE_CAMPAIGN', payload: campaign.id })}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Campaign' : 'New Campaign'} size="lg">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Campaign Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="sm:col-span-2" />
          <Select label="Brand" value={form.brandId} onChange={(e) => setForm({ ...form, brandId: e.target.value })}>
            {state.brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </Select>
          <Select label="Client" value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })}>
            {state.clients.map((c) => <option key={c.id} value={c.id}>{c.companyName}</option>)}
          </Select>
          <Input label="Budget ($)" type="number" value={form.budget} onChange={(e) => setForm({ ...form, budget: Number(e.target.value) })} />
          <Input label="Spent ($)" type="number" value={form.spent} onChange={(e) => setForm({ ...form, spent: Number(e.target.value) })} />
          <Input label="Start Date" type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
          <Input label="End Date" type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
          <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as CampaignStatus })}>
            <option value="draft">Draft</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </Select>
          <Input label="Tags (comma-separated)" value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} />
          <div className="sm:col-span-2">
            <Textarea label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
        </div>

        <div className="mt-6">
          <h4 className="text-sm font-semibold text-slate-900 mb-3">Performance Metrics</h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <Input label="Reach" type="number" value={form.metrics.reach} onChange={(e) => setForm({ ...form, metrics: { ...form.metrics, reach: Number(e.target.value) } })} />
            <Input label="Impressions" type="number" value={form.metrics.impressions} onChange={(e) => setForm({ ...form, metrics: { ...form.metrics, impressions: Number(e.target.value) } })} />
            <Input label="Engagement" type="number" value={form.metrics.engagement} onChange={(e) => setForm({ ...form, metrics: { ...form.metrics, engagement: Number(e.target.value) } })} />
            <Input label="Clicks" type="number" value={form.metrics.clicks} onChange={(e) => setForm({ ...form, metrics: { ...form.metrics, clicks: Number(e.target.value) } })} />
            <Input label="Conversions" type="number" value={form.metrics.conversions} onChange={(e) => setForm({ ...form, metrics: { ...form.metrics, conversions: Number(e.target.value) } })} />
            <Input label="ROI" type="number" step="0.1" value={form.metrics.roi} onChange={(e) => setForm({ ...form, metrics: { ...form.metrics, roi: Number(e.target.value) } })} />
          </div>
        </div>

        <ModalFooter>
          <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
          <Button onClick={save}>{editing ? 'Update' : 'Create'} Campaign</Button>
        </ModalFooter>
      </Modal>

      {detailModal && (
        <Modal open={!!detailModal} onClose={() => setDetailModal(null)} title={detailModal.name} size="xl">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            {[
              { label: 'Reach', value: formatNumber(detailModal.metrics.reach) },
              { label: 'Impressions', value: formatNumber(detailModal.metrics.impressions) },
              { label: 'Engagement', value: formatNumber(detailModal.metrics.engagement) },
              { label: 'ROI', value: detailModal.metrics.roi > 0 ? `${detailModal.metrics.roi}x` : '—' },
            ].map((m) => (
              <div key={m.label} className="bg-slate-50 rounded-lg p-4 text-center">
                <p className="text-xs text-slate-500">{m.label}</p>
                <p className="text-lg font-bold text-slate-900">{m.value}</p>
              </div>
            ))}
          </div>

          <h4 className="text-sm font-semibold text-slate-900 mb-3">Assigned Influencers & Deliverables</h4>
          {detailModal.influencers.map((ci) => (
            <div key={ci.influencerId} className="border border-slate-200 rounded-lg p-4 mb-3">
              <div className="flex justify-between items-center mb-3">
                <span className="font-medium text-slate-900">{getInfluencerName(ci.influencerId)}</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-500">{formatCurrency(ci.fee)}</span>
                  <Badge status={ci.paymentStatus} />
                </div>
              </div>
              <div className="space-y-2">
                {ci.deliverables.map((d) => (
                  <div key={d.id} className="flex items-center justify-between text-sm bg-slate-50 rounded px-3 py-2">
                    <div>
                      <span className="font-medium">{d.title}</span>
                      <span className="text-slate-400 ml-2 capitalize">{d.type}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500">{formatDate(d.dueDate)}</span>
                      <Badge status={d.status} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </Modal>
      )}
    </div>
  )
}

function Building2Icon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
    </svg>
  )
}
