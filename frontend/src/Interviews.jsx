import { useEffect, useState } from 'react'
import InterviewDashboard from './InterviewDashboard.jsx'
import { API_BASE } from './config.js'

export default function Interviews({ onBack }) {
  const [interviews, setInterviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ application_id: '', interviewer_id: '', scheduled_at: '', duration_minutes: 30, mode: 'Remote' })
  const [error, setError] = useState('')

  const load = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/interviews`, { credentials: 'include' })
      if (!res.ok) return
      const data = await res.json()
      setInterviews(data.interviews || [])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(load, 0)
    return () => window.clearTimeout(timer)
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const res = await fetch(`${API_BASE}/api/interviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Failed to schedule interview')
        return
      }
      setInterviews((p) => [data.interview, ...p])
      setForm({ application_id: '', interviewer_id: '', scheduled_at: '', duration_minutes: 30, mode: 'Remote' })
    } catch {
      setError('Unable to schedule interview')
    }
  }

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <div>
            <h2>Interviews</h2>
            <p>Schedule and review upcoming interview sessions.</p>
          </div>
          <button type="button" className="btn btn-secondary" onClick={onBack}>Back</button>
        </div>

        <div className="panel interview-page-grid">
          <div>
            <h3>Schedule Interview</h3>
            <form className="form-grid" onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="application_id">Application ID</label>
                <input id="application_id" placeholder="Application ID" value={form.application_id} onChange={(e) => setForm({ ...form, application_id: e.target.value })} />
              </div>
              <div className="form-group">
                <label htmlFor="interviewer_id">Interviewer ID</label>
                <input id="interviewer_id" placeholder="Interviewer ID (optional)" value={form.interviewer_id} onChange={(e) => setForm({ ...form, interviewer_id: e.target.value })} />
              </div>
              <div className="form-group">
                <label htmlFor="scheduled_at">Interview Time</label>
                <input id="scheduled_at" type="datetime-local" value={form.scheduled_at} onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })} />
              </div>
              <div className="form-group">
                <label htmlFor="duration_minutes">Duration (mins)</label>
                <input id="duration_minutes" type="number" value={form.duration_minutes} min="15" onChange={(e) => setForm({ ...form, duration_minutes: parseInt(e.target.value || 0) })} />
              </div>
              <div className="form-group">
                <label htmlFor="mode">Interview Mode</label>
                <select id="mode" value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })}>
                  <option>Remote</option>
                  <option>Onsite</option>
                </select>
              </div>
              {error && <div className="alert alert-error">{error}</div>}
              <button type="submit" className="btn btn-primary">Schedule Interview</button>
            </form>
          </div>

          <div>
            <h3>Upcoming Interviews</h3>
            {loading ? (
              <div className="panel">Loading interviews...</div>
            ) : (
              <InterviewDashboard interviews={interviews} />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
