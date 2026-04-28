import { useState, useEffect } from 'react'
import api from '../api'
import { Calculator as CalcIcon, Plus, CheckCircle } from 'lucide-react'

export default function Calculator() {
  const [factors, setFactors] = useState([])
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState({ category:'', subcategory:'', activity:'', quantity:'', date: new Date().toISOString().slice(0,10), notes:'' })
  const [result, setResult] = useState(null)
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.get('/emissions/factors').then(r => {
      setFactors(r.data)
      const cats = [...new Set(r.data.map(f => f.category))]
      setCategories(cats)
    })
  }, [])

  const subcategories = form.category ? [...new Set(factors.filter(f => f.category === form.category).map(f => f.subcategory))] : []
  const activities = form.subcategory ? factors.filter(f => f.category === form.category && f.subcategory === form.subcategory) : []
  const selectedFactor = factors.find(f => f.activity === form.activity)

  const update = k => e => {
    setForm(f => {
      const next = {...f, [k]: e.target.value}
      if (k === 'category') { next.subcategory = ''; next.activity = '' }
      if (k === 'subcategory') { next.activity = '' }
      return next
    })
    setResult(null); setSaved(false)
  }

  const calculate = async (e) => {
    e.preventDefault()
    if (!form.activity || !form.quantity) return
    setLoading(true)
    try {
      const r = await api.post('/emissions/calculate', { activity: form.activity, quantity: parseFloat(form.quantity) })
      setResult(r.data.emission_kg)
    } finally { setLoading(false) }
  }

  const saveRecord = async () => {
    if (!result) return
    await api.post('/emissions/record', {
      ...form,
      quantity: parseFloat(form.quantity)
    })
    setSaved(true)
    setResult(null)
    setForm(f => ({ ...f, quantity: '', notes: '' }))
  }

  return (
    <>
      <div className="page-header">
        <div className="page-title">Carbon Calculator</div>
        <div className="page-subtitle">Calculate CO₂ emissions from your activities</div>
      </div>
      <div className="page-content">
        <div className="grid-12">
          <div>
            {/* Emission Factors reference */}
            <div className="card" style={{marginBottom:20}}>
              <div className="card-title">Emission Factors</div>
              {categories.map(cat => (
                <div key={cat} style={{marginBottom:12}}>
                  <div style={{fontSize:11,fontWeight:700,color:'var(--text3)',textTransform:'uppercase',letterSpacing:'0.8px',marginBottom:6}}>{cat}</div>
                  {factors.filter(f => f.category === cat).map(f => (
                    <div key={f.id} style={{display:'flex',justifyContent:'space-between',padding:'5px 0',borderBottom:'1px solid var(--border)',fontSize:12}}>
                      <span style={{color:'var(--text2)'}}>{f.activity}</span>
                      <span style={{color:'var(--primary)',fontWeight:600}}>{f.factor} kg/{f.unit}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="card">
              <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:20}}>
                <div style={{width:36,height:36,borderRadius:9,background:'rgba(74,222,128,0.1)',display:'flex',alignItems:'center',justifyContent:'center'}}>
                  <CalcIcon size={18} color="var(--primary)" />
                </div>
                <div>
                  <div style={{fontFamily:'Syne',fontWeight:700,fontSize:15}}>Activity Calculator</div>
                  <div style={{fontSize:12,color:'var(--text3)'}}>Enter your activity data</div>
                </div>
              </div>

              {saved && <div className="alert alert-success"><CheckCircle size={13} style={{marginRight:6}} />Record saved successfully!</div>}

              <form onSubmit={calculate}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select className="form-select" value={form.category} onChange={update('category')} required>
                      <option value="">Select category</option>
                      {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Sub-category</label>
                    <select className="form-select" value={form.subcategory} onChange={update('subcategory')} required disabled={!form.category}>
                      <option value="">Select sub-category</option>
                      {subcategories.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Activity</label>
                  <select className="form-select" value={form.activity} onChange={update('activity')} required disabled={!form.subcategory}>
                    <option value="">Select activity</option>
                    {activities.map(a => (
                      <option key={a.id} value={a.activity}>{a.activity} ({a.factor} kg/{a.unit})</option>
                    ))}
                  </select>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Quantity {selectedFactor ? `(${selectedFactor.unit})` : ''}</label>
                    <input className="form-input" type="number" min="0" step="any" value={form.quantity} onChange={update('quantity')} required placeholder="Enter amount" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Date</label>
                    <input className="form-input" type="date" value={form.date} onChange={update('date')} required />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Notes (optional)</label>
                  <textarea className="form-textarea" value={form.notes} onChange={update('notes')} placeholder="Additional notes..." style={{minHeight:60}} />
                </div>

                <button className="btn btn-primary" style={{width:'100%',justifyContent:'center'}} disabled={loading}>
                  <CalcIcon size={15} /> {loading ? 'Calculating...' : 'Calculate Emissions'}
                </button>
              </form>

              {result !== null && (
                <div className="emission-result">
                  <div className="emission-result-value">{result.toFixed(3)}</div>
                  <div className="emission-result-label">kg CO₂ equivalent</div>
                  <div style={{fontSize:12,color:'var(--text3)',marginTop:4}}>
                    ≈ {(result / 1000).toFixed(4)} tonnes CO₂e
                  </div>
                  <button className="btn btn-primary" style={{marginTop:14}} onClick={saveRecord}>
                    <Plus size={15} /> Save to Records
                  </button>
                </div>
              )}
            </div>

            {selectedFactor && (
              <div className="card" style={{marginTop:16,background:'var(--bg3)'}}>
                <div style={{fontSize:12,color:'var(--text3)',marginBottom:4}}>EMISSION FACTOR</div>
                <div style={{fontSize:22,fontWeight:800,color:'var(--primary)',fontFamily:'Syne'}}>{selectedFactor.factor}</div>
                <div style={{fontSize:13,color:'var(--text2)'}}>kg CO₂e per {selectedFactor.unit}</div>
                {selectedFactor.description && <div style={{fontSize:12,color:'var(--text3)',marginTop:8}}>{selectedFactor.description}</div>}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
