import { useState } from 'react'

function Login({ error, onLogin, onNavigateRegister }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [formError, setFormError] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!email || !password) {
      setFormError('Please enter both email and password.')
      return
    }

    setFormError('')
    onLogin({ email, password })
  }

  return (
    <div className="page auth-page">
      <div className="container auth-container">
        <div className="auth-header">
             <h1>🤖 AI Recruitment Portal</h1> 
          <p>Smart Recruitment Made Easy</p>
        </div>

        {(error || formError) && (
          <div className="alert alert-error">{error || formError}</div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              required
              placeholder="Enter your email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              required
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block">
            Sign In
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Don't have an account?{' '}
            <button type="button" className="link-button" onClick={onNavigateRegister}>
              Register here
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login
