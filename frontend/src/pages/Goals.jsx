import { useState, useEffect } from 'react'
import api from '../api'
import { Target, Plus, CheckCircle } from 'lucide-react'

export default function Goals() {
  const [goals, setGoals] = useState([])
  const [form, setForm] = useState({
    target_kg: '', description: '',
    start_date: new Date().toISOString().slice(0,10),
    end_date: new Date(Date.now() + 90*24*60*60*1000).toISOString().slice(0,10)
  })
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    api.get('/emissions/goals').then(r => setGoals(r.data))
  }, [])

  const create = async (e) => {
    e.preventDefault()
    await api.post('/emissions/goals', { ...form, target_kg: parseFloat(form.target_kg) })
    setSuccess(true)
    setForm(f => ({ ...f, target_kg: '', description: '' }))
    api.get('/emissions/goals').then(r => setGoals(r.data))
    setTimeout(() => setSuccess(false), 3000)
  }

  const update = k => e => setForm(f => ({...f, [k]: e.target.value}))

  const statusColor = { active: 'badge-blue', completed: 'badge-green', failed: 'badge-red' }

  return (
    <>
      <div className="page-header">
        <div className="page-title">Reduction Goals</div>
        <div className="page-subtitle">Set and track your carbon reduction targets</div>
      </div>
      <div className="page-content">
        <div className="grid-12">
          <div>
            <div className="card">
              <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:20}}>
                <div style={{width:36,height:36,borderRadius:9,background:'rgba(96,165,250,0.1)',display:'flex',alignItems:'center',justifyContent:'center'}}>
                  <Target size={18} color="var(--info)" />
                </div>
                <div style={{fontFamily:'Syne',fontWeight:700,fontSize:15}}>New Goal</div>
              </div>

              {success && <div className="alert alert-success"><CheckCircle size={13} style={{marginRight:6}} />Goal created!</div>}

              <form onSubmit={create}>
                <div className="form-group">
                  <label className="form-label">Target Reduction (kg CO₂)</label>
                  <input className="form-input" type="number" min="1" value={form.target_kg} onChange={update('target_kg')} required placeholder="e.g. 500" />
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <input className="form-input" value={form.description} onChange={update('description')} placeholder="e.g. Reduce transport emissions by switching to bus" />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Start Date</label>
                    <input className="form-input" type="date" value={form.start_date} onChange={update('start_date')} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">End Date</label>
                    <input className="form-input" type="date" value={form.end_date} onChange={update('end_date')} required />
                  </div>
                </div>
                <button className="btn btn-primary" style={{width:'100%',justifyContent:'center'}}>
                  <Plus size={15} /> Create Goal
                </button>
              </form>
            </div>
          </div>

          <div className="card">
            <div className="card-title">Your Goals</div>
            {goals.length === 0 ? (
              <div style={{textAlign:'center',padding:40,color:'var(--text3)'}}>
                <Target size={32} style={{margin:'0 auto 12px',opacity:0.3}} />
                <div>No goals yet. Set your first reduction goal!</div>
              </div>
            ) : (
              goals.map(g => {
                const pct = Math.min(100, Math.round((g.current_kg / g.target_kg) * 100))
                const daysLeft = Math.ceil((new Date(g.end_date) - new Date()) / (1000*60*60*24))
                return (
                  <div key={g.id} style={{marginBottom:20,padding:16,background:'var(--bg3)',borderRadius:10,border:'1px solid var(--border)'}}>
                    <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:8}}>
                      <div>
                        <div style={{fontWeight:600,fontSize:14,color:'var(--text)'}}>{g.description || 'Reduction Goal'}</div>
                        <div style={{fontSize:11,color:'var(--text3)',marginTop:2}}>
                          {g.start_date} → {g.end_date}
                          {daysLeft > 0 && <span style={{marginLeft:8,color:'var(--info)'}}>{daysLeft} days left</span>}
                        </div>
                      </div>
                      <span className={`badge ${statusColor[g.status] || 'badge-blue'}`}>{g.status}</span>
                    </div>
                    <div style={{display:'flex',justifyContent:'space-between',fontSize:12,color:'var(--text3)',marginBottom:8}}>
                      <span>Progress: {g.current_kg.toFixed(1)} / {g.target_kg} kg</span>
                      <span style={{color:'var(--primary)',fontWeight:600}}>{pct}%</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{width:`${pct}%`, background: pct >= 100 ? 'var(--primary)' : 'var(--info)'}} />
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>
    </>
  )
}
