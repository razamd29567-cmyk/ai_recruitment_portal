export default function InterviewDashboard({ interviews = [] }) {
  if (!interviews.length) {
    return <div className="panel">No interviews scheduled yet.</div>
  }

  return (
    <div className="card-grid">
      {interviews.map((interview) => (
        <div className="interview-card" key={interview.id}>
          <h4>{interview.job_title || `Application ${interview.application_id}`}</h4>
          <p>Status: <strong>{interview.status}</strong></p>
          <p>When: {new Date(interview.scheduled_at).toLocaleString()}</p>
          <p>Duration: {interview.duration_minutes || 30} minutes</p>
          <p>Mode: {interview.mode || 'Remote'}</p>
          {interview.candidate_name && <p>Candidate: {interview.candidate_name}</p>}
          {interview.recruiter_name && <p>Recruiter: {interview.recruiter_name}</p>}
          {interview.feedback && <p>Feedback: {interview.feedback}</p>}
        </div>
      ))}
    </div>
  )
}
