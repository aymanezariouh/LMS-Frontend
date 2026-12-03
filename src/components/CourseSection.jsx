import { useState } from 'react'
import CourseBrowser from './CourseBrowser.jsx'
import CourseForm from './CourseForm.jsx'

function CourseSection(props) {
  const [formMode, setFormMode] = useState(null)
  const [editingCourse, setEditingCourse] = useState(null)
  const pending = props.mutationResult && props.mutationResult.status === 'pending'

  function openForm(mode, course) {
    if (props.onResetMutation) props.onResetMutation()
    setEditingCourse(course || null)
    setFormMode(mode)
  }

  function createCourse() { openForm('create') }
  function editCourse(course) { openForm('edit', course) }
  function cancelForm() { openForm(null) }

  async function submitCourse(body) {
    let courseId = null
    if (editingCourse) courseId = editingCourse.listId
    const succeeded = await props.onMutate(formMode, courseId, body)
    if (succeeded) {
      setFormMode(null)
      setEditingCourse(null)
    }
  }

  function confirmChange(action, course) {
    let verb = 'Unpublish'
    if (action === 'archive') verb = 'Archive'
    if (action === 'publish') verb = 'Publish'
    if (window.confirm(verb + ' "' + course.title + '"?')) {
      props.onMutate(action, course.listId)
    }
  }

  function publishCourse(course) { confirmChange('publish', course) }
  function unpublishCourse(course) { confirmChange('unpublish', course) }
  function archiveCourse(course) { confirmChange('archive', course) }

  function refreshCourses() {
    if (props.onResetMutation) props.onResetMutation()
    props.onLoad()
  }

  let loadText = 'Load courses'
  if (props.result.status === 'error') loadText = 'Retry'
  if (props.result.status === 'success') loadText = 'Refresh'
  if (props.result.status === 'loading') loadText = 'Loading…'

  let formError = ''
  if (props.mutationResult && props.mutationResult.status === 'error') {
    formError = props.mutationResult.error
  }
  let formKey = 'create'
  if (formMode === 'edit' && editingCourse) formKey = editingCourse.listId

  let browser = null
  if (props.result.status === 'success') {
    let edit = null
    let publish = null
    let unpublish = null
    let archive = null
    if (props.canManage) {
      edit = editCourse
      publish = publishCourse
      unpublish = unpublishCourse
      archive = archiveCourse
    }
    browser = <CourseBrowser courses={props.result.items} selectedId={props.selectedId}
      onSelect={props.onSelect} pending={pending || formMode !== null}
      onEdit={edit} onPublish={publish} onUnpublish={unpublish} onArchive={archive}
      canOpenDetails={props.canOpenDetails} />
  }

  return (
    <section aria-labelledby={props.headingId}>
      <h3 id={props.headingId}>{props.title}</h3>
      {props.description && <p>{props.description}</p>}
      <button type="button" onClick={refreshCourses}
        disabled={props.result.status === 'loading' || pending}>{loadText}</button>
      {props.canManage && <p><button type="button" onClick={createCourse}
        disabled={pending || formMode !== null || props.result.status === 'loading'}>
        Create course draft
      </button></p>}
      {props.mutationResult && props.mutationResult.status === 'success' &&
        <p role="status">{props.mutationResult.message}</p>}
      {props.mutationResult && props.mutationResult.status === 'error' && !formMode &&
        <p role="alert">{props.mutationResult.error}</p>}
      {props.selectionNotice && <p role="status">{props.selectionNotice}</p>}
      {formMode && <CourseForm key={formKey}
        mode={formMode} course={editingCourse} pending={pending} error={formError}
        onSubmit={submitCourse} onCancel={cancelForm} />}
      {props.result.status === 'idle' && <p>Choose Load courses to request the latest data.</p>}
      {props.result.status === 'loading' && <p role="status">Loading courses…</p>}
      {props.result.status === 'error' && <p role="alert">{props.result.error}</p>}
      {browser}
    </section>
  )
}

export default CourseSection
