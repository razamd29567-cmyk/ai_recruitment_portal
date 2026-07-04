import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { API_BASE } from './config.js'

export default function Analytics({ onBack }) {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch(`${API_BASE}/api/analytics`, { credentials: 'include' })
      .then((r) => {
        if (!r.ok) throw new Error('Analytics request failed')
        return r.json()
      })
      .then((d) => setStats(d))
      .catch(() => setError('Unable to load analytics. Please sign in and try again.'))
  }, [])

  if (error) return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h2>Analytics</h2>
          <button type="button" className="btn btn-secondary" onClick={onBack}>Back</button>
        </div>
        <div className="alert alert-error">{error}</div>
        
      </div>
    </div>
  )

  if (!stats) return (
    <div className="page">
      <div className="container">
        <h2>Analytics</h2>
        <div className="panel">Loading analytics...</div>
      </div>
    </div>
  )

  const data = [
    { name: 'Jobs', value: stats.total_jobs },
    { name: 'Applications', value: stats.total_applications },
    { name: 'Candidates', value: stats.total_candidates },
    { name: 'Recruiters', value: stats.total_recruiters },
  ]

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <div>
            <h2>Analytics</h2>
            <p>Track portal growth and hiring performance.</p>
          </div>
          <button type="button" className="btn btn-secondary" onClick={onBack}>Back</button>
        </div>

        <div className="stats-grid">
          <div className="analytics-card">
            <h4>Total Jobs</h4>
            <p>{stats.total_jobs}</p>
          </div>
          <div className="analytics-card">
            <h4>Total Applications</h4>
            <p>{stats.total_applications}</p>
          </div>
          <div className="analytics-card">
            <h4>Candidates</h4>
            <p>{stats.total_candidates}</p>
          </div>
          <div className="analytics-card">
            <h4>Recruiters</h4>
            <p>{stats.total_recruiters}</p>
          </div>
          <div className="analytics-card">
            <h4>Hiring Rate</h4>
            <p>{stats.hiring_rate}%</p>
          </div>
        </div>

        <div className="panel chart-panel">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <XAxis dataKey="name" stroke="var(--text)" />
              <YAxis stroke="var(--text)" />
              <Tooltip />
              <Bar dataKey="value" fill="var(--accent)" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
