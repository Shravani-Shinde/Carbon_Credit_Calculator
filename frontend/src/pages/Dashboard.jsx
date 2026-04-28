import { useState, useEffect } from 'react'
import { useAuth } from '../AuthContext'
import api from '../api'
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { Leaf, TrendingUp, TrendingDown, Users, FileText, AlertCircle, Activity, Target } from 'lucide-react'

const COLORS = ['#4ade80', '#60a5fa', '#fb923c', '#f87171', '#c084fc', '#fbbf24']

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div style={{background:'var(--card2)',border:'1px solid var(--border2)',borderRadius:8,padding:'10px 14px'}}>
        <div style={{fontSize:11,color:'var(--text3)',marginBottom:4}}>{label}</div>
        {payload.map((p,i) => (
          <div key={i} style={{fontSize:13,color:p.color,fontWeight:600}}>{p.value?.toFixed(1)} kg CO₂</div>
        ))}
      </div>
    )
  }
  return null
}

export default function Dashboard() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard/summary').then(r => setData(r.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="loader-full"><div className="spinner" /></div>
  if (!data) return null

  const isAdmin = ['admin', 'analyst', 'authority'].includes(user?.role)

  return (
    <>
      <div className="page-header">
        <div className="page-title">Dashboard</div>
        <div className="page-subtitle">
          {isAdmin ? 'System-wide emission overview' : `Welcome back, ${user?.name}`}
        </div>
      </div>
      <div className="page-content">

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card green">
            <div className="stat-icon green"><Leaf size={18} /></div>
            <div className="stat-value">{(data.total_emissions / 1000).toFixed(1)}t</div>
            <div className="stat-label">Total CO₂ Emissions</div>
          </div>
          {!isAdmin ? (
            <>
              <div className="stat-card orange">
                <div className="stat-icon orange"><Activity size={18} /></div>
                <div className="stat-value">{data.this_month?.toFixed(1)}</div>
                <div className="stat-label">This Month (kg)</div>
                {data.change_pct !== 0 && (
                  <div className={`stat-change ${data.change_pct > 0 ? 'up' : 'down'}`}>
                    {data.change_pct > 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                    {Math.abs(data.change_pct)}% vs last month
                  </div>
                )}
              </div>
              <div className="stat-card blue">
                <div className="stat-icon blue"><Activity size={18} /></div>
                <div className="stat-value">{data.last_month?.toFixed(1)}</div>
                <div className="stat-label">Last Month (kg)</div>
              </div>
              <div className="stat-card purple">
                <div className="stat-icon purple"><Target size={18} /></div>
                <div className="stat-value">{data.active_goals?.length || 0}</div>
                <div className="stat-label">Active Goals</div>
              </div>
            </>
          ) : (
            <>
              <div className="stat-card blue">
                <div className="stat-icon blue"><Users size={18} /></div>
                <div className="stat-value">{data.user_count}</div>
                <div className="stat-label">Active Users</div>
              </div>
              <div className="stat-card orange">
                <div className="stat-icon orange"><FileText size={18} /></div>
                <div className="stat-value">{data.record_count}</div>
                <div className="stat-label">Emission Records</div>
              </div>
              <div className="stat-card red">
                <div className="stat-icon red"><AlertCircle size={18} /></div>
                <div className="stat-value">{data.by_category?.length || 0}</div>
                <div className="stat-label">Categories Tracked</div>
              </div>
            </>
          )}
        </div>

        {/* Charts */}
        <div className="grid-21" style={{marginBottom:20}}>
          <div className="card">
            <div className="card-title">Monthly Emission Trend</div>
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.monthly_trend}>
                  <XAxis dataKey="month" stroke="var(--text3)" fontSize={11} tickLine={false} />
                  <YAxis stroke="var(--text3)" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="total" stroke="#4ade80" strokeWidth={2.5} dot={{ fill: '#4ade80', r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="card">
            <div className="card-title">Emissions by Category</div>
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={data.by_category} dataKey="total" nameKey="category" cx="50%" cy="50%" outerRadius={80}>
                    {data.by_category?.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => `${v.toFixed(1)} kg`} />
                  <Legend wrapperStyle={{fontSize:11,color:'var(--text3)'}} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Bottom section */}
        {isAdmin && data.top_emitters && (
          <div className="card">
            <div className="card-title">Top Emitters</div>
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.top_emitters} layout="vertical">
                  <XAxis type="number" stroke="var(--text3)" fontSize={11} tickLine={false} />
                  <YAxis type="category" dataKey="name" stroke="var(--text3)" fontSize={11} tickLine={false} width={120} />
                  <Tooltip formatter={(v) => `${v.toFixed(1)} kg CO₂`} />
                  <Bar dataKey="total" fill="#4ade80" radius={[0,4,4,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {!isAdmin && data.active_goals?.length > 0 && (
          <div className="card">
            <div className="card-title">Active Reduction Goals</div>
            {data.active_goals.map(g => {
              const pct = Math.min(100, Math.round((g.current_kg / g.target_kg) * 100))
              return (
                <div key={g.id} style={{marginBottom:16}}>
                  <div style={{display:'flex',justifyContent:'space-between',marginBottom:6}}>
                    <span style={{fontSize:13,color:'var(--text2)'}}>{g.description || 'Reduction Goal'}</span>
                    <span style={{fontSize:12,color:'var(--text3)'}}>{g.current_kg.toFixed(1)} / {g.target_kg} kg</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{width:`${pct}%`}} />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </>
  )
}
