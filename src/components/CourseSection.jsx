import { useState } from 'react'
import CourseBrowser from './CourseBrowser.jsx'
import CourseForm from './CourseForm.jsx'

function CourseSection({ headingId, title, description, result, selectedId, selectionNotice, onSelect, onLoad,
  canManage = false, mutationResult, onMutate, onResetMutation }) {
  const [formMode, setFormMode] = useState(null)
  const [editingCourse, setEditingCourse] = useState(null)
  const pending = mutationResult?.status === 'pending'

  function openForm(mode, course = null) {
    onResetMutation?.()
    setEditingCourse(course)
    setFormMode(mode)
  }

  async function submitCourse(body) {
    const succeeded = await onMutate(formMode, editingCourse?.listId, body)
    if (succeeded) {
      setFormMode(null)
      setEditingCourse(null)
    }
  }

  function confirmChange(action, course) {
    const verb = action === 'archive' ? 'Archive' : action === 'publish' ? 'Publish' : 'Unpublish'
    if (window.confirm(`${verb} "${course.title}"?`)) {
      onMutate(action, course.listId)
    }
  }

  return (
    <section aria-labelledby={headingId}>
      <h3 id={headingId}>{title}</h3>
      {description && <p>{description}</p>}
      <button type="button" onClick={() => { onResetMutation?.(); onLoad() }}
        disabled={result.status === 'loading' || pending}>
        {result.status === 'error' ? 'Retry' : result.status === 'success' ? 'Refresh' :
          result.status === 'loading' ? 'Loading…' : 'Load courses'}
      </button>
      {canManage && (
        <p>
          <button type="button" disabled={pending || formMode !== null || result.status === 'loading'}
            onClick={() => openForm('create')}>Create course draft</button>
        </p>
      )}
      {mutationResult?.status === 'success' && <p role="status">{mutationResult.message}</p>}
      {mutationResult?.status === 'error' && !formMode && (
        <p role="alert">{mutationResult.error}</p>
      )}
      {selectionNotice && <p role="status">{selectionNotice}</p>}
      {formMode && (
        <CourseForm key={formMode === 'edit' ? editingCourse.listId : 'create'}
          mode={formMode} course={editingCourse} pending={pending}
          error={mutationResult?.status === 'error' ? mutationResult.error : ''}
          onSubmit={submitCourse} onCancel={() => openForm(null)} />
      )}
      {result.status === 'idle' && <p>Choose Load courses to request the latest data.</p>}
      {result.status === 'loading' && <p role="status">Loading courses…</p>}
      {result.status === 'error' && <p role="alert">{result.error}</p>}
      {result.status === 'success' && (
        <CourseBrowser courses={result.items} selectedId={selectedId} onSelect={onSelect}
          pending={pending || formMode !== null}
          onEdit={canManage ? (course) => openForm('edit', course) : undefined}
          onPublish={canManage ? (course) => confirmChange('publish', course) : undefined}
          onUnpublish={canManage ? (course) => confirmChange('unpublish', course) : undefined}
          onArchive={canManage ? (course) => confirmChange('archive', course) : undefined} />
      )}
    </section>
  )
}

export default CourseSection
