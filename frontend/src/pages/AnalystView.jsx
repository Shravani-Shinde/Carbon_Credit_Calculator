import { useState, useEffect } from 'react'
import api from '../api'
import { useAuth } from '../AuthContext'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid
} from 'recharts'
import { TrendingUp, TrendingDown, BarChart2, Globe, AlertTriangle, CheckCircle } from 'lucide-react'

const COLORS = ['#4ade80', '#60a5fa', '#fb923c', '#f87171', '#c084fc', '#fbbf24', '#34d399']

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div style={{ background: 'var(--card2)', border: '1px solid var(--border2)', borderRadius: 8, padding: '10px 14px' }}>
        <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 4 }}>{label}</div>
        {payload.map((p, i) => (
          <div key={i} style={{ fontSize: 13, color: p.color, fontWeight: 600 }}>
            {p.name}: {typeof p.value === 'number' ? p.value.toFixed(2) : p.value} kg CO₂
          </div>
        ))}
      </div>
    )
  }
  return null
}

export default function AnalystView() {
  const { user } = useAuth()
  const [summary, setSummary] = useState(null)
  const [records, setRecords] = useState([])
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('overview')

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/summary'),
      api.get('/emissions/records'),
      api.get('/reports/')
    ]).then(([s, r, rep]) => {
      setSummary(s.data)
      setRecords(r.data)
      setReports(rep.data)
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="loader-full"><div className="spinner" /></div>

  // Derived analytics
  const byCategory = summary?.by_category || []
  const monthly = summary?.monthly_trend || []

  // Category breakdown with percentages
  const totalEmissions = byCategory.reduce((s, c) => s + c.total, 0)
  const categoryWithPct = byCategory.map(c => ({
    ...c,
    pct: totalEmissions > 0 ? ((c.total / totalEmissions) * 100).toFixed(1) : 0
  }))

  // Month-over-month change
  const lastTwo = monthly.slice(-2)
  const momChange = lastTwo.length === 2 && lastTwo[0].total > 0
    ? (((lastTwo[1].total - lastTwo[0].total) / lastTwo[0].total) * 100).toFixed(1)
    : null

  // User activity distribution
  const topEmitters = summary?.top_emitters || []

  // Compliance level (mock logic based on data)
  const avgMonthly = monthly.length > 0 ? monthly.reduce((s, m) => s + m.total, 0) / monthly.length : 0
  const complianceStatus = avgMonthly < 5000 ? 'Compliant' : avgMonthly < 15000 ? 'Moderate' : 'High Risk'
  const complianceColor = { Compliant: 'badge-green', Moderate: 'badge-orange', 'High Risk': 'badge-red' }

  return (
    <>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div className="page-title">
              {user?.role === 'authority' ? 'Regulatory Overview' : 'Environmental Analytics'}
            </div>
            <div className="page-subtitle">
              {user?.role === 'authority'
                ? 'Monitor compliance, emissions data, and policy-relevant trends'
                : 'Deep-dive analysis of aggregated emission data across all users'}
            </div>
          </div>
          <span className={`badge ${complianceColor[complianceStatus]}`} style={{ fontSize: 13, padding: '5px 14px' }}>
            {complianceStatus}
          </span>
        </div>
      </div>

      <div className="page-content">
        {/* KPI Cards */}
        <div className="stats-grid">
          <div className="stat-card green">
            <div className="stat-icon green"><Globe size={18} /></div>
            <div className="stat-value">{(totalEmissions / 1000).toFixed(2)}t</div>
            <div className="stat-label">Total CO₂ (All Users)</div>
          </div>
          <div className="stat-card blue">
            <div className="stat-icon blue"><BarChart2 size={18} /></div>
            <div className="stat-value">{summary?.record_count || 0}</div>
            <div className="stat-label">Total Records</div>
          </div>
          <div className={`stat-card ${momChange > 0 ? 'red' : 'green'}`}>
            <div className={`stat-icon ${momChange > 0 ? 'red' : 'green'}`}>
              {momChange > 0 ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
            </div>
            <div className="stat-value">{momChange !== null ? `${Math.abs(momChange)}%` : 'N/A'}</div>
            <div className="stat-label">Month-over-Month Change</div>
            {momChange !== null && (
              <div className={`stat-change ${momChange > 0 ? 'up' : 'down'}`}>
                {momChange > 0 ? 'Increase' : 'Decrease'} vs last month
              </div>
            )}
          </div>
          <div className="stat-card orange">
            <div className="stat-icon orange"><AlertTriangle size={18} /></div>
            <div className="stat-value">{records.filter(r => !r.verified).length}</div>
            <div className="stat-label">Pending Verification</div>
          </div>
          <div className="stat-card purple">
            <div className="stat-icon purple"><CheckCircle size={18} /></div>
            <div className="stat-value">{reports.length}</div>
            <div className="stat-label">Reports Submitted</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs">
          {['overview', 'trends', 'breakdown', 'records', 'reports'].map(t => (
            <button key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {/* OVERVIEW TAB */}
        {tab === 'overview' && (
          <div>
            <div className="grid-2" style={{ marginBottom: 20 }}>
              <div className="card">
                <div className="card-title">Emission Trend (Monthly)</div>
                <div className="chart-wrapper">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={monthly}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                      <XAxis dataKey="month" stroke="var(--text3)" fontSize={11} tickLine={false} />
                      <YAxis stroke="var(--text3)" fontSize={11} tickLine={false} axisLine={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Line type="monotone" dataKey="total" stroke="#4ade80" strokeWidth={2.5}
                        dot={{ fill: '#4ade80', r: 4 }} name="Emissions" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="card">
                <div className="card-title">Category Distribution</div>
                <div className="chart-wrapper">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={categoryWithPct} dataKey="total" nameKey="category"
                        cx="50%" cy="50%" outerRadius={85} innerRadius={40}>
                        {categoryWithPct.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip formatter={(v) => `${v.toFixed(1)} kg`} />
                      <Legend wrapperStyle={{ fontSize: 11, color: 'var(--text3)' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {topEmitters.length > 0 && (
              <div className="card">
                <div className="card-title">Top Emitters</div>
                <div style={{ height: 200 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={topEmitters} layout="vertical" margin={{ left: 20 }}>
                      <XAxis type="number" stroke="var(--text3)" fontSize={11} tickLine={false} />
                      <YAxis type="category" dataKey="name" stroke="var(--text3)" fontSize={11}
                        tickLine={false} width={130} />
                      <Tooltip formatter={(v) => `${v.toFixed(1)} kg CO₂`} />
                      <Bar dataKey="total" fill="#4ade80" radius={[0, 6, 6, 0]} name="CO₂" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TRENDS TAB */}
        {tab === 'trends' && (
          <div className="card">
            <div className="card-title">Monthly Emission Analysis</div>
            <div style={{ height: 320, marginBottom: 24 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthly}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="month" stroke="var(--text3)" fontSize={11} tickLine={false} />
                  <YAxis stroke="var(--text3)" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="total" fill="#4ade80" radius={[4, 4, 0, 0]} name="Emissions" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="card-title" style={{ marginTop: 8 }}>Month-by-Month Summary</div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Total CO₂ (kg)</th>
                    <th>vs Previous</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {monthly.map((m, i) => {
                    const prev = monthly[i - 1]
                    const change = prev && prev.total > 0
                      ? (((m.total - prev.total) / prev.total) * 100).toFixed(1)
                      : null
                    return (
                      <tr key={m.month}>
                        <td style={{ color: 'var(--text)', fontWeight: 500 }}>{m.month}</td>
                        <td style={{ color: 'var(--primary)', fontWeight: 600 }}>{m.total.toFixed(2)}</td>
                        <td>
                          {change !== null ? (
                            <span style={{ color: change > 0 ? 'var(--danger)' : 'var(--primary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                              {change > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                              {Math.abs(change)}%
                            </span>
                          ) : '-'}
                        </td>
                        <td>
                          <span className={`badge ${change === null ? 'badge-blue' : change > 10 ? 'badge-red' : change > 0 ? 'badge-orange' : 'badge-green'}`}>
                            {change === null ? 'Baseline' : change > 10 ? 'High Rise' : change > 0 ? 'Rising' : 'Declining'}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* BREAKDOWN TAB */}
        {tab === 'breakdown' && (
          <div>
            <div className="grid-2">
              <div className="card">
                <div className="card-title">Category Emissions Detail</div>
                <div style={{ height: 260, marginBottom: 16 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryWithPct}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                      <XAxis dataKey="category" stroke="var(--text3)" fontSize={10} tickLine={false} />
                      <YAxis stroke="var(--text3)" fontSize={11} tickLine={false} axisLine={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="total" radius={[4, 4, 0, 0]} name="Emissions">
                        {categoryWithPct.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Category</th><th>Total (kg)</th><th>Share</th></tr></thead>
                    <tbody>
                      {categoryWithPct.sort((a, b) => b.total - a.total).map((c, i) => (
                        <tr key={c.category}>
                          <td>
                            <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: COLORS[i % COLORS.length], marginRight: 8 }} />
                            {c.category}
                          </td>
                          <td style={{ color: 'var(--primary)', fontWeight: 600 }}>{c.total.toFixed(2)}</td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <div className="progress-bar" style={{ width: 80 }}>
                                <div className="progress-fill" style={{ width: `${c.pct}%`, background: COLORS[i % COLORS.length] }} />
                              </div>
                              <span style={{ fontSize: 12, color: 'var(--text3)' }}>{c.pct}%</span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="card">
                <div className="card-title">Compliance Assessment</div>
                <div style={{ padding: '16px 0' }}>
                  {[
                    { label: 'Data Completeness', value: Math.min(100, (records.length / 10) * 10), color: '#4ade80' },
                    { label: 'Verification Rate', value: records.length > 0 ? Math.round((records.filter(r => r.verified).length / records.length) * 100) : 0, color: '#60a5fa' },
                    { label: 'Report Submission', value: Math.min(100, reports.length * 20), color: '#fb923c' },
                    { label: 'Emission Reduction', value: momChange !== null && momChange < 0 ? 80 : 30, color: '#c084fc' },
                  ].map(item => (
                    <div key={item.label} style={{ marginBottom: 20 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <span style={{ fontSize: 13, color: 'var(--text2)' }}>{item.label}</span>
                        <span style={{ fontSize: 13, fontWeight: 600, color: item.color }}>{item.value}%</span>
                      </div>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${item.value}%`, background: item.color }} />
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ padding: 16, background: 'var(--bg3)', borderRadius: 10, marginTop: 8 }}>
                  <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 8 }}>OVERALL STATUS</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className={`badge ${complianceColor[complianceStatus]}`} style={{ fontSize: 13, padding: '4px 12px' }}>
                      {complianceStatus}
                    </span>
                    <span style={{ fontSize: 12, color: 'var(--text3)' }}>
                      Based on monthly average of {avgMonthly.toFixed(0)} kg CO₂
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* RECORDS TAB */}
        {tab === 'records' && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div className="card-title" style={{ marginBottom: 0 }}>All Emission Records</div>
              <span style={{ fontSize: 12, color: 'var(--text3)' }}>{records.length} records</span>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Date</th>
                    <th>Category</th>
                    <th>Activity</th>
                    <th>Qty</th>
                    <th>CO₂ (kg)</th>
                    <th>Verified</th>
                  </tr>
                </thead>
                <tbody>
                  {records.slice(0, 100).map(r => (
                    <tr key={r.id}>
                      <td>
                        <div style={{ fontWeight: 500, color: 'var(--text)' }}>{r.user_name}</div>
                        {r.organization && <div style={{ fontSize: 11, color: 'var(--text3)' }}>{r.organization}</div>}
                      </td>
                      <td style={{ fontSize: 12 }}>{r.date}</td>
                      <td><span className="badge badge-blue">{r.category}</span></td>
                      <td style={{ fontSize: 12, maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {r.activity}
                      </td>
                      <td>{r.quantity} {r.unit}</td>
                      <td style={{ fontWeight: 600, color: 'var(--primary)' }}>{r.emission_kg.toFixed(3)}</td>
                      <td>
                        {r.verified
                          ? <span className="badge badge-green">✓ Yes</span>
                          : <span className="badge badge-orange">Pending</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* REPORTS TAB */}
        {tab === 'reports' && (
          <div className="card">
            <div className="card-title">Submitted Reports</div>
            {reports.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 40, color: 'var(--text3)' }}>No reports submitted yet</div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Author</th>
                      <th>Period</th>
                      <th>Total CO₂</th>
                      <th>Type</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reports.map(r => (
                      <tr key={r.id}>
                        <td style={{ color: 'var(--text)', fontWeight: 500 }}>{r.title}</td>
                        <td>{r.author_name || '-'}</td>
                        <td style={{ fontSize: 12 }}>{r.period_start}<br />{r.period_end}</td>
                        <td style={{ fontWeight: 600, color: 'var(--primary)' }}>{r.total_emissions.toFixed(1)} kg</td>
                        <td><span className="badge badge-blue">{r.report_type}</span></td>
                        <td><span className="badge badge-green">{r.status}</span></td>
                        <td style={{ fontSize: 12 }}>{r.created_at?.slice(0, 10)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  )
}
