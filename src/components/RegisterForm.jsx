import { useState } from 'react'
import { apiRequest } from '../services/api.js'

function RegisterForm({ onLoginLink }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    if (loading) return
    setError('')
    setSuccess('')
    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError('All fields are required.')
      return
    }
    if (password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    try {
      await apiRequest('/auth/register', {
        method: 'POST',
        body: { name: name.trim(), email: email.trim(), password },
      })
      setPassword('')
      setConfirmPassword('')
      setSuccess('Account created. You can now log in.')
    } catch (requestError) {
      if (requestError && requestError.isApiError) setError(requestError.message)
      else setError('Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section aria-labelledby="register-heading">
      <h2 id="register-heading">Create an account</h2>
      <form onSubmit={handleSubmit}>
        <p><label htmlFor="register-name">Full name</label>{' '}
          <input id="register-name" autoComplete="name" required disabled={loading}
            value={name} onChange={(event) => setName(event.target.value)} /></p>
        <p><label htmlFor="register-email">Email</label>{' '}
          <input id="register-email" type="email" autoComplete="email" required disabled={loading}
            value={email} onChange={(event) => setEmail(event.target.value)} /></p>
        <p><label htmlFor="register-password">Password</label>{' '}
          <input id="register-password" type="password" autoComplete="new-password" required
            minLength="8" disabled={loading} value={password}
            onChange={(event) => setPassword(event.target.value)} /></p>
        <p><label htmlFor="register-confirm">Confirm password</label>{' '}
          <input id="register-confirm" type="password" autoComplete="new-password" required
            disabled={loading} value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)} /></p>
        {error && <p role="alert">{error}</p>}
        {success && <p role="status">{success}</p>}
        <button type="submit" disabled={loading}>{loading ? 'Creating account…' : 'Create account'}</button>
      </form>
      <p><button type="button" onClick={onLoginLink}>Back to log in</button></p>
    </section>
  )
}

export default RegisterForm
