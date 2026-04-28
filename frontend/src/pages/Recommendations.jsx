import { useState, useEffect } from 'react'
import api from '../api'
import { Car, Zap, Leaf, Trash, Utensils, TrendingDown } from 'lucide-react'

const catIcon = { Transportation: <Car size={18} />, Energy: <Zap size={18} />, Food: <Utensils size={18} />, Waste: <Trash size={18} />, Agriculture: <Leaf size={18} /> }
const impactColor = { High: 'var(--danger)', Medium: 'var(--warn)', Low: 'var(--primary)' }

export default function Recommendations() {
  const [recs, setRecs] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('All')

  useEffect(() => {
    api.get('/recommendations/').then(r => setRecs(r.data)).finally(() => setLoading(false))
  }, [])

  const filters = ['All', 'High', 'Medium', 'Low']
  const filtered = filter === 'All' ? recs : recs.filter(r => r.impact_level === filter)
  const totalSaving = filtered.reduce((s, r) => s + r.estimated_reduction, 0)

  return (
    <>
      <div className="page-header">
        <div className="page-title">Eco Recommendations</div>
        <div className="page-subtitle">Personalized tips to reduce your carbon footprint</div>
      </div>
      <div className="page-content">

        {/* Summary banner */}
        <div style={{background:'rgba(74,222,128,0.06)',border:'1px solid rgba(74,222,128,0.15)',borderRadius:14,padding:'16px 20px',marginBottom:24,display:'flex',gap:40}}>
          <div>
            <div style={{fontSize:28,fontWeight:800,fontFamily:'Syne',color:'var(--primary)'}}>{filtered.length}</div>
            <div style={{fontSize:12,color:'var(--text3)'}}>Recommendations</div>
          </div>
          <div>
            <div style={{fontSize:28,fontWeight:800,fontFamily:'Syne',color:'var(--primary)'}}>{(totalSaving/1000).toFixed(1)}t</div>
            <div style={{fontSize:12,color:'var(--text3)'}}>Potential CO₂ reduction/year</div>
          </div>
          <div>
            <div style={{fontSize:28,fontWeight:800,fontFamily:'Syne',color:'var(--primary)'}}>
              {recs.filter(r=>r.impact_level==='High').length}
            </div>
            <div style={{fontSize:12,color:'var(--text3)'}}>High-impact actions</div>
          </div>
        </div>

        <div style={{display:'flex',gap:8,marginBottom:20}}>
          {filters.map(f => (
            <button key={f} className={`btn btn-sm ${filter===f ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilter(f)}>{f} Impact</button>
          ))}
        </div>

        {loading ? <div className="loader-full" style={{minHeight:200}}><div className="spinner" /></div> : (
          <div>
            {filtered.map(r => (
              <div key={r.id} className="rec-card">
                <div className={`rec-icon ${r.impact_level}`}>
                  {catIcon[r.category] || <Leaf size={18} />}
                </div>
                <div className="rec-content">
                  <div className="rec-title">{r.title}</div>
                  <div className="rec-desc">{r.description}</div>
                  <div className="rec-meta">
                    <span className={`badge badge-${r.impact_level === 'High' ? 'red' : r.impact_level === 'Medium' ? 'orange' : 'green'}`}>
                      {r.impact_level} Impact
                    </span>
                    <span className="rec-saving">
                      <TrendingDown size={12} style={{display:'inline',marginRight:3}} />
                      Save ~{r.estimated_reduction} kg CO₂/year
                    </span>
                    <span style={{fontSize:11,color:'var(--text3)'}}>{r.category}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
