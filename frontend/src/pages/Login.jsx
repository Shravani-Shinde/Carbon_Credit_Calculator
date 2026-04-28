import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import { Leaf } from 'lucide-react'

const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@carbon.gov', password: 'admin123' },
  { label: 'General User', email: 'rahul@gmail.com', password: 'user123' },
  { label: 'Organization', email: 'eco@tatamotors.com', password: 'org123' },
  { label: 'Analyst', email: 'analyst@enviro.in', password: 'analyst123' },
  { label: 'Authority', email: 'authority@cpcb.gov.in', password: 'auth123' },
]

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      navigate('/dashboard')
    } catch {
      setError('Invalid email or password')
    } finally {
      setLoading(false)
    }
  }

  const fillDemo = (acc) => {
    setEmail(acc.email)
    setPassword(acc.password)
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="logo-circle"><Leaf /></div>
          <h1>CarbonTrack</h1>
          <p>Carbon Emission Management Platform</p>
        </div>

        <h2 className="auth-title" style={{fontFamily:'Syne',marginBottom:4}}>Sign In</h2>
        <p className="auth-subtitle">Access your carbon dashboard</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-input" type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="you@example.com" />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" value={password} onChange={e=>setPassword(e.target.value)} required placeholder="••••••••" />
          </div>
          <button className="btn btn-primary" style={{width:'100%',justifyContent:'center',marginTop:4}} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div style={{margin:'20px 0 12px', borderTop:'1px solid var(--border)', paddingTop:16}}>
          <p style={{fontSize:11,color:'var(--text3)',marginBottom:10,textAlign:'center'}}>QUICK DEMO LOGIN</p>
          <div style={{display:'flex',flexWrap:'wrap',gap:6}}>
            {DEMO_ACCOUNTS.map(a => (
              <button key={a.label} className="btn btn-outline btn-sm" onClick={() => fillDemo(a)}>
                {a.label}
              </button>
            ))}
          </div>
        </div>

        <div className="auth-footer">
          New here? <Link to="/register" className="auth-link">Create account</Link>
        </div>
      </div>
    </div>
  )
}
