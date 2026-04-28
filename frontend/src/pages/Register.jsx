import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Leaf } from 'lucide-react'
import api from '../api'

export default function Register() {
  const [form, setForm] = useState({ name:'', email:'', password:'', role:'general', organization:'', department:'' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const update = k => e => setForm(f => ({...f, [k]: e.target.value}))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(''); setSuccess('')
    setLoading(true)
    try {
      await api.post('/auth/register', form)
      setSuccess('Account created! Redirecting...')
      setTimeout(() => navigate('/login'), 1500)
    } catch(err) {
      setError(err.response?.data?.error || 'Registration failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="logo-circle"><Leaf /></div>
          <h1>CarbonTrack</h1>
          <p>Carbon Emission Management Platform</p>
        </div>

        <h2 style={{fontFamily:'Syne',fontSize:18,fontWeight:700,marginBottom:4}}>Create Account</h2>
        <p style={{fontSize:13,color:'var(--text3)',marginBottom:20}}>Join the platform</p>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-input" value={form.name} onChange={update('name')} required placeholder="Your name" />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" type="email" value={form.email} onChange={update('email')} required placeholder="you@example.com" />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" value={form.password} onChange={update('password')} required placeholder="Min 6 characters" minLength={6} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Account Type</label>
              <select className="form-select" value={form.role} onChange={update('role')}>
                <option value="general">General User</option>
                <option value="organization">Organization</option>
              </select>
            </div>
          </div>
          {form.role === 'organization' && (
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Organization</label>
                <input className="form-input" value={form.organization} onChange={update('organization')} placeholder="Company name" />
              </div>
              <div className="form-group">
                <label className="form-label">Department</label>
                <input className="form-input" value={form.department} onChange={update('department')} placeholder="Dept name" />
              </div>
            </div>
          )}
          <button className="btn btn-primary" style={{width:'100%',justifyContent:'center',marginTop:4}} disabled={loading}>
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login" className="auth-link">Sign in</Link>
        </div>
      </div>
    </div>
  )
}
