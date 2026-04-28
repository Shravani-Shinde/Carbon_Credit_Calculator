import { useState, useEffect } from 'react'
import api from '../api'
import { useAuth } from '../AuthContext'
import { FileText, Download, RefreshCw } from 'lucide-react'

export default function Reports() {
  const { user } = useAuth()
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [generated, setGenerated] = useState(null)
  const [form, setForm] = useState({
    start_date: new Date(new Date().getFullYear(), 0, 1).toISOString().slice(0,10),
    end_date: new Date().toISOString().slice(0,10)
  })

  useEffect(() => {
    api.get('/reports/').then(r => setReports(r.data)).finally(() => setLoading(false))
  }, [])

  const generate = async () => {
    setGenerating(true)
    try {
      const r = await api.post('/reports/generate', form)
      setGenerated(r.data.data)
      api.get('/reports/').then(r2 => setReports(r2.data))
    } finally { setGenerating(false) }
  }

  const downloadCSV = (report) => {
    const data = report.data || generated
    if (!data) return
    const rows = [['Category', 'Total Emissions (kg)'], ...Object.entries(data.by_category || {}).map(([k,v]) => [k, v.toFixed(2)])]
    const csv = rows.map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `carbon-report-${form.start_date}-${form.end_date}.csv`
    a.click()
  }

  const roleLabel = {
    general: 'Personal Emission Report', organization: 'Organizational Report',
    analyst: 'Environmental Analysis', authority: 'Compliance Report', admin: 'System Report'
  }

  return (
    <>
      <div className="page-header">
        <div className="page-title">Reports</div>
        <div className="page-subtitle">Generate and download emission reports</div>
      </div>
      <div className="page-content">
        <div className="grid-12">
          <div>
            {/* Generate Report */}
            <div className="card" style={{marginBottom:20}}>
              <div className="card-title">Generate New Report</div>
              <div className="form-group">
                <label className="form-label">Report Type</label>
                <div style={{padding:'10px 14px',background:'var(--bg3)',border:'1px solid var(--border2)',borderRadius:8,fontSize:13,color:'var(--text2)'}}>
                  {roleLabel[user?.role] || 'Emission Report'}
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Start Date</label>
                  <input className="form-input" type="date" value={form.start_date} onChange={e => setForm(f => ({...f, start_date: e.target.value}))} />
                </div>
                <div className="form-group">
                  <label className="form-label">End Date</label>
                  <input className="form-input" type="date" value={form.end_date} onChange={e => setForm(f => ({...f, end_date: e.target.value}))} />
                </div>
              </div>
              <button className="btn btn-primary" style={{width:'100%',justifyContent:'center'}} onClick={generate} disabled={generating}>
                <RefreshCw size={15} className={generating ? 'spinning' : ''} />
                {generating ? 'Generating...' : 'Generate Report'}
              </button>
            </div>

            {/* Generated Result */}
            {generated && (
              <div className="card" style={{background:'rgba(74,222,128,0.05)',border:'1px solid rgba(74,222,128,0.2)'}}>
                <div className="card-title" style={{color:'var(--primary)'}}>Report Generated</div>
                <div style={{marginBottom:16}}>
                  <div style={{fontSize:32,fontWeight:800,fontFamily:'Syne',color:'var(--primary)'}}>{generated.total_emissions.toFixed(1)}</div>
                  <div style={{fontSize:12,color:'var(--text3)'}}>kg CO₂ Total Emissions</div>
                </div>
                <div style={{fontSize:12,color:'var(--text2)',marginBottom:12}}>{generated.records_count} records included</div>
                {Object.entries(generated.by_category || {}).map(([cat, val]) => (
                  <div key={cat} style={{display:'flex',justifyContent:'space-between',padding:'6px 0',borderBottom:'1px solid var(--border)',fontSize:13}}>
                    <span style={{color:'var(--text2)'}}>{cat}</span>
                    <span style={{color:'var(--primary)',fontWeight:600}}>{val.toFixed(1)} kg</span>
                  </div>
                ))}
                <button className="btn btn-outline" style={{marginTop:14,width:'100%',justifyContent:'center'}} onClick={() => downloadCSV({})}>
                  <Download size={14} /> Export CSV
                </button>
              </div>
            )}
          </div>

          <div className="card">
            <div className="card-title">Report History</div>
            {loading ? <div style={{textAlign:'center',padding:40,color:'var(--text3)'}}>Loading...</div> : (
              reports.length === 0 ? (
                <div style={{textAlign:'center',padding:40,color:'var(--text3)'}}>
                  <FileText size={32} style={{margin:'0 auto 12px',opacity:0.3}} />
                  <div>No reports yet. Generate your first report.</div>
                </div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Title</th><th>Period</th><th>Total CO₂</th><th>Status</th></tr></thead>
                    <tbody>
                      {reports.map(r => (
                        <tr key={r.id}>
                          <td>
                            <div style={{color:'var(--text)',fontWeight:500,fontSize:13}}>{r.title}</div>
                            {r.author_name && <div style={{fontSize:11,color:'var(--text3)'}}>{r.author_name}</div>}
                          </td>
                          <td style={{fontSize:12}}>{r.period_start}<br/>{r.period_end}</td>
                          <td style={{fontWeight:600,color:'var(--primary)'}}>{r.total_emissions.toFixed(1)} kg</td>
                          <td><span className="badge badge-green">{r.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </>
  )
}
