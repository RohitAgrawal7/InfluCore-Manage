import { useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { PageHeader } from '../components/ui/PageHeader'
import { Card, CardHeader, CardTitle } from '../components/ui/Card'
import { formatCurrency, formatNumber } from '../lib/utils'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from 'recharts'

const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b']

export default function Reports() {
  const { state } = useApp()

  const campaignPerformance = useMemo(
    () =>
      state.campaigns
        .filter((c) => c.metrics.roi > 0)
        .map((c) => ({
          name: c.name.split(' ').slice(0, 3).join(' '),
          roi: c.metrics.roi,
          engagement: c.metrics.engagement,
          reach: c.metrics.reach,
          spent: c.spent,
        })),
    [state.campaigns],
  )

  const clientInsights = useMemo(
    () =>
      state.clients.map((client) => {
        const campaigns = state.campaigns.filter((c) => c.clientId === client.id)
        const totalSpent = campaigns.reduce((s, c) => s + c.spent, 0)
        const avgRoi =
          campaigns.filter((c) => c.metrics.roi > 0).reduce((s, c) => s + c.metrics.roi, 0) /
            campaigns.filter((c) => c.metrics.roi > 0).length || 0
        return { name: client.companyName.split(' ').slice(0, 2).join(' '), spent: totalSpent, roi: avgRoi, campaigns: campaigns.length }
      }),
    [state.clients, state.campaigns],
  )

  const influencerInsights = useMemo(
    () =>
      state.influencers.map((inf) => {
        const campaigns = state.campaigns.filter((c) => c.influencers.some((ci) => ci.influencerId === inf.id))
        const totalFee = campaigns.reduce(
          (s, c) => s + (c.influencers.find((ci) => ci.influencerId === inf.id)?.fee ?? 0),
          0,
        )
        const maxFollowers = Math.max(...inf.platforms.map((p) => p.followers), 0)
        const avgEngagement =
          inf.platforms.reduce((s, p) => s + p.engagementRate, 0) / inf.platforms.length || 0
        return { name: inf.name.split(' ')[0], followers: maxFollowers, engagement: avgEngagement, earnings: totalFee, campaigns: campaigns.length }
      }),
    [state.influencers, state.campaigns],
  )

  const statusDistribution = useMemo(() => {
    const counts: Record<string, number> = {}
    state.campaigns.forEach((c) => {
      counts[c.status] = (counts[c.status] ?? 0) + 1
    })
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
  }, [state.campaigns])

  const monthlyTrend = [
    { month: 'Jan', spend: 12000, revenue: 38000 },
    { month: 'Feb', spend: 18000, revenue: 52000 },
    { month: 'Mar', spend: 35000, revenue: 78000 },
    { month: 'Apr', spend: 45000, revenue: 95000 },
    { month: 'May', spend: 52000, revenue: 112000 },
    { month: 'Jun', spend: 48000, revenue: 108000 },
  ]

  const totalReach = state.campaigns.reduce((s, c) => s + c.metrics.reach, 0)
  const totalEngagement = state.campaigns.reduce((s, c) => s + c.metrics.engagement, 0)
  const avgRoi =
    state.campaigns.filter((c) => c.metrics.roi > 0).reduce((s, c) => s + c.metrics.roi, 0) /
      state.campaigns.filter((c) => c.metrics.roi > 0).length || 0

  return (
    <div>
      <PageHeader
        title="Reports & Analytics"
        description="Campaign performance reports, ROI analytics, and client/influencer insights."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <Card>
          <p className="text-sm text-slate-500">Total Reach</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{formatNumber(totalReach)}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Total Engagement</p>
          <p className="text-2xl font-bold text-brand-600 mt-1">{formatNumber(totalEngagement)}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Average ROI</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{avgRoi.toFixed(1)}x</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader><CardTitle>Campaign ROI Performance</CardTitle></CardHeader>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={campaignPerformance}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#94a3b8" />
              <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <Tooltip />
              <Bar dataKey="roi" fill="#6366f1" radius={[4, 4, 0, 0]} name="ROI" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <CardHeader><CardTitle>Campaign Status Distribution</CardTitle></CardHeader>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={statusDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                {statusDistribution.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <Card className="mb-6">
        <CardHeader><CardTitle>Monthly Spend vs Revenue</CardTitle></CardHeader>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={monthlyTrend}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="month" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" tickFormatter={(v) => `$${formatNumber(v)}`} />
            <Tooltip formatter={(v) => formatCurrency(Number(v))} />
            <Legend />
            <Line type="monotone" dataKey="spend" stroke="#f59e0b" strokeWidth={2} name="Spend" />
            <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} name="Revenue" />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Client-wise Insights</CardTitle></CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="pb-3 text-left font-medium text-slate-500">Client</th>
                  <th className="pb-3 text-left font-medium text-slate-500">Campaigns</th>
                  <th className="pb-3 text-left font-medium text-slate-500">Spent</th>
                  <th className="pb-3 text-left font-medium text-slate-500">Avg ROI</th>
                </tr>
              </thead>
              <tbody>
                {clientInsights.map((c) => (
                  <tr key={c.name} className="border-b border-slate-100">
                    <td className="py-3 font-medium text-slate-900">{c.name}</td>
                    <td className="py-3 text-slate-600">{c.campaigns}</td>
                    <td className="py-3 text-slate-600">{formatCurrency(c.spent)}</td>
                    <td className="py-3 text-emerald-600 font-medium">{c.roi > 0 ? `${c.roi.toFixed(1)}x` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <CardHeader><CardTitle>Influencer-wise Insights</CardTitle></CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="pb-3 text-left font-medium text-slate-500">Influencer</th>
                  <th className="pb-3 text-left font-medium text-slate-500">Followers</th>
                  <th className="pb-3 text-left font-medium text-slate-500">Engagement</th>
                  <th className="pb-3 text-left font-medium text-slate-500">Earnings</th>
                </tr>
              </thead>
              <tbody>
                {influencerInsights.map((inf) => (
                  <tr key={inf.name} className="border-b border-slate-100">
                    <td className="py-3 font-medium text-slate-900">{inf.name}</td>
                    <td className="py-3 text-slate-600">{formatNumber(inf.followers)}</td>
                    <td className="py-3 text-slate-600">{inf.engagement.toFixed(1)}%</td>
                    <td className="py-3 font-medium text-slate-900">{formatCurrency(inf.earnings)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  )
}
