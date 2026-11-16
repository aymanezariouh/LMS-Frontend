import CourseBrowser from './CourseBrowser.jsx'

function CourseSection({ headingId, title, description, result, selectedId, onSelect, onLoad }) {
  return (
    <section aria-labelledby={headingId}>
      <h3 id={headingId}>{title}</h3>
      {description && <p>{description}</p>}
      <button type="button" onClick={onLoad} disabled={result.status === 'loading'}>
        {result.status === 'error' ? 'Retry' : result.status === 'success' ? 'Refresh' :
          result.status === 'loading' ? 'Loading…' : 'Load courses'}
      </button>
      {result.status === 'idle' && <p>Choose Load courses to request the latest data.</p>}
      {result.status === 'loading' && <p role="status">Loading courses…</p>}
      {result.status === 'error' && <p role="alert">{result.error}</p>}
      {result.status === 'success' && (
        <CourseBrowser courses={result.items} selectedId={selectedId} onSelect={onSelect} />
      )}
    </section>
  )
}

export default CourseSection
