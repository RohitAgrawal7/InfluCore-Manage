import {
  Megaphone,
  Users,
  Building2,
  DollarSign,
  TrendingUp,
  ArrowUpRight,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { StatCard } from '../components/ui/StatCard'
import { Card, CardHeader, CardTitle } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { formatCurrency, formatNumber, formatRelativeTime } from '../lib/utils'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts'

export default function Dashboard() {
  const { state } = useApp()

  const activeCampaigns = state.campaigns.filter((c) => c.status === 'active').length
  const totalBudget = state.campaigns.reduce((sum, c) => sum + c.budget, 0)
  const totalSpent = state.campaigns.reduce((sum, c) => sum + c.spent, 0)
  const pendingPayments = state.payments.filter((p) => p.status === 'pending').length
  const avgRoi =
    state.campaigns.filter((c) => c.metrics.roi > 0).reduce((sum, c) => sum + c.metrics.roi, 0) /
      state.campaigns.filter((c) => c.metrics.roi > 0).length || 0

  const campaignChartData = state.campaigns.map((c) => ({
    name: c.name.split(' ').slice(0, 2).join(' '),
    budget: c.budget,
    spent: c.spent,
    roi: c.metrics.roi,
  }))

  const engagementData = [
    { month: 'Jan', engagement: 82000 },
    { month: 'Feb', engagement: 95000 },
    { month: 'Mar', engagement: 98000 },
    { month: 'Apr', engagement: 112000 },
    { month: 'May', engagement: 134000 },
    { month: 'Jun', engagement: 156000 },
  ]

  const recentNotifications = state.notifications.slice(0, 5)

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">
          Welcome back. Here&apos;s an overview of your influencer management platform.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Active Campaigns"
          value={activeCampaigns}
          change={`${state.campaigns.length} total campaigns`}
          changeType="neutral"
          icon={Megaphone}
        />
        <StatCard
          title="Total Influencers"
          value={state.influencers.length}
          change={`${state.influencers.filter((i) => i.status === 'active').length} active`}
          changeType="positive"
          icon={Users}
          iconColor="bg-violet-50 text-violet-600"
        />
        <StatCard
          title="Active Clients"
          value={state.clients.filter((c) => c.status === 'active').length}
          change={`${state.brands.length} brands managed`}
          changeType="neutral"
          icon={Building2}
          iconColor="bg-amber-50 text-amber-600"
        />
        <StatCard
          title="Budget Utilization"
          value={`${Math.round((totalSpent / totalBudget) * 100)}%`}
          change={`${formatCurrency(totalSpent)} of ${formatCurrency(totalBudget)}`}
          changeType="neutral"
          icon={DollarSign}
          iconColor="bg-emerald-50 text-emerald-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Campaign Budget vs Spend</CardTitle>
          </CardHeader>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={campaignChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" tickFormatter={(v) => `$${formatNumber(v)}`} />
              <Tooltip formatter={(v) => formatCurrency(Number(v))} />
              <Bar dataKey="budget" fill="#e0e7ff" radius={[4, 4, 0, 0]} name="Budget" />
              <Bar dataKey="spent" fill="#6366f1" radius={[4, 4, 0, 0]} name="Spent" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Quick Stats</CardTitle>
            <TrendingUp className="h-5 w-5 text-emerald-500" />
          </CardHeader>
          <div className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-slate-100">
              <span className="text-sm text-slate-500">Avg. ROI</span>
              <span className="text-sm font-semibold text-emerald-600">{avgRoi.toFixed(1)}x</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-slate-100">
              <span className="text-sm text-slate-500">Pending Payments</span>
              <span className="text-sm font-semibold text-amber-600">{pendingPayments}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-slate-100">
              <span className="text-sm text-slate-500">Unread Notifications</span>
              <span className="text-sm font-semibold text-brand-600">
                {state.notifications.filter((n) => !n.read).length}
              </span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-sm text-slate-500">Team Members</span>
              <span className="text-sm font-semibold text-slate-900">
                {state.teamMembers.filter((m) => m.status === 'active').length}
              </span>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Engagement Trend</CardTitle>
            <Link to="/reports" className="text-xs text-brand-600 hover:text-brand-700 flex items-center gap-1">
              View reports <ArrowUpRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={engagementData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" tickFormatter={(v) => formatNumber(v)} />
              <Tooltip formatter={(v) => formatNumber(Number(v))} />
              <Line type="monotone" dataKey="engagement" stroke="#6366f1" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Activity</CardTitle>
            <Link to="/notifications" className="text-xs text-brand-600 hover:text-brand-700 flex items-center gap-1">
              View all <ArrowUpRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <div className="space-y-3">
            {recentNotifications.map((n) => (
              <div key={n.id} className="flex items-start gap-3 py-2">
                <div className={`mt-1 h-2 w-2 rounded-full shrink-0 ${n.read ? 'bg-slate-300' : 'bg-brand-500'}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{n.title}</p>
                  <p className="text-xs text-slate-500 truncate">{n.message}</p>
                </div>
                <span className="text-xs text-slate-400 shrink-0">{formatRelativeTime(n.createdAt)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Active Campaigns</CardTitle>
          <Link to="/campaigns" className="text-xs text-brand-600 hover:text-brand-700 flex items-center gap-1">
            Manage campaigns <ArrowUpRight className="h-3 w-3" />
          </Link>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left">
                <th className="pb-3 font-medium text-slate-500">Campaign</th>
                <th className="pb-3 font-medium text-slate-500">Status</th>
                <th className="pb-3 font-medium text-slate-500">Budget</th>
                <th className="pb-3 font-medium text-slate-500">Spent</th>
                <th className="pb-3 font-medium text-slate-500">ROI</th>
              </tr>
            </thead>
            <tbody>
              {state.campaigns
                .filter((c) => c.status === 'active' || c.status === 'draft')
                .map((c) => (
                  <tr key={c.id} className="border-b border-slate-100 last:border-0">
                    <td className="py-3 font-medium text-slate-900">{c.name}</td>
                    <td className="py-3"><Badge status={c.status} /></td>
                    <td className="py-3 text-slate-600">{formatCurrency(c.budget)}</td>
                    <td className="py-3 text-slate-600">{formatCurrency(c.spent)}</td>
                    <td className="py-3 text-emerald-600 font-medium">{c.metrics.roi > 0 ? `${c.metrics.roi}x` : '—'}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
