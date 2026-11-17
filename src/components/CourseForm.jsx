import { useState } from 'react'

function CourseForm({ mode, course, pending, error, onSubmit, onCancel }) {
  const isEdit = mode === 'edit'
  const [title, setTitle] = useState(isEdit ? course.title : '')
  const [description, setDescription] = useState('')
  const [objectives, setObjectives] = useState('')
  const [level, setLevel] = useState('beginner')
  const [category, setCategory] = useState('')
  const [estimatedDuration, setEstimatedDuration] = useState(
    isEdit && course.estimatedDuration != null ? String(course.estimatedDuration) : '',
  )
  const [validationError, setValidationError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    if (pending) return

    const trimmedTitle = title.trim()
    const duration = estimatedDuration === '' ? null : Number(estimatedDuration)
    if (!trimmedTitle || (!isEdit && (!description.trim() || !category.trim()))) {
      setValidationError('Fill in the required course fields.')
      return
    }
    if (duration !== null && (!Number.isInteger(duration) || duration < 1)) {
      setValidationError('Duration must be a whole number of at least one minute.')
      return
    }

    let body
    if (isEdit) {
      body = {}
      if (trimmedTitle !== course.title) body.title = trimmedTitle
      if (duration !== null && duration !== course.estimatedDuration) {
        body.estimatedDuration = duration
      }
      if (Object.keys(body).length === 0) {
        setValidationError('Change the title or duration before saving.')
        return
      }
    } else {
      if (duration === null) {
        setValidationError('Duration is required.')
        return
      }
      body = {
        title: trimmedTitle,
        description: description.trim(),
        objectives: objectives.split('\n').map((item) => item.trim()).filter(Boolean),
        level,
        category: category.trim(),
        estimatedDuration: duration,
      }
    }
    setValidationError('')
    onSubmit(body)
  }

  return (
    <form onSubmit={handleSubmit} aria-labelledby="course-form-heading">
      <h4 id="course-form-heading">{isEdit ? 'Edit course' : 'Create course'}</h4>
      {isEdit && <p>The documented PATCH example shows title and estimated duration. Other editable fields need backend confirmation.</p>}
      {!isEdit && <p>New courses start as drafts. These form checks are basic frontend checks; the API does not document exact field validation.</p>}
      <p>
        <label htmlFor="course-title">Title</label>{' '}
        <input id="course-title" name="title" required disabled={pending} value={title}
          onChange={(event) => setTitle(event.target.value)} />
      </p>
      {!isEdit && (
        <>
          <p>
            <label htmlFor="course-description">Description</label>{' '}
            <textarea id="course-description" name="description" required disabled={pending}
              value={description} onChange={(event) => setDescription(event.target.value)} />
          </p>
          <p>
            <label htmlFor="course-objectives">Objectives (one per line)</label>{' '}
            <textarea id="course-objectives" name="objectives" disabled={pending}
              value={objectives} onChange={(event) => setObjectives(event.target.value)} />
          </p>
          <p>
            <label htmlFor="course-level">Level</label>{' '}
            <select id="course-level" name="level" disabled={pending} value={level}
              onChange={(event) => setLevel(event.target.value)}>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </p>
          <p>
            <label htmlFor="course-form-category">Category</label>{' '}
            <input id="course-form-category" name="category" required disabled={pending}
              value={category} onChange={(event) => setCategory(event.target.value)} />
          </p>
        </>
      )}
      <p>
        <label htmlFor="course-duration">Estimated duration (minutes)</label>{' '}
        <input id="course-duration" name="estimatedDuration" type="number" min="1" step="1"
          required={!isEdit} disabled={pending} value={estimatedDuration}
          onChange={(event) => setEstimatedDuration(event.target.value)} />
      </p>
      {validationError && <p role="alert">{validationError}</p>}
      {error && <p role="alert">{error}</p>}
      {pending && <p role="status">Saving course…</p>}
      <button type="submit" disabled={pending}>{pending ? 'Saving…' : isEdit ? 'Save changes' : 'Create draft'}</button>{' '}
      <button type="button" onClick={onCancel} disabled={pending}>Cancel</button>
    </form>
  )
}

export default CourseForm
