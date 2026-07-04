import { useEffect, useState } from 'react'
import { API_BASE } from './config.js'

function JobsList({ onApplied }) {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [applyingJobId, setApplyingJobId] = useState(null)

  const loadJobs = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`${API_BASE}/api/jobs`, { credentials: 'include' })
      if (!res.ok) throw new Error('Failed to load jobs')
      const data = await res.json()
      setJobs(data.jobs || [])
    } catch {
      setError('Unable to load jobs')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(loadJobs, 0)
    return () => window.clearTimeout(timer)
  }, [])

  const handleApply = async (jobId) => {
    setApplyingJobId(jobId)
    try {
      const res = await fetch(`${API_BASE}/api/apply`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ job_id: jobId, cover_letter: 'Applied via portal' }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw data
      if (onApplied) onApplied(data.application)
      alert('Application submitted')
    } catch (err) {
      const msg = err?.error || 'Failed to apply. Please login as candidate.'
      alert(msg)
    } finally {
      setApplyingJobId(null)
    }
  }

  if (loading) return <div className="page">Loading jobs...</div>
  if (error) return <div className="page">{error}</div>

  return (
    <div className="container">
      <h2>Browse Jobs</h2>
      <div className="jobs-list">
        {jobs.map((job) => (
          <div className="job-card" key={job.id}>
            <div className="job-header">
              <h3>{job.title}</h3>
              <span className="badge">{job.experience_level}</span>
            </div>
            <p className="company"><strong>{job.company}</strong></p>
            <p className="location">📍 {job.location}</p>
            <p className="skills">Skills: {job.required_skills}</p>
            <p className="salary">💰 {job.salary_min || '-'} - {job.salary_max || '-'}</p>
            <div className="job-actions">
              <button className="btn btn-sm btn-primary" onClick={() => window.alert('View details not implemented yet')}>View</button>
              <button className="btn btn-sm btn-success" onClick={() => handleApply(job.id)} disabled={applyingJobId === job.id}>{applyingJobId === job.id ? 'Applying...' : 'Apply'}</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default JobsList
