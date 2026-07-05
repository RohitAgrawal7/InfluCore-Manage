import { useState } from 'react'
import { Plus, Pencil, Trash2, Building2 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { PageHeader } from '../components/ui/PageHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { SearchInput } from '../components/ui/SearchInput'
import { Modal, ModalFooter } from '../components/ui/Modal'
import { Input, Select, Textarea } from '../components/ui/FormFields'
import { EmptyState } from '../components/ui/EmptyState'
import { formatCurrency, formatDate } from '../lib/utils'
import type { Brand, Client } from '../types'

const emptyBrand: Omit<Brand, 'id' | 'createdAt' | 'updatedAt'> = {
  name: '',
  industry: '',
  website: '',
  description: '',
  address: { street: '', city: '', state: '', country: '', zipCode: '' },
  contact: { name: '', email: '', phone: '', role: '' },
  status: 'active',
}

const emptyClient: Omit<Client, 'id' | 'createdAt' | 'updatedAt'> = {
  brandId: '',
  companyName: '',
  contact: { name: '', email: '', phone: '', role: '' },
  billingEmail: '',
  address: { street: '', city: '', state: '', country: '', zipCode: '' },
  contractValue: 0,
  status: 'active',
  notes: '',
}

export default function BrandsClients() {
  const { state, dispatch, generateId } = useApp()
  const [tab, setTab] = useState<'brands' | 'clients'>('brands')
  const [search, setSearch] = useState('')
  const [brandModal, setBrandModal] = useState(false)
  const [clientModal, setClientModal] = useState(false)
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null)
  const [editingClient, setEditingClient] = useState<Client | null>(null)
  const [brandForm, setBrandForm] = useState(emptyBrand)
  const [clientForm, setClientForm] = useState(emptyClient)

  const filteredBrands = state.brands.filter(
    (b) =>
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      b.industry.toLowerCase().includes(search.toLowerCase()),
  )

  const filteredClients = state.clients.filter(
    (c) =>
      c.companyName.toLowerCase().includes(search.toLowerCase()) ||
      c.contact.name.toLowerCase().includes(search.toLowerCase()),
  )

  const openBrandForm = (brand?: Brand) => {
    if (brand) {
      setEditingBrand(brand)
      setBrandForm({ ...brand })
    } else {
      setEditingBrand(null)
      setBrandForm(emptyBrand)
    }
    setBrandModal(true)
  }

  const openClientForm = (client?: Client) => {
    if (client) {
      setEditingClient(client)
      setClientForm({ ...client })
    } else {
      setEditingClient(null)
      setClientForm({ ...emptyClient, brandId: state.brands[0]?.id ?? '' })
    }
    setClientModal(true)
  }

  const saveBrand = () => {
    const now = new Date().toISOString()
    if (editingBrand) {
      dispatch({ type: 'UPDATE_BRAND', payload: { ...editingBrand, ...brandForm, updatedAt: now } })
    } else {
      dispatch({
        type: 'ADD_BRAND',
        payload: { ...brandForm, id: generateId('brand'), createdAt: now, updatedAt: now },
      })
    }
    setBrandModal(false)
  }

  const saveClient = () => {
    const now = new Date().toISOString()
    if (editingClient) {
      dispatch({ type: 'UPDATE_CLIENT', payload: { ...editingClient, ...clientForm, updatedAt: now } })
    } else {
      dispatch({
        type: 'ADD_CLIENT',
        payload: { ...clientForm, id: generateId('client'), createdAt: now, updatedAt: now },
      })
    }
    setClientModal(false)
  }

  const getBrandName = (brandId: string) => state.brands.find((b) => b.id === brandId)?.name ?? '—'

  const getCampaignCount = (brandId: string) =>
    state.campaigns.filter((c) => c.brandId === brandId).length

  return (
    <div>
      <PageHeader
        title="Brands & Clients"
        description="Manage all brands and client details in one place. Track ongoing and completed campaigns."
        actions={
          <Button onClick={() => (tab === 'brands' ? openBrandForm() : openClientForm())}>
            <Plus className="h-4 w-4" />
            Add {tab === 'brands' ? 'Brand' : 'Client'}
          </Button>
        }
      />

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex rounded-lg border border-slate-200 bg-white p-1">
          {(['brands', 'clients'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors capitalize ${
                tab === t ? 'bg-brand-600 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder={`Search ${tab}...`}
          className="sm:max-w-xs"
        />
      </div>

      {tab === 'brands' ? (
        filteredBrands.length === 0 ? (
          <Card>
            <EmptyState
              icon={<Building2 className="h-8 w-8" />}
              title="No brands found"
              description="Add your first brand to start managing client relationships."
              action={<Button onClick={() => openBrandForm()}>Add Brand</Button>}
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredBrands.map((brand) => (
              <Card key={brand.id}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-slate-900">{brand.name}</h3>
                    <p className="text-sm text-slate-500">{brand.industry}</p>
                  </div>
                  <Badge status={brand.status} />
                </div>
                <p className="text-sm text-slate-600 mb-4 line-clamp-2">{brand.description}</p>
                <div className="space-y-2 text-sm text-slate-500 mb-4">
                  <p>{brand.contact.name} · {brand.contact.email}</p>
                  <p>{getCampaignCount(brand.id)} campaigns</p>
                  <p>Added {formatDate(brand.createdAt)}</p>
                </div>
                <div className="flex gap-2 pt-4 border-t border-slate-100">
                  <Button variant="secondary" size="sm" onClick={() => openBrandForm(brand)}>
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => dispatch({ type: 'DELETE_BRAND', payload: brand.id })}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )
      ) : filteredClients.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Building2 className="h-8 w-8" />}
            title="No clients found"
            description="Add clients linked to your brands to track contracts and billing."
            action={<Button onClick={() => openClientForm()}>Add Client</Button>}
          />
        </Card>
      ) : (
        <Card padding={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-6 py-3 text-left font-medium text-slate-500">Company</th>
                  <th className="px-6 py-3 text-left font-medium text-slate-500">Brand</th>
                  <th className="px-6 py-3 text-left font-medium text-slate-500">Contact</th>
                  <th className="px-6 py-3 text-left font-medium text-slate-500">Contract</th>
                  <th className="px-6 py-3 text-left font-medium text-slate-500">Status</th>
                  <th className="px-6 py-3 text-right font-medium text-slate-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredClients.map((client) => (
                  <tr key={client.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-900">{client.companyName}</td>
                    <td className="px-6 py-4 text-slate-600">{getBrandName(client.brandId)}</td>
                    <td className="px-6 py-4 text-slate-600">{client.contact.name}</td>
                    <td className="px-6 py-4 text-slate-600">{formatCurrency(client.contractValue)}</td>
                    <td className="px-6 py-4"><Badge status={client.status} /></td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openClientForm(client)}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => dispatch({ type: 'DELETE_CLIENT', payload: client.id })}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal open={brandModal} onClose={() => setBrandModal(false)} title={editingBrand ? 'Edit Brand' : 'Add Brand'} size="lg">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Brand Name" required value={brandForm.name} onChange={(e) => setBrandForm({ ...brandForm, name: e.target.value })} />
          <Input label="Industry" required value={brandForm.industry} onChange={(e) => setBrandForm({ ...brandForm, industry: e.target.value })} />
          <Input label="Website" value={brandForm.website} onChange={(e) => setBrandForm({ ...brandForm, website: e.target.value })} />
          <Select label="Status" value={brandForm.status} onChange={(e) => setBrandForm({ ...brandForm, status: e.target.value as Brand['status'] })}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </Select>
          <div className="sm:col-span-2">
            <Textarea label="Description" value={brandForm.description} onChange={(e) => setBrandForm({ ...brandForm, description: e.target.value })} />
          </div>
          <Input label="Contact Name" value={brandForm.contact.name} onChange={(e) => setBrandForm({ ...brandForm, contact: { ...brandForm.contact, name: e.target.value } })} />
          <Input label="Contact Email" type="email" value={brandForm.contact.email} onChange={(e) => setBrandForm({ ...brandForm, contact: { ...brandForm.contact, email: e.target.value } })} />
          <Input label="Contact Phone" value={brandForm.contact.phone} onChange={(e) => setBrandForm({ ...brandForm, contact: { ...brandForm.contact, phone: e.target.value } })} />
          <Input label="Contact Role" value={brandForm.contact.role} onChange={(e) => setBrandForm({ ...brandForm, contact: { ...brandForm.contact, role: e.target.value } })} />
        </div>
        <ModalFooter>
          <Button variant="secondary" onClick={() => setBrandModal(false)}>Cancel</Button>
          <Button onClick={saveBrand}>{editingBrand ? 'Update' : 'Create'} Brand</Button>
        </ModalFooter>
      </Modal>

      <Modal open={clientModal} onClose={() => setClientModal(false)} title={editingClient ? 'Edit Client' : 'Add Client'} size="lg">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Company Name" required value={clientForm.companyName} onChange={(e) => setClientForm({ ...clientForm, companyName: e.target.value })} />
          <Select label="Brand" required value={clientForm.brandId} onChange={(e) => setClientForm({ ...clientForm, brandId: e.target.value })}>
            {state.brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </Select>
          <Input label="Contact Name" value={clientForm.contact.name} onChange={(e) => setClientForm({ ...clientForm, contact: { ...clientForm.contact, name: e.target.value } })} />
          <Input label="Billing Email" type="email" value={clientForm.billingEmail} onChange={(e) => setClientForm({ ...clientForm, billingEmail: e.target.value })} />
          <Input label="Contract Value" type="number" value={clientForm.contractValue} onChange={(e) => setClientForm({ ...clientForm, contractValue: Number(e.target.value) })} />
          <Select label="Status" value={clientForm.status} onChange={(e) => setClientForm({ ...clientForm, status: e.target.value as Client['status'] })}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="prospect">Prospect</option>
          </Select>
          <div className="sm:col-span-2">
            <Textarea label="Notes" value={clientForm.notes} onChange={(e) => setClientForm({ ...clientForm, notes: e.target.value })} />
          </div>
        </div>
        <ModalFooter>
          <Button variant="secondary" onClick={() => setClientModal(false)}>Cancel</Button>
          <Button onClick={saveClient}>{editingClient ? 'Update' : 'Create'} Client</Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}
