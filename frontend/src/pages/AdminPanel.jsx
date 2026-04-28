import { useState, useEffect } from 'react'
import api from '../api'
import { Users, Activity, ShieldCheck, Settings, ToggleLeft, ToggleRight } from 'lucide-react'

export default function AdminPanel() {
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [factors, setFactors] = useState([])
  const [tab, setTab] = useState('overview')
  const [editFactor, setEditFactor] = useState(null)

  useEffect(() => {
    api.get('/admin/stats').then(r => setStats(r.data))
    api.get('/admin/users').then(r => setUsers(r.data))
    api.get('/admin/emission-factors').then(r => setFactors(r.data))
  }, [])

  const toggleUser = async (id) => {
    const r = await api.patch(`/admin/users/${id}/toggle`)
    setUsers(u => u.map(x => x.id === id ? {...x, is_active: r.data.is_active} : x))
  }

  const updateFactor = async (id, factor, description) => {
    await api.put(`/admin/emission-factors/${id}`, { factor: parseFloat(factor), description })
    setFactors(f => f.map(x => x.id === id ? {...x, factor: parseFloat(factor), description} : x))
    setEditFactor(null)
  }

  const roleColor = { admin:'badge-orange', general:'badge-green', organization:'badge-blue', analyst:'badge-purple', authority:'badge-orange' }

  return (
    <>
      <div className="page-header">
        <div className="page-title">Admin Panel</div>
        <div className="page-subtitle">System management and configuration</div>
      </div>
      <div className="page-content">

        {stats && (
          <div className="stats-grid">
            <div className="stat-card blue"><div className="stat-icon blue"><Users size={18}/></div><div className="stat-value">{stats.total_users}</div><div className="stat-label">Total Users</div></div>
            <div className="stat-card green"><div className="stat-icon green"><Activity size={18}/></div><div className="stat-value">{stats.total_records}</div><div className="stat-label">Emission Records</div></div>
            <div className="stat-card orange"><div className="stat-icon orange"><ShieldCheck size={18}/></div><div className="stat-value">{stats.unverified_records}</div><div className="stat-label">Unverified Records</div></div>
            <div className="stat-card green"><div className="stat-icon green"><Activity size={18}/></div><div className="stat-value">{(stats.total_emissions/1000).toFixed(1)}t</div><div className="stat-label">Total Emissions</div></div>
          </div>
        )}

        <div className="tabs">
          {['overview','users','factors'].map(t => (
            <button key={t} className={`tab ${tab===t?'active':''}`} onClick={() => setTab(t)}>
              {t === 'overview' ? 'Overview' : t === 'users' ? 'User Management' : 'Emission Factors'}
            </button>
          ))}
        </div>

        {tab === 'overview' && stats && (
          <div className="grid-2">
            <div className="card">
              <div className="card-title">Users by Role</div>
              {stats.users_by_role.map(r => (
                <div key={r.role} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid var(--border)'}}>
                  <span className={`badge ${roleColor[r.role]||'badge-green'}`}>{r.role}</span>
                  <span style={{fontWeight:600,color:'var(--text)'}}>{r.c}</span>
                </div>
              ))}
            </div>
            <div className="card">
              <div className="card-title">Recent Activity</div>
              {stats.recent_activity.map((a, i) => (
                <div key={i} style={{padding:'8px 0',borderBottom:'1px solid var(--border)',fontSize:12}}>
                  <div style={{display:'flex',justifyContent:'space-between'}}>
                    <span style={{color:'var(--text)',fontWeight:500}}>{a.name}</span>
                    <span style={{color:'var(--primary)',fontWeight:600}}>{a.emission_kg.toFixed(1)} kg</span>
                  </div>
                  <div style={{color:'var(--text3)'}}>{a.category} · {a.date}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'users' && (
          <div className="card">
            <div className="table-wrap">
              <table>
                <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Organization</th><th>Joined</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td style={{color:'var(--text)',fontWeight:500}}>{u.name}</td>
                      <td>{u.email}</td>
                      <td><span className={`badge ${roleColor[u.role]||'badge-green'}`}>{u.role}</span></td>
                      <td>{u.organization || '-'}</td>
                      <td style={{fontSize:12}}>{u.created_at?.slice(0,10)}</td>
                      <td>
                        {u.is_active ? <span className="badge badge-green">Active</span> : <span className="badge badge-red">Inactive</span>}
                      </td>
                      <td>
                        <button className="btn btn-sm btn-outline" onClick={() => toggleUser(u.id)} title={u.is_active ? 'Deactivate' : 'Activate'}>
                          {u.is_active ? <ToggleRight size={15} /> : <ToggleLeft size={15} />}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'factors' && (
          <div className="card">
            <div className="table-wrap">
              <table>
                <thead><tr><th>Category</th><th>Activity</th><th>Factor (kg/unit)</th><th>Unit</th><th>Description</th><th>Edit</th></tr></thead>
                <tbody>
                  {factors.map(f => (
                    <tr key={f.id}>
                      <td><span className="badge badge-blue">{f.category}</span></td>
                      <td style={{color:'var(--text)'}}>{f.activity}</td>
                      <td>
                        {editFactor === f.id ? (
                          <input className="form-input" style={{width:80,padding:'4px 8px'}} defaultValue={f.factor}
                            onBlur={e => updateFactor(f.id, e.target.value, f.description)} autoFocus />
                        ) : (
                          <span style={{color:'var(--primary)',fontWeight:600}}>{f.factor}</span>
                        )}
                      </td>
                      <td>{f.unit}</td>
                      <td style={{fontSize:12,maxWidth:200}}>{f.description}</td>
                      <td>
                        <button className="btn btn-sm btn-outline" onClick={() => setEditFactor(f.id)}>
                          <Settings size={12} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
