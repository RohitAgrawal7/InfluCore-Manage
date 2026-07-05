import { useState } from 'react'
import { Shield, Cloud, Lock, Users, Plus, Pencil } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { PageHeader } from '../components/ui/PageHeader'
import { Button } from '../components/ui/Button'
import { Card, CardHeader, CardTitle } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Modal, ModalFooter } from '../components/ui/Modal'
import { Input, Select } from '../components/ui/FormFields'
import { roleLabels, formatRelativeTime } from '../lib/utils'
import type { TeamMember, UserRole } from '../types'

export default function Admin() {
  const { state, dispatch, generateId } = useApp()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<TeamMember | null>(null)
  const [form, setForm] = useState({ name: '', email: '', role: 'viewer' as UserRole, status: 'active' as TeamMember['status'] })

  const openForm = (member?: TeamMember) => {
    if (member) {
      setEditing(member)
      setForm({ name: member.name, email: member.email, role: member.role, status: member.status })
    } else {
      setEditing(null)
      setForm({ name: '', email: '', role: 'viewer', status: 'active' })
    }
    setModalOpen(true)
  }

  const save = () => {
    const now = new Date().toISOString()
    if (editing) {
      dispatch({ type: 'UPDATE_TEAM_MEMBER', payload: { ...editing, ...form } })
    } else {
      dispatch({
        type: 'ADD_TEAM_MEMBER',
        payload: { id: generateId('user'), ...form, lastActive: now },
      })
    }
    setModalOpen(false)
  }

  const securityFeatures = [
    { icon: Shield, title: 'Role-Based Access Control', description: 'Granular permissions for admin, manager, coordinator, and viewer roles.' },
    { icon: Cloud, title: 'Secure Cloud Storage', description: 'All contracts, KYC documents, and media assets stored with encryption at rest.' },
    { icon: Lock, title: 'Data Protection', description: 'Client and influencer data protected with AES-256 encryption and regular backups.' },
    { icon: Users, title: 'Team Management', description: 'Add, edit, and deactivate team members with role-specific access levels.' },
  ]

  return (
    <div>
      <PageHeader
        title="Admin & Security"
        description="Role-based access for your team. Secure cloud storage with regular backups."
        actions={
          <Button onClick={() => openForm()}>
            <Plus className="h-4 w-4" /> Add Team Member
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {securityFeatures.map(({ icon: Icon, title, description }) => (
          <Card key={title}>
            <div className="rounded-lg bg-brand-50 p-3 w-fit mb-3">
              <Icon className="h-6 w-6 text-brand-600" />
            </div>
            <h3 className="font-semibold text-slate-900 text-sm">{title}</h3>
            <p className="text-xs text-slate-500 mt-1">{description}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader><CardTitle>System Status</CardTitle></CardHeader>
          <div className="space-y-3">
            {[
              { label: 'Cloud Storage', status: 'Operational', color: 'text-emerald-600' },
              { label: 'Last Backup', status: '2 hours ago', color: 'text-slate-600' },
              { label: 'Encryption', status: 'AES-256 Active', color: 'text-emerald-600' },
              { label: 'API Status', status: 'All systems go', color: 'text-emerald-600' },
            ].map((item) => (
              <div key={item.label} className="flex justify-between items-center py-2 border-b border-slate-100 last:border-0">
                <span className="text-sm text-slate-500">{item.label}</span>
                <span className={`text-sm font-medium ${item.color}`}>{item.status}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Role Permissions</CardTitle></CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="pb-3 text-left font-medium text-slate-500">Permission</th>
                  <th className="pb-3 text-center font-medium text-slate-500">Admin</th>
                  <th className="pb-3 text-center font-medium text-slate-500">Manager</th>
                  <th className="pb-3 text-center font-medium text-slate-500">Coordinator</th>
                  <th className="pb-3 text-center font-medium text-slate-500">Viewer</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { perm: 'Manage Brands & Clients', roles: [true, true, true, false] },
                  { perm: 'Manage Influencers', roles: [true, true, true, false] },
                  { perm: 'Create Campaigns', roles: [true, true, true, false] },
                  { perm: 'Process Payments', roles: [true, true, false, false] },
                  { perm: 'View Reports', roles: [true, true, true, true] },
                  { perm: 'Manage Team', roles: [true, false, false, false] },
                  { perm: 'System Settings', roles: [true, false, false, false] },
                ].map((row) => (
                  <tr key={row.perm} className="border-b border-slate-100">
                    <td className="py-2.5 text-slate-700">{row.perm}</td>
                    {row.roles.map((allowed, i) => (
                      <td key={i} className="py-2.5 text-center">
                        {allowed ? (
                          <span className="text-emerald-600">✓</span>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <Card padding={false}>
        <div className="px-6 py-4 border-b border-slate-200">
          <CardTitle>Team Members</CardTitle>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="px-6 py-3 text-left font-medium text-slate-500">Name</th>
                <th className="px-6 py-3 text-left font-medium text-slate-500">Email</th>
                <th className="px-6 py-3 text-left font-medium text-slate-500">Role</th>
                <th className="px-6 py-3 text-left font-medium text-slate-500">Status</th>
                <th className="px-6 py-3 text-left font-medium text-slate-500">Last Active</th>
                <th className="px-6 py-3 text-right font-medium text-slate-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {state.teamMembers.map((member) => (
                <tr key={member.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 text-xs font-bold">
                        {member.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                      </div>
                      <span className="font-medium text-slate-900">{member.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{member.email}</td>
                  <td className="px-6 py-4 text-slate-600">{roleLabels[member.role]}</td>
                  <td className="px-6 py-4"><Badge status={member.status} /></td>
                  <td className="px-6 py-4 text-slate-500">{formatRelativeTime(member.lastActive)}</td>
                  <td className="px-6 py-4 text-right">
                    <Button variant="ghost" size="sm" onClick={() => openForm(member)}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Team Member' : 'Add Team Member'}>
        <div className="space-y-4">
          <Input label="Full Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Select label="Role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}>
            <option value="admin">Administrator</option>
            <option value="manager">Manager</option>
            <option value="coordinator">Coordinator</option>
            <option value="viewer">Viewer</option>
          </Select>
          <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as TeamMember['status'] })}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </Select>
        </div>
        <ModalFooter>
          <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
          <Button onClick={save}>{editing ? 'Update' : 'Add'} Member</Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}
