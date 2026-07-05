import { useState, useMemo } from 'react'
import { Plus, Pencil, Trash2, Users, FileText, Filter } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { PageHeader } from '../components/ui/PageHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { SearchInput } from '../components/ui/SearchInput'
import { Modal, ModalFooter } from '../components/ui/Modal'
import { Input, Select, Textarea } from '../components/ui/FormFields'
import { EmptyState } from '../components/ui/EmptyState'
import { formatNumber, platformLabels } from '../lib/utils'
import type { Influencer, Platform, SocialProfile } from '../types'

const emptyInfluencer: Omit<Influencer, 'id' | 'createdAt' | 'updatedAt'> = {
  name: '',
  email: '',
  phone: '',
  niche: [],
  location: '',
  platforms: [],
  rateCard: { post: 0, story: 0, reel: 0, video: 0 },
  status: 'active',
  documents: [],
  notes: '',
}

export default function Influencers() {
  const { state, dispatch, generateId } = useApp()
  const [search, setSearch] = useState('')
  const [nicheFilter, setNicheFilter] = useState('')
  const [platformFilter, setPlatformFilter] = useState('')
  const [locationFilter, setLocationFilter] = useState('')
  const [minFollowers, setMinFollowers] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Influencer | null>(null)
  const [form, setForm] = useState(emptyInfluencer)
  const [nicheInput, setNicheInput] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  const allNiches = useMemo(
    () => [...new Set(state.influencers.flatMap((i) => i.niche))].sort(),
    [state.influencers],
  )

  const filtered = useMemo(() => {
    return state.influencers.filter((inf) => {
      const matchSearch =
        inf.name.toLowerCase().includes(search.toLowerCase()) ||
        inf.email.toLowerCase().includes(search.toLowerCase())
      const matchNiche = !nicheFilter || inf.niche.includes(nicheFilter)
      const matchPlatform = !platformFilter || inf.platforms.some((p) => p.platform === platformFilter)
      const matchLocation = !locationFilter || inf.location.toLowerCase().includes(locationFilter.toLowerCase())
      const maxFollowers = Math.max(...inf.platforms.map((p) => p.followers), 0)
      const matchFollowers = !minFollowers || maxFollowers >= Number(minFollowers)
      return matchSearch && matchNiche && matchPlatform && matchLocation && matchFollowers
    })
  }, [state.influencers, search, nicheFilter, platformFilter, locationFilter, minFollowers])

  const openForm = (influencer?: Influencer) => {
    if (influencer) {
      setEditing(influencer)
      setForm({ ...influencer })
      setNicheInput(influencer.niche.join(', '))
    } else {
      setEditing(null)
      setForm(emptyInfluencer)
      setNicheInput('')
    }
    setModalOpen(true)
  }

  const save = () => {
    const now = new Date().toISOString()
    const niche = nicheInput.split(',').map((n) => n.trim()).filter(Boolean)
    const payload = { ...form, niche }
    if (editing) {
      dispatch({ type: 'UPDATE_INFLUENCER', payload: { ...editing, ...payload, updatedAt: now } })
    } else {
      dispatch({
        type: 'ADD_INFLUENCER',
        payload: { ...payload, id: generateId('inf'), createdAt: now, updatedAt: now },
      })
    }
    setModalOpen(false)
  }

  const addPlatform = () => {
    const newPlatform: SocialProfile = {
      platform: 'instagram',
      handle: '',
      url: '',
      followers: 0,
      engagementRate: 0,
    }
    setForm({ ...form, platforms: [...form.platforms, newPlatform] })
  }

  const updatePlatform = (index: number, field: keyof SocialProfile, value: string | number) => {
    const platforms = [...form.platforms]
    platforms[index] = { ...platforms[index], [field]: value }
    setForm({ ...form, platforms })
  }

  const removePlatform = (index: number) => {
    setForm({ ...form, platforms: form.platforms.filter((_, i) => i !== index) })
  }

  return (
    <div>
      <PageHeader
        title="Influencer Management"
        description="Maintain a complete influencer database. Filter by niche, followers, engagement, location, and platform."
        actions={
          <Button onClick={() => openForm()}>
            <Plus className="h-4 w-4" /> Add Influencer
          </Button>
        }
      />

      <div className="flex flex-col lg:flex-row gap-4 mb-6">
        <SearchInput value={search} onChange={setSearch} placeholder="Search influencers..." className="lg:max-w-sm" />
        <Button variant="secondary" onClick={() => setShowFilters(!showFilters)}>
          <Filter className="h-4 w-4" /> Filters
        </Button>
      </div>

      {showFilters && (
        <Card className="mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Select label="Niche" value={nicheFilter} onChange={(e) => setNicheFilter(e.target.value)}>
              <option value="">All niches</option>
              {allNiches.map((n) => <option key={n} value={n}>{n}</option>)}
            </Select>
            <Select label="Platform" value={platformFilter} onChange={(e) => setPlatformFilter(e.target.value)}>
              <option value="">All platforms</option>
              {Object.entries(platformLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
            <Input label="Location" value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)} placeholder="City, Country" />
            <Input label="Min Followers" type="number" value={minFollowers} onChange={(e) => setMinFollowers(e.target.value)} />
          </div>
        </Card>
      )}

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Users className="h-8 w-8" />}
            title="No influencers found"
            description="Add influencers to your database or adjust your filters."
            action={<Button onClick={() => openForm()}>Add Influencer</Button>}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filtered.map((inf) => {
            const topPlatform = inf.platforms.reduce(
              (max, p) => (p.followers > (max?.followers ?? 0) ? p : max),
              inf.platforms[0],
            )
            return (
              <Card key={inf.id}>
                <div className="flex items-start gap-4">
                  <div className="h-14 w-14 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-lg shrink-0">
                    {inf.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-slate-900">{inf.name}</h3>
                        <p className="text-sm text-slate-500">{inf.location}</p>
                      </div>
                      <Badge status={inf.status} />
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {inf.niche.map((n) => (
                        <span key={n} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{n}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  {inf.platforms.map((p) => (
                    <div key={p.platform} className="bg-slate-50 rounded-lg p-3">
                      <p className="text-xs text-slate-500">{platformLabels[p.platform]}</p>
                      <p className="text-sm font-semibold text-slate-900">{formatNumber(p.followers)}</p>
                      <p className="text-xs text-emerald-600">{p.engagementRate}% engagement</p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
                  <div className="flex items-center gap-1">
                    <FileText className="h-4 w-4" />
                    {inf.documents.length} documents
                  </div>
                  {topPlatform && (
                    <span>Top: {platformLabels[topPlatform.platform]}</span>
                  )}
                </div>

                <div className="flex gap-2 mt-4 pt-4 border-t border-slate-100">
                  <Button variant="secondary" size="sm" onClick={() => openForm(inf)}>
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => dispatch({ type: 'DELETE_INFLUENCER', payload: inf.id })}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Influencer' : 'Add Influencer'} size="xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Full Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input label="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          <Input label="Niches (comma-separated)" value={nicheInput} onChange={(e) => setNicheInput(e.target.value)} className="sm:col-span-2" />
          <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Influencer['status'] })}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="blacklisted">Blacklisted</option>
          </Select>
        </div>

        <div className="mt-6">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold text-slate-900">Social Platforms</h4>
            <Button variant="secondary" size="sm" onClick={addPlatform}>Add Platform</Button>
          </div>
          {form.platforms.map((p, i) => (
            <div key={i} className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-3 p-3 bg-slate-50 rounded-lg">
              <Select label="Platform" value={p.platform} onChange={(e) => updatePlatform(i, 'platform', e.target.value as Platform)}>
                {Object.entries(platformLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </Select>
              <Input label="Handle" value={p.handle} onChange={(e) => updatePlatform(i, 'handle', e.target.value)} />
              <Input label="Followers" type="number" value={p.followers} onChange={(e) => updatePlatform(i, 'followers', Number(e.target.value))} />
              <Input label="Engagement %" type="number" step="0.1" value={p.engagementRate} onChange={(e) => updatePlatform(i, 'engagementRate', Number(e.target.value))} />
              <div className="flex items-end">
                <Button variant="ghost" size="sm" onClick={() => removePlatform(i)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Input label="Post Rate ($)" type="number" value={form.rateCard.post} onChange={(e) => setForm({ ...form, rateCard: { ...form.rateCard, post: Number(e.target.value) } })} />
          <Input label="Story Rate ($)" type="number" value={form.rateCard.story} onChange={(e) => setForm({ ...form, rateCard: { ...form.rateCard, story: Number(e.target.value) } })} />
          <Input label="Reel Rate ($)" type="number" value={form.rateCard.reel} onChange={(e) => setForm({ ...form, rateCard: { ...form.rateCard, reel: Number(e.target.value) } })} />
          <Input label="Video Rate ($)" type="number" value={form.rateCard.video} onChange={(e) => setForm({ ...form, rateCard: { ...form.rateCard, video: Number(e.target.value) } })} />
        </div>

        <div className="mt-4">
          <Textarea label="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        </div>

        <ModalFooter>
          <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
          <Button onClick={save}>{editing ? 'Update' : 'Create'} Influencer</Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}
