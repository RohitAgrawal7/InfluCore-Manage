import { useState } from 'react'
import { Plus, Pencil, CreditCard, FileText } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { PageHeader } from '../components/ui/PageHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Modal, ModalFooter } from '../components/ui/Modal'
import { Input, Select, Textarea } from '../components/ui/FormFields'
import { formatCurrency, formatDate } from '../lib/utils'
import type { Payment, Invoice, PaymentStatus, InvoiceStatus } from '../types'

export default function Payments() {
  const { state, dispatch, generateId } = useApp()
  const [tab, setTab] = useState<'payments' | 'invoices'>('payments')
  const [paymentModal, setPaymentModal] = useState(false)
  const [invoiceModal, setInvoiceModal] = useState(false)
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null)
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null)

  const [paymentForm, setPaymentForm] = useState({
    campaignId: '',
    influencerId: '',
    amount: 0,
    status: 'pending' as PaymentStatus,
    dueDate: '',
    notes: '',
  })

  const [invoiceForm, setInvoiceForm] = useState({
    clientId: '',
    campaignId: '',
    description: '',
    amount: 0,
    tax: 0,
    status: 'draft' as InvoiceStatus,
    dueDate: '',
    notes: '',
  })

  const getCampaignName = (id: string) => state.campaigns.find((c) => c.id === id)?.name ?? '—'
  const getInfluencerName = (id: string) => state.influencers.find((i) => i.id === id)?.name ?? '—'
  const getClientName = (id: string) => state.clients.find((c) => c.id === id)?.companyName ?? '—'

  const totalPending = state.payments.filter((p) => p.status === 'pending').reduce((s, p) => s + p.amount, 0)
  const totalPaid = state.payments.filter((p) => p.status === 'paid').reduce((s, p) => s + p.amount, 0)
  const totalInvoiced = state.invoices.reduce((s, i) => s + i.total, 0)

  const savePayment = () => {
    const now = new Date().toISOString()
    if (editingPayment) {
      dispatch({
        type: 'UPDATE_PAYMENT',
        payload: {
          ...editingPayment,
          ...paymentForm,
          paidDate: paymentForm.status === 'paid' ? now : editingPayment.paidDate,
        },
      })
    } else {
      dispatch({
        type: 'ADD_PAYMENT',
        payload: {
          id: generateId('pay'),
          ...paymentForm,
          currency: 'USD',
          createdAt: now,
        },
      })
    }
    setPaymentModal(false)
  }

  const saveInvoice = () => {
    const now = new Date().toISOString()
    const subtotal = invoiceForm.amount
    const tax = invoiceForm.tax
    const total = subtotal + tax
    const lineItems = [{ description: invoiceForm.description, quantity: 1, unitPrice: subtotal, total: subtotal }]

    if (editingInvoice) {
      dispatch({
        type: 'UPDATE_INVOICE',
        payload: {
          ...editingInvoice,
          clientId: invoiceForm.clientId,
          campaignId: invoiceForm.campaignId || undefined,
          lineItems,
          subtotal,
          tax,
          total,
          status: invoiceForm.status,
          dueDate: invoiceForm.dueDate,
          notes: invoiceForm.notes,
        },
      })
    } else {
      dispatch({
        type: 'ADD_INVOICE',
        payload: {
          id: generateId('inv'),
          invoiceNumber: `INV-2026-${String(state.invoices.length + 1).padStart(4, '0')}`,
          clientId: invoiceForm.clientId,
          campaignId: invoiceForm.campaignId || undefined,
          lineItems,
          subtotal,
          tax,
          total,
          status: invoiceForm.status,
          issueDate: now.split('T')[0],
          dueDate: invoiceForm.dueDate,
          notes: invoiceForm.notes,
          createdAt: now,
        },
      })
    }
    setInvoiceModal(false)
  }

  const markPaymentPaid = (payment: Payment) => {
    dispatch({
      type: 'UPDATE_PAYMENT',
      payload: { ...payment, status: 'paid', paidDate: new Date().toISOString().split('T')[0], method: 'Bank Transfer' },
    })
  }

  return (
    <div>
      <PageHeader
        title="Payments & Invoices"
        description="Track influencer payments, generate invoices, and manage client billing history."
        actions={
          <Button onClick={() => tab === 'payments' ? setPaymentModal(true) : setInvoiceModal(true)}>
            <Plus className="h-4 w-4" /> Add {tab === 'payments' ? 'Payment' : 'Invoice'}
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card>
          <p className="text-sm text-slate-500">Pending Payments</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{formatCurrency(totalPending)}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Total Paid</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{formatCurrency(totalPaid)}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Total Invoiced</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{formatCurrency(totalInvoiced)}</p>
        </Card>
      </div>

      <div className="flex rounded-lg border border-slate-200 bg-white p-1 mb-6 w-fit">
        {(['payments', 'invoices'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors capitalize ${
              tab === t ? 'bg-brand-600 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t === 'payments' ? <CreditCard className="h-4 w-4" /> : <FileText className="h-4 w-4" />}
            {t}
          </button>
        ))}
      </div>

      {tab === 'payments' ? (
        <Card padding={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-6 py-3 text-left font-medium text-slate-500">Influencer</th>
                  <th className="px-6 py-3 text-left font-medium text-slate-500">Campaign</th>
                  <th className="px-6 py-3 text-left font-medium text-slate-500">Amount</th>
                  <th className="px-6 py-3 text-left font-medium text-slate-500">Due Date</th>
                  <th className="px-6 py-3 text-left font-medium text-slate-500">Status</th>
                  <th className="px-6 py-3 text-right font-medium text-slate-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {state.payments.map((p) => (
                  <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-900">{getInfluencerName(p.influencerId)}</td>
                    <td className="px-6 py-4 text-slate-600">{getCampaignName(p.campaignId)}</td>
                    <td className="px-6 py-4 font-medium text-slate-900">{formatCurrency(p.amount)}</td>
                    <td className="px-6 py-4 text-slate-600">{formatDate(p.dueDate)}</td>
                    <td className="px-6 py-4"><Badge status={p.status} /></td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-1">
                        {p.status === 'pending' && (
                          <Button variant="secondary" size="sm" onClick={() => markPaymentPaid(p)}>Mark Paid</Button>
                        )}
                        <Button variant="ghost" size="sm" onClick={() => {
                          setEditingPayment(p)
                          setPaymentForm({ campaignId: p.campaignId, influencerId: p.influencerId, amount: p.amount, status: p.status, dueDate: p.dueDate, notes: p.notes })
                          setPaymentModal(true)
                        }}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <Card padding={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-6 py-3 text-left font-medium text-slate-500">Invoice #</th>
                  <th className="px-6 py-3 text-left font-medium text-slate-500">Client</th>
                  <th className="px-6 py-3 text-left font-medium text-slate-500">Total</th>
                  <th className="px-6 py-3 text-left font-medium text-slate-500">Issue Date</th>
                  <th className="px-6 py-3 text-left font-medium text-slate-500">Due Date</th>
                  <th className="px-6 py-3 text-left font-medium text-slate-500">Status</th>
                  <th className="px-6 py-3 text-right font-medium text-slate-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {state.invoices.map((inv) => (
                  <tr key={inv.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-900">{inv.invoiceNumber}</td>
                    <td className="px-6 py-4 text-slate-600">{getClientName(inv.clientId)}</td>
                    <td className="px-6 py-4 font-medium text-slate-900">{formatCurrency(inv.total)}</td>
                    <td className="px-6 py-4 text-slate-600">{formatDate(inv.issueDate)}</td>
                    <td className="px-6 py-4 text-slate-600">{formatDate(inv.dueDate)}</td>
                    <td className="px-6 py-4"><Badge status={inv.status} /></td>
                    <td className="px-6 py-4 text-right">
                      <Button variant="ghost" size="sm" onClick={() => {
                        setEditingInvoice(inv)
                        setInvoiceForm({
                          clientId: inv.clientId,
                          campaignId: inv.campaignId ?? '',
                          description: inv.lineItems[0]?.description ?? '',
                          amount: inv.subtotal,
                          tax: inv.tax,
                          status: inv.status,
                          dueDate: inv.dueDate,
                          notes: inv.notes,
                        })
                        setInvoiceModal(true)
                      }}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal open={paymentModal} onClose={() => { setPaymentModal(false); setEditingPayment(null) }} title={editingPayment ? 'Edit Payment' : 'Add Payment'}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select label="Campaign" value={paymentForm.campaignId} onChange={(e) => setPaymentForm({ ...paymentForm, campaignId: e.target.value })}>
            {state.campaigns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <Select label="Influencer" value={paymentForm.influencerId} onChange={(e) => setPaymentForm({ ...paymentForm, influencerId: e.target.value })}>
            {state.influencers.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
          </Select>
          <Input label="Amount ($)" type="number" value={paymentForm.amount} onChange={(e) => setPaymentForm({ ...paymentForm, amount: Number(e.target.value) })} />
          <Input label="Due Date" type="date" value={paymentForm.dueDate} onChange={(e) => setPaymentForm({ ...paymentForm, dueDate: e.target.value })} />
          <Select label="Status" value={paymentForm.status} onChange={(e) => setPaymentForm({ ...paymentForm, status: e.target.value as PaymentStatus })}>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
          </Select>
          <div className="sm:col-span-2">
            <Textarea label="Notes" value={paymentForm.notes} onChange={(e) => setPaymentForm({ ...paymentForm, notes: e.target.value })} />
          </div>
        </div>
        <ModalFooter>
          <Button variant="secondary" onClick={() => setPaymentModal(false)}>Cancel</Button>
          <Button onClick={savePayment}>{editingPayment ? 'Update' : 'Create'} Payment</Button>
        </ModalFooter>
      </Modal>

      <Modal open={invoiceModal} onClose={() => { setInvoiceModal(false); setEditingInvoice(null) }} title={editingInvoice ? 'Edit Invoice' : 'Create Invoice'}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select label="Client" value={invoiceForm.clientId} onChange={(e) => setInvoiceForm({ ...invoiceForm, clientId: e.target.value })}>
            {state.clients.map((c) => <option key={c.id} value={c.id}>{c.companyName}</option>)}
          </Select>
          <Select label="Campaign (optional)" value={invoiceForm.campaignId} onChange={(e) => setInvoiceForm({ ...invoiceForm, campaignId: e.target.value })}>
            <option value="">None</option>
            {state.campaigns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <Input label="Description" value={invoiceForm.description} onChange={(e) => setInvoiceForm({ ...invoiceForm, description: e.target.value })} className="sm:col-span-2" />
          <Input label="Amount ($)" type="number" value={invoiceForm.amount} onChange={(e) => setInvoiceForm({ ...invoiceForm, amount: Number(e.target.value) })} />
          <Input label="Tax ($)" type="number" value={invoiceForm.tax} onChange={(e) => setInvoiceForm({ ...invoiceForm, tax: Number(e.target.value) })} />
          <Input label="Due Date" type="date" value={invoiceForm.dueDate} onChange={(e) => setInvoiceForm({ ...invoiceForm, dueDate: e.target.value })} />
          <Select label="Status" value={invoiceForm.status} onChange={(e) => setInvoiceForm({ ...invoiceForm, status: e.target.value as InvoiceStatus })}>
            <option value="draft">Draft</option>
            <option value="sent">Sent</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
          </Select>
        </div>
        <ModalFooter>
          <Button variant="secondary" onClick={() => setInvoiceModal(false)}>Cancel</Button>
          <Button onClick={saveInvoice}>{editingInvoice ? 'Update' : 'Create'} Invoice</Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}
