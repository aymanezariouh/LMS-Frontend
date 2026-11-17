import { useState } from 'react'

function UserForm({ mode, user, canSubmit, pending, error, onSubmit, onCancel }) {
  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [validationError, setValidationError] = useState('')
  const [draftValid, setDraftValid] = useState(false)
  const isEdit = mode === 'edit'

  function validateDraft(form) {
    const nextName = name.trim()
    const nextEmail = email.trim()
    if (!nextName) {
      setValidationError('Name is required.')
      return false
    }
    if (!nextEmail) {
      setValidationError('Email is required.')
      return false
    }
    if (!form.elements.email.checkValidity()) {
      setValidationError('Enter a valid email address.')
      return false
    }

    setValidationError('')
    return true
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!canSubmit || pending || !validateDraft(event.currentTarget)) return

    const nextName = name.trim()
    const nextEmail = email.trim()
    setDraftValid(false)
    onSubmit?.({ name: nextName, email: nextEmail })
  }

  function handleValidate(event) {
    setDraftValid(validateDraft(event.currentTarget.form))
  }

  return (
    <form onSubmit={handleSubmit} aria-labelledby="user-form-heading">
      <h4 id="user-form-heading">{isEdit ? 'Edit learner' : 'Create learner'} form draft</h4>
      <p>Role: learner. The backend has not documented admin create/edit fields or validation rules, so saving is disabled.</p>
      <p>
        <label htmlFor="learner-name">Name</label>{' '}
        <input
          id="learner-name"
          name="name"
          type="text"
          required
          disabled={pending}
          value={name}
          onChange={(event) => {
            setName(event.target.value)
            setDraftValid(false)
            setValidationError('')
          }}
        />
      </p>
      <p>
        <label htmlFor="learner-email">Email</label>{' '}
        <input
          id="learner-email"
          name="email"
          type="email"
          required
          disabled={pending}
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            setDraftValid(false)
            setValidationError('')
          }}
        />
      </p>
      {validationError && <p role="alert">{validationError}</p>}
      {draftValid && <p role="status">Draft fields pass local checks. Saving is still unavailable.</p>}
      {error && <p role="alert">{error}</p>}
      {pending && <p role="status">Saving learner…</p>}
      <button type="button" onClick={handleValidate} disabled={pending}>Validate draft</button>{' '}
      <button type="submit" disabled={!canSubmit || pending}>
        {pending ? 'Saving…' : !canSubmit ? 'Save learner (unavailable)' : isEdit ? 'Save changes' : 'Create learner'}
      </button>{' '}
      <button type="button" onClick={onCancel} disabled={pending}>Cancel</button>
    </form>
  )
}

export default UserForm
