function Dashboard({ session = {}, user = {}, jobCount = 0, jobs = [], applications = [], appCount = 0, onLogout, onCreateJob, onInterviews, onAnalytics }) {
  const userType = session.user_type || ''
  const formattedUserType = userType
    ? userType.charAt(0).toUpperCase() + userType.slice(1)
    : ''
  const isRecruiter = userType === 'recruiter'

  return (
    <>
      <div className="navbar">
        <div className="navbar-container">
          <div className="navbar-brand">
            <h2>🤖 AI Recruitment</h2>
          </div>
          <div className="navbar-menu">
            <button className="btn btn-link" onClick={() => window.location.reload()}>Home</button>
            <button className="btn btn-link" onClick={() => { const ev = new Event('navigate-browse'); window.dispatchEvent(ev); }}>Browse Jobs</button>
            <button className="btn btn-link" onClick={onInterviews}>Interviews</button>
            <button className="btn btn-link" onClick={onAnalytics}>Analytics</button>
            <span className="user-info">
              {session.username} ({formattedUserType})
            </span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onLogout}>Logout</button>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="dashboard-header">
          <h1>Welcome, {user.username}! 👋</h1>
          <p>Your AI-Powered Recruitment Dashboard</p>
        </div>

        {isRecruiter ? (
          <div className="dashboard-content">
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">📋</div>
                <div className="stat-details">
                  <h3>Active Job Posts</h3>
                  <p className="stat-number">{jobCount}</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">👥</div>
                <div className="stat-details">
                  <h3>Total Applications</h3>
                  <p className="stat-number">{jobs.length}</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">🎯</div>
                <div className="stat-details">
                  <h3>AI Match Score Avg</h3>
                  <p className="stat-number">85%</p>
                </div>
              </div>
            </div>

            <div className="section">
              <h2>Your Job Postings</h2>
              {jobs.length ? (
                <div className="jobs-list">
                  {jobs.map((job, index) => (
                    <div className="job-card" key={index}>
                      <div className="job-header">
                        <h3>{job.title}</h3>
                        <span className={`badge badge-${job.status}`}>
                          {job.status?.toUpperCase()}
                        </span>
                      </div>
                      <p className="company">
                        <strong>{job.company}</strong>
                      </p>
                      <p className="location">📍 {job.location}</p>
                      <p className="job-type">
                        {job.job_type} • {job.experience_level} Level
                      </p>
                      <p className="salary">
                        💰 ${job.salary_min}-{job.salary_max}
                      </p>
                      <div className="job-actions">
                        <button className="btn btn-sm btn-info">View Applications</button>
                        <button className="btn btn-sm btn-warning" onClick={() => { window.dispatchEvent(new CustomEvent('edit-job', { detail: job })); }}>Edit</button>
                      </div>
                    </div>
                  ))}
                  
                </div>
              ) : (
                <p className="empty-state">
                  No job postings yet. <button type="button" className="link-button link" onClick={onCreateJob}>Create one now</button>
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="dashboard-content">
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">📨</div>
                <div className="stat-details">
                  <h3>Applications Sent</h3>
                  <p className="stat-number">{appCount}</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">✅</div>
                <div className="stat-details">
                  <h3>Applications Reviewed</h3>
                  <p className="stat-number">0</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">⭐</div>
                <div className="stat-details">
                  <h3>Profile Strength</h3>
                  <p className="stat-number">72%</p>
                </div>
              </div>
            </div>

            <div className="section">
              <h2>Your Applications</h2>
              {applications.length ? (
                <div className="applications-list">
                  {applications.map((app, index) => (
                    <div className="application-card" key={index}>
                      <div className="app-header">
                        <h3>{app.job_title || app.title}</h3>
                        <span className={`badge badge-${app.status}`}>
                          {app.status?.toUpperCase()}
                        </span>
                      </div>
                      <p className="company">{app.job_company || app.company}</p>
                      {app.match_score != null && (
                        <p className="ai-match">
                          AI Match Score: <strong>{app.match_score}%</strong>
                        </p>
                      )}
                      <p className="application-date">Applied on: {app.created_at}</p>
                      <div className="app-actions">
                        <button className="btn btn-sm btn-info">View Details</button>
                        {app.status === 'pending' && (
                          <button className="btn btn-sm btn-danger">Withdraw</button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="empty-state">
                  You haven't applied to any jobs yet. <button type="button" className="link-button link" onClick={() => window.dispatchEvent(new Event('navigate-browse'))}>Browse jobs</button>
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      <footer>
        <p>© 2026 AI Recruitment Portal. All rights reserved.</p>
      </footer>
    </>
  )
}

export default Dashboard
