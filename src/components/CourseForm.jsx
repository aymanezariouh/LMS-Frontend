import { useState } from 'react'

function CourseForm(props) {
  const mode = props.mode
  const course = props.course
  const pending = props.pending
  const error = props.error
  const onSubmit = props.onSubmit
  const onCancel = props.onCancel
  const isEdit = mode === 'edit'
  let startingTitle = ''
  let startingDuration = ''
  if (isEdit) {
    startingTitle = course.title
    if (course.estimatedDuration != null) startingDuration = String(course.estimatedDuration)
  }
  const [title, setTitle] = useState(startingTitle)
  const [description, setDescription] = useState('')
  const [objectives, setObjectives] = useState('')
  const [level, setLevel] = useState('beginner')
  const [category, setCategory] = useState('')
  const [estimatedDuration, setEstimatedDuration] = useState(startingDuration)
  const [validationError, setValidationError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    if (pending) return

    const trimmedTitle = title.trim()
    let duration = null
    if (estimatedDuration !== '') duration = Number(estimatedDuration)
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
      if (!body.title && !body.estimatedDuration) {
        setValidationError('Change the title or duration before saving.')
        return
      }
    } else {
      if (duration === null) {
        setValidationError('Duration is required.')
        return
      }
      const objectiveList = []
      for (const line of objectives.split('\n')) {
        const item = line.trim()
        if (item) objectiveList.push(item)
      }
      body = {
        title: trimmedTitle,
        description: description.trim(),
        objectives: objectiveList,
        level,
        category: category.trim(),
        estimatedDuration: duration,
      }
    }
    setValidationError('')
    onSubmit(body)
  }

  function changeTitle(event) { setTitle(event.target.value) }
  function changeDescription(event) { setDescription(event.target.value) }
  function changeObjectives(event) { setObjectives(event.target.value) }
  function changeLevel(event) { setLevel(event.target.value) }
  function changeCategory(event) { setCategory(event.target.value) }
  function changeDuration(event) { setEstimatedDuration(event.target.value) }

  let heading = 'Create course'
  let submitText = 'Create draft'
  if (isEdit) {
    heading = 'Edit course'
    submitText = 'Save changes'
  }
  if (pending) submitText = 'Saving…'

  return (
    <form onSubmit={handleSubmit} aria-labelledby="course-form-heading">
      <h4 id="course-form-heading">{heading}</h4>
      {isEdit && <p>The documented PATCH example shows title and estimated duration. Other editable fields need backend confirmation.</p>}
      {!isEdit && <p>New courses start as drafts. These form checks are basic frontend checks; the API does not document exact field validation.</p>}
      <p>
        <label htmlFor="course-title">Title</label>{' '}
        <input id="course-title" name="title" required disabled={pending} value={title}
          onChange={changeTitle} />
      </p>
      {!isEdit && (
        <>
          <p>
            <label htmlFor="course-description">Description</label>{' '}
            <textarea id="course-description" name="description" required disabled={pending}
              value={description} onChange={changeDescription} />
          </p>
          <p>
            <label htmlFor="course-objectives">Objectives (one per line)</label>{' '}
            <textarea id="course-objectives" name="objectives" disabled={pending}
              value={objectives} onChange={changeObjectives} />
          </p>
          <p>
            <label htmlFor="course-level">Level</label>{' '}
            <select id="course-level" name="level" disabled={pending} value={level}
              onChange={changeLevel}>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </p>
          <p>
            <label htmlFor="course-form-category">Category</label>{' '}
            <input id="course-form-category" name="category" required disabled={pending}
              value={category} onChange={changeCategory} />
          </p>
        </>
      )}
      <p>
        <label htmlFor="course-duration">Estimated duration (minutes)</label>{' '}
        <input id="course-duration" name="estimatedDuration" type="number" min="1" step="1"
          required={!isEdit} disabled={pending} value={estimatedDuration}
          onChange={changeDuration} />
      </p>
      {validationError && <p role="alert">{validationError}</p>}
      {error && <p role="alert">{error}</p>}
      {pending && <p role="status">Saving course…</p>}
      <button type="submit" disabled={pending}>{submitText}</button>{' '}
      <button type="button" onClick={onCancel} disabled={pending}>Cancel</button>
    </form>
  )
}

export default CourseForm
