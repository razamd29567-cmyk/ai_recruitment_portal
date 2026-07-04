import { useState } from 'react'

function Register({ error, onRegister, onNavigateLogin }) {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [userType, setUserType] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [formError, setFormError] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!username || !email || !userType || !password || !confirmPassword) {
      setFormError('Please fill in all fields.')
      return
    }

    if (password !== confirmPassword) {
      setFormError('Passwords do not match.')
      return
    }

    setFormError('')
    onRegister({
      username,
      email,
      user_type: userType,
      password,
      confirm_password: confirmPassword,
    })
  }

  return (
    <div className="page auth-page">
      <div className="container auth-container">
        <div className="auth-header">
          <h1>🤖 AI Recruitment Portal</h1>
          <p>Create Your Account</p>
        </div>

        {(error || formError) && (
          <div className="alert alert-error">{error || formError}</div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              name="username"
              required
              placeholder="Choose a username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
            />
          </div>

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
            <label htmlFor="user_type">I am a:</label>
            <select
              id="user_type"
              name="user_type"
              required
              className="form-select"
              value={userType}
              onChange={(event) => setUserType(event.target.value)}
            >
              <option value="">Select user type</option>
              <option value="recruiter">Recruiter</option>
              <option value="candidate">Job Candidate</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              required
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirm_password">Confirm Password</label>
            <input
              type="password"
              id="confirm_password"
              name="confirm_password"
              required
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block">
            Create Account
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Already have an account?{' '}
            <button type="button" className="link-button" onClick={onNavigateLogin}>
              Sign in here
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Register
