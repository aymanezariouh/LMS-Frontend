import { useState } from 'react'
import { apiRequest, makeApiError } from '../services/api.js'

function LoginForm(props) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    if (loading) return
    setLoading(true)
    setError('')
    let nextSession = null
    try {
      const login = await apiRequest('/auth/login', {
        method: 'POST', body: { email: email, password: password },
      })
      if (!login || typeof login.token !== 'string' || !login.token) {
        throw makeApiError('The login response is missing a token.', 0)
      }
      const profile = await apiRequest('/profiles/me', { token: login.token })
      const user = profile && profile.data && profile.data.user
      if (!user || typeof user !== 'object' || Array.isArray(user) ||
          typeof user.role !== 'string' || !user.role.trim()) {
        throw makeApiError('The profile response is missing a user role.', 0)
      }
      if (typeof user.accountStatus === 'string' &&
          user.accountStatus.trim().toLowerCase() !== 'active') {
        throw makeApiError('This account is not active. Contact an administrator.', 403)
      }
      nextSession = { token: login.token, user: user }
    } catch (requestError) {
      if (requestError && requestError.isApiError) setError(requestError.message)
      else setError('Login failed. Please try again.')
    } finally {
      setPassword('')
      setLoading(false)
    }
    if (nextSession) props.onLogin(nextSession)
  }

  function changeEmail(event) { setEmail(event.target.value) }
  function changePassword(event) { setPassword(event.target.value) }

  let buttonText = 'Log in'
  let loadingText = ''
  if (loading) {
    buttonText = 'Logging in…'
    loadingText = 'Logging in…'
  }
  return (
    <section aria-labelledby="login-heading">
      <h2 id="login-heading">Log in</h2>
      <form onSubmit={handleSubmit}>
        <p><label htmlFor="email">Email</label>{' '}
          <input id="email" name="email" type="email" autoComplete="email" autoFocus
            required disabled={loading} value={email} onChange={changeEmail} /></p>
        <p><label htmlFor="password">Password</label>{' '}
          <input id="password" name="password" type="password" autoComplete="current-password"
            required disabled={loading} value={password} onChange={changePassword} /></p>
        <button type="submit" disabled={loading}>{buttonText}</button>
      </form>
      <p role="status">{loadingText}</p>
      {error && <p role="alert">{error}</p>}
      <p>New here? <button type="button" onClick={props.onRegister}>Create an account</button></p>
    </section>
  )
}

export default LoginForm
