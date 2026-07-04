import { useState } from "react";
import { API_BASE } from './config.js'

const buildInitialJob = (jobToEdit) => ({
  title: jobToEdit?.title || '',
  category: jobToEdit?.job_type || '',
  qualification: jobToEdit?.description || '',
  experience: jobToEdit?.experience_level || '',
  skills: (jobToEdit?.required_skills || '').split(',').filter(Boolean),
  interviewRounds: [],
  company: jobToEdit?.company || '',
  location: jobToEdit?.location || '',
  salary_min: jobToEdit?.salary_min || '',
  salary_max: jobToEdit?.salary_max || '',
})

function JobPost({ onCancel, onCreated, jobToEdit }) 
{
  const [job, setJob] = useState(() => buildInitialJob(jobToEdit));
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const isEditing = Boolean(jobToEdit?.id)

  const handleSkillChange = (skill) => {
    setJob((prev) => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter((s) => s !== skill)
        : [...prev.skills, skill],
    }));
  };

  const handleRoundChange = (round) => {
    setJob((prev) => ({
      ...prev,
      interviewRounds: prev.interviewRounds.includes(round)
        ? prev.interviewRounds.filter((r) => r !== round)
        : [...prev.interviewRounds, round],
    }));
  };

  const handleSubmit = async (e) => {
  e.preventDefault()
  setSubmitting(true)

  try {
    const res = await fetch(`${API_BASE}/api/jobs`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        title: job.title,
        company: job.company,
        location: job.location,
        salary_min: job.salary_min,
        salary_max: job.salary_max,
        category: job.category,
        qualification: job.qualification,
        experience: job.experience,
        user_id: 1   // 👈 IMPORTANT (ADD THIS)
      })
    })

    const data = await res.json()

    if (!res.ok) {
      throw new Error(data.error || "Create job failed")
    }

    setSuccessMessage("Job created successfully ✅")
    onCreated()

  } catch (err) {
    setErrorMessage(err.message)
  } finally {
    setSubmitting(false)
  }
}

    
  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <div>
            <h2>{isEditing ? 'Edit Job Post' : 'Create New Job'}</h2>
            <p>{isEditing ? 'Update the job details and publish the posting.' : 'Publish a new job opening with required skills and interview stages.'}</p>
          </div>
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        </div>

        <div className="panel job-post-panel">
          {errorMessage && <div className="alert alert-error">{errorMessage}</div>}
          {successMessage && <div className="alert alert-success">{successMessage}</div>}

          <form className="form-grid" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="job-title">Job Title</label>
              <input id="job-title" type="text" placeholder="Job Title" value={job.title} onChange={(e) => setJob({ ...job, title: e.target.value })} />
            </div>

            <div className="form-group">
              <label htmlFor="company">Company</label>
              <input id="company" type="text" placeholder="Company" value={job.company} onChange={(e) => setJob({ ...job, company: e.target.value })} />
            </div>

            <div className="form-group">
              <label htmlFor="location">Location</label>
              <input id="location" type="text" placeholder="Location" value={job.location} onChange={(e) => setJob({ ...job, location: e.target.value })} />
            </div>

            <div className="form-group">
              <label htmlFor="salary-min">Salary Min</label>
              <input id="salary-min" type="number" placeholder="Salary Min" value={job.salary_min} onChange={(e) => setJob({ ...job, salary_min: e.target.value })} />
            </div>

            <div className="form-group">
              <label htmlFor="salary-max">Salary Max</label>
              <input id="salary-max" type="number" placeholder="Salary Max" value={job.salary_max} onChange={(e) => setJob({ ...job, salary_max: e.target.value })} />
            </div>

            <div className="form-group">
              <label htmlFor="category">Category</label>
              <select id="category" value={job.category} onChange={(e) => setJob({ ...job, category: e.target.value })}>
                <option value="">Select Category</option>
                <option>IT</option>
                <option>Agriculture</option>
                <option>Healthcare</option>
                <option>Banking</option>
                <option>Education</option>
                <option>Marketing</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="qualification">Qualification</label>
              <input id="qualification" type="text" placeholder="Qualification" value={job.qualification} onChange={(e) => setJob({ ...job, qualification: e.target.value })} />
            </div>

            <div className="form-group">
              <label htmlFor="experience">Experience</label>
              <input id="experience" type="text" placeholder="Experience" value={job.experience} onChange={(e) => setJob({ ...job, experience: e.target.value })} />
            </div>

            <div className="form-group form-group-full">
              <label>Skills Required</label>
              <div className="checkbox-grid">
                {['Python', 'Java', 'JavaScript', 'Communication'].map((skill) => (
                  <label key={skill} className="checkbox-item">
                    <input type="checkbox" checked={job.skills.includes(skill)} onChange={() => handleSkillChange(skill)} />
                    {skill}
                  </label>
                ))}
              </div>
            </div>

            <div className="form-group form-group-full">
              <label>Interview Process</label>
              <div className="checkbox-grid">
                {['Aptitude Test', 'Technical Round', 'HR Round'].map((round) => (
                  <label key={round} className="checkbox-item">
                    <input type="checkbox" checked={job.interviewRounds.includes(round)} onChange={() => handleRoundChange(round)} />
                    {round}
                  </label>
                ))}
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" disabled={submitting} className="btn btn-primary">
                {submitting ? (isEditing ? 'Saving...' : 'Creating...') : (isEditing ? 'Save Changes' : 'Create Job')}
              </button>

              <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>

              {isEditing && jobToEdit && jobToEdit.id && (
                <button type="button" className="btn btn-danger" onClick={async () => {
                  if (!confirm('Delete this job?')) return
                  try {
                    const res = await fetch(`${API_BASE}/api/jobs/${jobToEdit.id}`, { method: 'DELETE', credentials: 'include' })
                    if (!res.ok) throw await res.json()
                    alert('Job deleted')
                    if (onCancel) onCancel()
                  } catch (e) {
                    alert(e?.error || 'Failed to delete job')
                  }
                }}>
                  Delete
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
  
}
export default JobPost;
