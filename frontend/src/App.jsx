import { useCallback, useEffect, useState } from 'react'

import Dashboard from './Dashboard.jsx'
import JobPost from './JobPost.jsx'
import Login from './Login.jsx'
import Register from './Register.jsx'
import JobsList from './JobsList.jsx'
import Interviews from './Interviews.jsx'
import Analytics from './Analytics.jsx'
import Spinner from './Spinner.jsx'
import Toast from './Toast.jsx'
import { API_BASE } from './config.js'
import './App.css'
function App() {
  const [page, setPage] = useState('login')
  const [loading, setLoading] = useState(true)
  const [darkMode, setDarkMode] = useState(false)
  const [toast, setToast] = useState(null)
  const [error, setError] = useState('')
  const [user, setUser] = useState(null)
  const [session, setSession] = useState(null)
  const [jobs, setJobs] = useState([])
  const [applications, setApplications] = useState([])
  const [jobToEdit, setJobToEdit] = useState(null)

  const showToast = (message, type = 'info') => {
    setToast({ message, type })
    window.clearTimeout(window.toastTimeout)
    window.toastTimeout = window.setTimeout(() => setToast(null), 4000)
  }

  const loadDashboard = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/api/dashboard`, {
        credentials: 'include',
      })

      if (!response.ok) {
        throw new Error('Dashboard request failed')
      }

      const data = await response.json()
      setJobs(data.jobs || [])
      setApplications(data.applications || [])

      if (data.user) {
        setUser(data.user)
        setSession({ username: data.user.username, user_type: data.user.user_type })
      }
    } catch (err) {
      console.error(err)
      showToast('Dashboard data could not be loaded.', 'error')
    }
  }, [])

  useEffect(() => {
    async function fetchUser() {
      try {
        const response = await fetch(`${API_BASE}/api/user`, {
          credentials: 'include',
        })

        if (!response.ok) {
          setPage('login')
          return
        }

        const data = await response.json()
        setUser(data.user)
        setSession({ username: data.user.username, user_type: data.user.user_type })
        setPage('dashboard')
        await loadDashboard()
      } catch {
        setPage('login')
      } finally {
        setLoading(false)
      }
    }

    const browseHandler = () => setPage('browse')
    const editHandler = (event) => {
      setJobToEdit(event.detail || null)
      setPage('create_job')
    }

    fetchUser()
    window.addEventListener('navigate-browse', browseHandler)
    window.addEventListener('edit-job', editHandler)

    return () => {
      window.removeEventListener('navigate-browse', browseHandler)
      window.removeEventListener('edit-job', editHandler)
    }
  }, [loadDashboard])

  useEffect(() => {
    document.documentElement.classList.toggle('theme-dark', darkMode)
  }, [darkMode])

  const handleLogin = async ({ email, password }) => {
    setError('')

    try {
      const response = await fetch(`${API_BASE}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()
      if (!response.ok) {
        const message = data.error || 'Login failed.'
        setError(message)
        showToast(message, 'error')
        return
      }

      setUser(data.user)
      setSession({ username: data.user.username, user_type: data.user.user_type })
      setPage('dashboard')
      await loadDashboard()
      showToast('Welcome back!', 'success')
    } catch {
      const message = 'Unable to connect to the backend.'
      setError(message)
      showToast(message, 'error')
    }
  }

  const handleRegister = async ({ username, email, user_type, password, confirm_password }) => {
    setError('')

    try {
      const response = await fetch(`${API_BASE}/api/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username, email, user_type, password, confirm_password }),
      })

      const data = await response.json()
      if (!response.ok) {
        const message = data.error || 'Registration failed.'
        setError(message)
        showToast(message, 'error')
        return
      }

      setUser(data.user)
      setSession({ username: data.user.username, user_type: data.user.user_type })
      setPage('dashboard')
      await loadDashboard()
      showToast('Your account was created successfully.', 'success')
    } catch {
      const message = 'Unable to connect to the backend.'
      setError(message)
      showToast(message, 'error')
    }
  }

  const handleLogout = async () => {
    try {
      await fetch(`${API_BASE}/api/logout`, {
        method: 'POST',
        credentials: 'include',
      })
    } catch {
      console.warn('Logout request failed')
    }

    setSession(null)
    setUser(null)
    setJobs([])
    setApplications([])
    setJobToEdit(null)
    setPage('login')
    setError('')
    showToast('You have been signed out.', 'info')
  }

  const handleCreateJob = () => {
    if (session?.user_type !== 'recruiter') {
      setError('Only recruiters can create jobs.')
      showToast('Only recruiters can create jobs.', 'error')
      return
    }

    setJobToEdit(null)
    setPage('create_job')
  }

  const handleCancelCreateJob = async () => {
    setJobToEdit(null)
    setPage('dashboard')
    await loadDashboard()
  }

  const handleJobCreated = (newJob) => {
    setJobs((prev) => {
      const exists = prev.some((job) => job.id === newJob.id)
      if (exists) {
        return prev.map((job) => (job.id === newJob.id ? newJob : job))
      }
      return [newJob, ...prev]
    })
    setJobToEdit(null)
    setPage('dashboard')
  }

  const pageContent = (() => {
    if (page === 'login') {
      return (
        <Login
          error={error}
          onLogin={handleLogin}
          onNavigateRegister={() => {
            setError('')
            setPage('register')
          }}
        />
      )
    }

    if (page === 'register') {
      return (
        <Register
          error={error}
          onRegister={handleRegister}
          onNavigateLogin={() => {
            setError('')
            setPage('login')
          }}
        />
      )
    }

    if (page === 'create_job') {
      return <JobPost key={jobToEdit?.id || 'new'} onCancel={handleCancelCreateJob} onCreated={handleJobCreated} jobToEdit={jobToEdit} />
    }

    if (page === 'browse') {
      return <JobsList onApplied={() => { setPage('dashboard'); loadDashboard() }} />
    }

    if (page === 'interviews') {
      return <Interviews onBack={() => { setPage('dashboard'); loadDashboard() }} />
    }

    if (page === 'analytics') {
      return <Analytics onBack={() => { setPage('dashboard'); loadDashboard() }} />
    }

    return (
      <Dashboard
        session={session}
        user={user}
        jobCount={jobs.length}
        jobs={jobs}
        applications={applications}
        appCount={applications.length}
        onLogout={handleLogout}
        onCreateJob={handleCreateJob}
        onInterviews={() => setPage('interviews')}
        onAnalytics={() => setPage('analytics')}
      />
    )
  })()

  return (
    <div className="app-shell">
      <button type="button" className="theme-toggle" onClick={() => setDarkMode((value) => !value)}>
        {darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      </button>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      {loading ? <Spinner text="Loading portal..." /> : pageContent}
    </div>
  )
}

export default App
