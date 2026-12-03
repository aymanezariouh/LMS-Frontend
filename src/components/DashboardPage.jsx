import { useEffect, useState } from 'react'
import { apiRequest, makeApiError } from '../services/api.js'

function labelFor(key) {
  return key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]/g, ' ')
}

function displayValue(value) {
  if (value == null) return 'Not available'
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (typeof value === 'object') return value.title || value.name || value.courseTitle || JSON.stringify(value)
  return String(value)
}

function Statistics({ data }) {
  return Object.entries(data).map(([key, value]) => {
    if (Array.isArray(value)) {
      return <section key={key}>
        <h3>{labelFor(key)}</h3>
        {value.length === 0 ? <p>No data yet.</p> : <ul>{value.map((item, index) =>
          <li key={item?._id || item?.courseId || index}>
            {item && typeof item === 'object'
              ? <dl>{Object.entries(item).map(([field, fieldValue]) =>
                <div key={field}><dt>{labelFor(field)}</dt><dd>{displayValue(fieldValue)}</dd></div>)}</dl>
              : displayValue(item)}
          </li>)}</ul>}
      </section>
    }
    if (value && typeof value === 'object') {
      return <section key={key}><h3>{labelFor(key)}</h3><Statistics data={value} /></section>
    }
    return <p key={key}><strong>{labelFor(key)}:</strong> {displayValue(value)}</p>
  })
}

function DashboardPage({ role, session, onUnauthorized }) {
  const [result, setResult] = useState({ status: 'loading', data: null, error: '' })
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    let active = true
    const path = role === 'admin' ? '/admin/statistics' : '/trainer/statistics'
    async function load() {
      setResult({ status: 'loading', data: null, error: '' })
      try {
        const response = await apiRequest(path, {
          token: session.token, signal: session.controller.signal, onUnauthorized,
        })
        const data = response?.data?.statistics || response?.data
        if (!data || typeof data !== 'object' || Array.isArray(data)) {
          throw makeApiError('The server returned invalid statistics.', 0)
        }
        if (active && !session.controller.signal.aborted) setResult({ status: 'success', data, error: '' })
      } catch (error) {
        if (active && !session.controller.signal.aborted) {
          setResult({ status: 'error', data: null, error: error.isApiError ? error.message : 'Unable to load statistics.' })
        }
      }
    }
    load()
    return () => { active = false }
  }, [role, session, onUnauthorized, refresh])

  return <section aria-labelledby="dashboard-heading">
    <h2 id="dashboard-heading">{role === 'admin' ? 'Admin' : 'Trainer'} dashboard</h2>
    <button type="button" disabled={result.status === 'loading'} onClick={() => setRefresh((value) => value + 1)}>
      {result.status === 'error' ? 'Retry' : 'Refresh statistics'}
    </button>
    {result.status === 'loading' && <p role="status">Loading statistics…</p>}
    {result.status === 'error' && <p role="alert">{result.error}</p>}
    {result.status === 'success' && (Object.keys(result.data).length
      ? <Statistics data={result.data} /> : <p>No statistics available yet.</p>)}
  </section>
}

export default DashboardPage
