import { useState, useEffect } from 'react'
import api from '../api'
import { useAuth } from '../AuthContext'
import { Trash2, ShieldCheck, Filter } from 'lucide-react'

export default function Records() {
  const { user } = useAuth()
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')

  const load = () => {
    api.get('/emissions/records').then(r => setRecords(r.data)).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const deleteRecord = async (id) => {
    if (!confirm('Delete this record?')) return
    await api.delete(`/emissions/records/${id}`)
    setRecords(r => r.filter(x => x.id !== id))
  }

  const verifyRecord = async (id) => {
    await api.patch(`/emissions/verify/${id}`)
    setRecords(r => r.map(x => x.id === id ? {...x, verified: 1} : x))
  }

  const filtered = filter ? records.filter(r => r.category === filter) : records
  const categories = [...new Set(records.map(r => r.category))]
  const total = filtered.reduce((s, r) => s + r.emission_kg, 0)

  const catColor = { Transportation:'orange', Energy:'blue', Food:'green', Industry:'red', Waste:'purple', Agriculture:'green' }

  return (
    <>
      <div className="page-header">
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
          <div>
            <div className="page-title">Emission Records</div>
            <div className="page-subtitle">{records.length} total records · {total.toFixed(1)} kg CO₂ total</div>
          </div>
        </div>
      </div>
      <div className="page-content">
        <div style={{display:'flex',gap:8,marginBottom:16,flexWrap:'wrap'}}>
          <button className={`btn btn-sm ${!filter ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilter('')}>
            All ({records.length})
          </button>
          {categories.map(c => (
            <button key={c} className={`btn btn-sm ${filter===c ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilter(c)}>
              {c}
            </button>
          ))}
        </div>

        <div className="card">
          {loading ? <div className="loader-full" style={{minHeight:200}}><div className="spinner" /></div> : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    {['admin','analyst','authority'].includes(user?.role) && <th>User</th>}
                    <th>Date</th>
                    <th>Category</th>
                    <th>Activity</th>
                    <th>Quantity</th>
                    <th>CO₂ (kg)</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(r => (
                    <tr key={r.id}>
                      {['admin','analyst','authority'].includes(user?.role) && (
                        <td style={{color:'var(--text)'}}>{r.user_name}</td>
                      )}
                      <td>{r.date}</td>
                      <td>
                        <span className={`badge badge-${catColor[r.category]||'green'}`}>{r.category}</span>
                      </td>
                      <td style={{maxWidth:200,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{r.activity}</td>
                      <td>{r.quantity} {r.unit}</td>
                      <td style={{fontWeight:600,color:'var(--primary)'}}>{r.emission_kg.toFixed(3)}</td>
                      <td>
                        {r.verified ? <span className="badge badge-green">Verified</span> : <span className="badge badge-orange">Pending</span>}
                      </td>
                      <td>
                        <div style={{display:'flex',gap:6}}>
                          {['admin','analyst'].includes(user?.role) && !r.verified && (
                            <button className="btn btn-sm btn-outline" title="Verify" onClick={() => verifyRecord(r.id)}>
                              <ShieldCheck size={13} />
                            </button>
                          )}
                          {(r.user_id === user?.id || user?.role === 'admin') && (
                            <button className="btn btn-sm btn-danger btn-icon" onClick={() => deleteRecord(r.id)}>
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr><td colSpan={8} style={{textAlign:'center',padding:40,color:'var(--text3)'}}>No records found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
