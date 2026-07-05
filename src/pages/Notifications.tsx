import { useState } from 'react'
import { Bell, MessageSquare, Send, CheckCheck } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { PageHeader } from '../components/ui/PageHeader'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Modal, ModalFooter } from '../components/ui/Modal'
import { Input, Textarea } from '../components/ui/FormFields'
import { formatRelativeTime } from '../lib/utils'
import type { Message } from '../types'

const typeIcons: Record<string, string> = {
  campaign: 'bg-blue-100 text-blue-600',
  payment: 'bg-emerald-100 text-emerald-600',
  approval: 'bg-amber-100 text-amber-600',
  reminder: 'bg-violet-100 text-violet-600',
  system: 'bg-slate-100 text-slate-600',
}

export default function Notifications() {
  const { state, dispatch, generateId } = useApp()
  const [tab, setTab] = useState<'notifications' | 'messages'>('notifications')
  const [composeOpen, setComposeOpen] = useState(false)
  const [messageForm, setMessageForm] = useState({
    recipientId: '',
    subject: '',
    body: '',
    campaignId: '',
  })

  const unreadNotifications = state.notifications.filter((n) => !n.read)
  const unreadMessages = state.messages.filter((m) => !m.read)

  const sendMessage = () => {
    const recipient = state.influencers.find((i) => i.id === messageForm.recipientId)
    if (!recipient) return

    const msg: Message = {
      id: generateId('msg'),
      campaignId: messageForm.campaignId || undefined,
      senderId: 'user-1',
      senderName: 'Admin User',
      recipientId: recipient.id,
      recipientName: recipient.name,
      subject: messageForm.subject,
      body: messageForm.body,
      read: false,
      createdAt: new Date().toISOString(),
    }
    dispatch({ type: 'ADD_MESSAGE', payload: msg })
    setComposeOpen(false)
    setMessageForm({ recipientId: '', subject: '', body: '', campaignId: '' })
  }

  return (
    <div>
      <PageHeader
        title="Communication & Notifications"
        description="In-app notifications, campaign updates, reminders, and centralized messaging."
        actions={
          tab === 'messages' ? (
            <Button onClick={() => setComposeOpen(true)}>
              <Send className="h-4 w-4" /> Compose Message
            </Button>
          ) : unreadNotifications.length > 0 ? (
            <Button variant="secondary" onClick={() => dispatch({ type: 'MARK_ALL_NOTIFICATIONS_READ' })}>
              <CheckCheck className="h-4 w-4" /> Mark All Read
            </Button>
          ) : undefined
        }
      />

      <div className="flex rounded-lg border border-slate-200 bg-white p-1 mb-6 w-fit">
        {([
          { key: 'notifications' as const, label: 'Notifications', count: unreadNotifications.length },
          { key: 'messages' as const, label: 'Messages', count: unreadMessages.length },
        ]).map(({ key, label, count }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              tab === key ? 'bg-brand-600 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {label}
            {count > 0 && (
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${tab === key ? 'bg-white/20' : 'bg-red-100 text-red-600'}`}>
                {count}
              </span>
            )}
          </button>
        ))}
      </div>

      {tab === 'notifications' ? (
        <div className="space-y-3">
          {state.notifications.map((n) => (
            <Card
              key={n.id}
              className={`cursor-pointer transition-colors ${!n.read ? 'border-brand-200 bg-brand-50/30' : ''}`}
              onClick={() => dispatch({ type: 'MARK_NOTIFICATION_READ', payload: n.id })}
            >
              <div className="flex items-start gap-4">
                <div className={`rounded-lg p-2.5 shrink-0 ${typeIcons[n.type] ?? typeIcons.system}`}>
                  <Bell className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium text-slate-900">{n.title}</h3>
                    {!n.read && <span className="h-2 w-2 rounded-full bg-brand-500" />}
                  </div>
                  <p className="text-sm text-slate-600 mt-0.5">{n.message}</p>
                  <p className="text-xs text-slate-400 mt-2">{formatRelativeTime(n.createdAt)}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {state.messages.length === 0 ? (
            <Card>
              <div className="text-center py-12">
                <MessageSquare className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500">No messages yet. Start a conversation with an influencer.</p>
              </div>
            </Card>
          ) : (
            state.messages.map((m) => (
              <Card key={m.id} className={!m.read ? 'border-brand-200' : ''}>
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-slate-900">{m.subject}</span>
                      {!m.read && <span className="h-2 w-2 rounded-full bg-brand-500" />}
                    </div>
                    <p className="text-sm text-slate-500 mt-0.5">
                      {m.senderName} → {m.recipientName}
                    </p>
                    <p className="text-sm text-slate-600 mt-2">{m.body}</p>
                  </div>
                  <span className="text-xs text-slate-400 shrink-0">{formatRelativeTime(m.createdAt)}</span>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      <Modal open={composeOpen} onClose={() => setComposeOpen(false)} title="Compose Message">
        <div className="space-y-4">
          <select
            className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            value={messageForm.recipientId}
            onChange={(e) => setMessageForm({ ...messageForm, recipientId: e.target.value })}
          >
            <option value="">Select influencer...</option>
            {state.influencers.map((i) => (
              <option key={i.id} value={i.id}>{i.name}</option>
            ))}
          </select>
          <select
            className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            value={messageForm.campaignId}
            onChange={(e) => setMessageForm({ ...messageForm, campaignId: e.target.value })}
          >
            <option value="">Link to campaign (optional)</option>
            {state.campaigns.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <Input label="Subject" value={messageForm.subject} onChange={(e) => setMessageForm({ ...messageForm, subject: e.target.value })} />
          <Textarea label="Message" value={messageForm.body} onChange={(e) => setMessageForm({ ...messageForm, body: e.target.value })} />
        </div>
        <ModalFooter>
          <Button variant="secondary" onClick={() => setComposeOpen(false)}>Cancel</Button>
          <Button onClick={sendMessage} disabled={!messageForm.recipientId || !messageForm.subject}>
            <Send className="h-4 w-4" /> Send
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}
