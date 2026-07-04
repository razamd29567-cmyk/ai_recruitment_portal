import React from 'react'
import { createRoot } from 'react-dom/client'
import Dashboard from './Dashboard.jsx'
import './index.css'

// Optional bootstrap data injected by server or test page
const initialData = window.__DASHBOARD_DATA__ || {
  session: { username: 'Guest', user_type: 'candidate' },
  user: { username: 'Guest' },
  jobCount: 0,
  jobs: [],
  applications: [],
  appCount: 0,
}

function mount() {
  const container = document.getElementById('root') || document.body.appendChild(document.createElement('div'))
  container.id = 'root'
  createRoot(container).render(
    <React.StrictMode>
      <Dashboard {...initialData} />
    </React.StrictMode>,
  )
}

// Auto-mount when script is loaded
mount()

export default mount
