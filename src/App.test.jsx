// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router'
import App from './App.jsx'

const requestMock = vi.hoisted(() => vi.fn())
vi.mock('axios', () => ({
  default: { create: () => ({ request: requestMock }) },
}))

function renderApp() {
  return render(<BrowserRouter><App /></BrowserRouter>)
}

const user = (role) => ({ _id: `${role}-id`, name: `${role} Example`, email: `${role}@example.test`, role, accountStatus: 'active' })
const course = (overrides = {}) => ({ _id: 'course-1', title: 'Course One', category: 'Programming', level: 'beginner', status: 'draft', trainer: 'trainer-1', ...overrides })
const reply = (status, data) => ({ status, data: JSON.stringify(data) })
const ok = (data) => reply(200, { success: true, data })

async function login(role, requestMock) {
  requestMock.mockResolvedValueOnce(reply(200, { success: true, token: 'placeholder-token', data: { user: { id: `${role}-id` } } }))
  requestMock.mockResolvedValueOnce(ok({ user: user(role) }))
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: `${role}@example.test` } })
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'placeholder-password' } })
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }))
  await screen.findByText(`Signed in as ${role} Example`)
}

beforeEach(() => {
  sessionStorage.clear()
  window.history.replaceState({}, '', '/')
  requestMock.mockReset()
})
afterEach(() => { cleanup(); vi.restoreAllMocks() })

describe('LMS session and courses with isolated responses', () => {
  it('uses the server profile role for admin navigation and clears saved login on logout', async () => {
    renderApp()
    await login('admin', requestMock)
    expect(screen.getByRole('link', { name: 'Courses' })).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'My courses' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Log out' }))
    expect(screen.getByRole('heading', { name: 'Log in' })).toBeTruthy()
    expect(sessionStorage.getItem('lms-session')).toBeNull()
    expect(screen.queryByText('Signed in as admin Example')).toBeNull()
    expect(requestMock).toHaveBeenCalledTimes(2)
    expect(requestMock.mock.calls[0][0]).toMatchObject({
      url: '/auth/login', method: 'POST',
      data: { email: 'admin@example.test', password: 'placeholder-password' },
    })
    expect(requestMock.mock.calls[1][0]).toMatchObject({
      url: '/profiles/me', headers: { Authorization: 'Bearer placeholder-token' },
    })
  })

  it('keeps admin controls out of the learner layout', async () => {
    renderApp()
    await login('learner', requestMock)
    expect(screen.getByText('Email: learner@example.test')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'My courses' })).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'Users' })).toBeNull()
  })

  it('clears a rejected login password and never opens a private view', async () => {
    requestMock.mockResolvedValueOnce(reply(400, { success: false, message: 'Credentials rejected.' }))
    renderApp()
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'admin@example.test' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'placeholder-password' } })
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }))
    expect(await screen.findByRole('alert')).toHaveProperty('textContent', 'Credentials rejected.')
    expect(screen.getByLabelText('Password').value).toBe('')
    expect(screen.queryByRole('button', { name: 'Courses' })).toBeNull()
  })

  it('shows a connection error when the server cannot be reached', async () => {
    requestMock.mockRejectedValueOnce(new Error('Network Error'))
    renderApp()
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'admin@example.test' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'placeholder-password' } })
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }))
    expect((await screen.findByRole('alert')).textContent).toContain('Unable to reach the server.')
  })

  it('clears a session on protected 401 but preserves it and shows Access denied on 403', async () => {
    renderApp()
    await login('admin', requestMock)
    fireEvent.click(screen.getByRole('link', { name: 'Courses' }))
    requestMock.mockResolvedValueOnce(reply(403, { success: false, message: 'Forbidden' }))
    fireEvent.click(screen.getByRole('button', { name: 'Load courses' }))
    expect(await screen.findByRole('alert')).toHaveProperty('textContent', 'Access denied.')
    expect(screen.getByText('Signed in as admin Example')).toBeTruthy()
    requestMock.mockResolvedValueOnce(reply(401, { success: false, message: 'Expired' }))
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Log in' })).toBeTruthy())
  })

  it.each([
    [400, 'Rejected field.', 'Rejected field.'],
    [403, 'Forbidden', 'Access denied.'],
    [409, 'Conflict.', 'Conflict.'],
  ])('keeps edited values after a rejected %i mutation and shows no success', async (status, serverMessage, message) => {
    renderApp()
    await login('admin', requestMock)
    fireEvent.click(screen.getByRole('link', { name: 'Courses' }))
    requestMock.mockResolvedValueOnce(ok({ courses: [course()] }))
    fireEvent.click(screen.getByRole('button', { name: 'Load courses' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Course One' }))
    fireEvent.click(screen.getByRole('button', { name: 'Edit course' }))
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Changed title' } })
    requestMock.mockResolvedValueOnce(reply(status, { success: false, message: serverMessage }))
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByRole('alert')).toHaveProperty('textContent', message)
    expect(screen.getByLabelText('Title').value).toBe('Changed title')
    expect(screen.queryByText('Course updated.')).toBeNull()
    expect(screen.getByText('Signed in as admin Example')).toBeTruthy()
  })

  it('filters a loaded list locally while retaining details outside the filter', async () => {
    renderApp()
    await login('admin', requestMock)
    fireEvent.click(screen.getByRole('link', { name: 'Courses' }))
    requestMock.mockResolvedValueOnce(ok({ courses: [course(), course({ _id: 'course-2', title: 'Course Two', category: 'Design' })] }))
    fireEvent.click(screen.getByRole('button', { name: 'Load courses' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Course One' }))
    const requestsBeforeFilter = requestMock.mock.calls.length
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Design' } })
    expect(screen.queryByRole('button', { name: 'Course One' })).toBeNull()
    expect(screen.getByText('The selected course is outside the current filters.')).toBeTruthy()
    expect(screen.getByText('Course One', { selector: 'dd' })).toBeTruthy()
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'all' } })
    fireEvent.change(screen.getByLabelText('Search courses'), { target: { value: 'two' } })
    expect(screen.queryByRole('button', { name: 'Course One' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Course Two' })).toBeTruthy()
    expect(requestMock).toHaveBeenCalledTimes(requestsBeforeFilter)
  })

  it('does not restore private courses when a pending request resolves after logout', async () => {
    renderApp()
    await login('admin', requestMock)
    fireEvent.click(screen.getByRole('link', { name: 'Courses' }))
    let finish
    requestMock.mockImplementationOnce(() => new Promise((resolve) => { finish = resolve }))
    fireEvent.click(screen.getByRole('button', { name: 'Load courses' }))
    expect(screen.getByText('Loading courses…')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Log out' }))
    finish(ok({ courses: [course()] }))
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Log in' })).toBeTruthy())
    expect(screen.queryByText('Course One')).toBeNull()
  })

  it('publishes a draft only after server confirmation and refreshes its selected details', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
    renderApp()
    await login('admin', requestMock)
    fireEvent.click(screen.getByRole('link', { name: 'Courses' }))
    requestMock.mockResolvedValueOnce(ok({ courses: [course()] }))
    fireEvent.click(screen.getByRole('button', { name: 'Load courses' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Course One' }))
    const requestsBeforeCancel = requestMock.mock.calls.length
    fireEvent.click(screen.getByRole('button', { name: 'Publish course' }))
    expect(requestMock).toHaveBeenCalledTimes(requestsBeforeCancel)
    confirm.mockReturnValue(true)
    requestMock.mockResolvedValueOnce(ok({ course: course({ status: 'published' }) }))
    requestMock.mockResolvedValueOnce(ok({ courses: [course({ status: 'published' })] }))
    fireEvent.click(screen.getByRole('button', { name: 'Publish course' }))
    expect(await screen.findByText('Course published.')).toBeTruthy()
    expect(screen.getByText('published', { selector: 'dd' })).toBeTruthy()
    expect(requestMock.mock.calls.at(-2)[0].url).toMatch(/\/courses\/course-1\/publish$/)
  })

  it('registers a learner with matching passwords and shows server errors', async () => {
    renderApp()
    fireEvent.click(screen.getByRole('button', { name: 'Create an account' }))
    expect(window.location.pathname).toBe('/register')
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'New Learner' } })
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'new@example.test' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'password123' } })
    fireEvent.change(screen.getByLabelText('Confirm password'), { target: { value: 'different' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }))
    expect(screen.getByRole('alert').textContent).toBe('Passwords do not match.')
    expect(requestMock).not.toHaveBeenCalled()
    fireEvent.change(screen.getByLabelText('Confirm password'), { target: { value: 'password123' } })
    requestMock.mockResolvedValueOnce(reply(409, { success: false, message: 'Email already used.' }))
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }))
    expect((await screen.findByRole('alert')).textContent).toBe('Email already used.')
    requestMock.mockResolvedValueOnce(ok({ user: { id: 'new-id' } }))
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }))
    expect((await screen.findByRole('status')).textContent).toContain('Account created.')
    expect(requestMock.mock.calls.at(-1)[0].url).toMatch(/\/auth\/register$/)
    expect(requestMock.mock.calls.at(-1)[0].data).toEqual({
      name: 'New Learner', email: 'new@example.test', password: 'password123',
    })
  })

  it('restores a session after remount and opens the profile route', async () => {
    const app = renderApp()
    await login('learner', requestMock)
    fireEvent.click(screen.getByRole('link', { name: 'Profile' }))
    expect(window.location.pathname).toBe('/profile')
    expect(screen.getByRole('heading', { name: 'My profile' })).toBeTruthy()
    app.unmount()
    renderApp()
    expect(screen.getByText('Signed in as learner Example')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'My profile' })).toBeTruthy()
    expect(requestMock).toHaveBeenCalledTimes(2)
  })

  it('lets trainers manage courses but does not show admin users', async () => {
    renderApp()
    await login('trainer', requestMock)
    expect(window.location.pathname).toBe('/admin/courses')
    expect(screen.getByRole('heading', { name: 'Trainer courses' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Create course draft' })).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'Users' })).toBeNull()
  })

  it('opens a direct registration URL and redirects a guest away from private routes', async () => {
    window.history.replaceState({}, '', '/register')
    const app = renderApp()
    expect(screen.getByRole('heading', { name: 'Create an account' })).toBeTruthy()
    app.unmount()

    window.history.replaceState({}, '', '/admin/courses')
    renderApp()
    await waitFor(() => expect(window.location.pathname).toBe('/login'))
    expect(screen.getByRole('heading', { name: 'Log in' })).toBeTruthy()
  })

  it('opens the public course catalogue for a guest and loads it automatically', async () => {
    window.history.replaceState({}, '', '/courses')
    requestMock.mockResolvedValueOnce(ok({ courses: [course()] }))
    renderApp()
    expect(screen.getByRole('heading', { name: 'Explore courses' })).toBeTruthy()
    expect(await screen.findByRole('button', { name: 'Course One' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Log in' })).toBeTruthy()
    expect(requestMock.mock.calls[0][0].url).toBe('/courses')
    expect(requestMock.mock.calls[0][0].headers.Authorization).toBeUndefined()
  })

  it('lets a guest retry a failed public course request', async () => {
    window.history.replaceState({}, '', '/courses')
    requestMock.mockResolvedValueOnce(reply(500, { success: false, message: 'Server unavailable.' }))
    renderApp()
    expect((await screen.findByRole('alert')).textContent).toBe('Server unavailable.')
    requestMock.mockResolvedValueOnce(ok({ courses: [course()] }))
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByRole('button', { name: 'Course One' })).toBeTruthy()
  })

  it('keeps the learner navigation while showing public courses', async () => {
    renderApp()
    await login('learner', requestMock)
    requestMock.mockResolvedValueOnce(ok({ courses: [course()] }))
    fireEvent.click(screen.getByRole('link', { name: 'Published courses' }))
    expect(await screen.findByRole('button', { name: 'Course One' })).toBeTruthy()
    expect(screen.getByText('Signed in as learner Example')).toBeTruthy()
  })

  it('denies a learner who opens the manager URL directly', () => {
    sessionStorage.setItem('lms-session', JSON.stringify({
      token: 'placeholder-token', user: user('learner'),
    }))
    window.history.replaceState({}, '', '/admin/courses')
    renderApp()
    expect(screen.getByRole('alert').textContent).toBe('Access denied.')
    expect(screen.queryByRole('button', { name: 'Create course draft' })).toBeNull()
  })

  it('keeps the modules placeholder for learners only', () => {
    sessionStorage.setItem('lms-session', JSON.stringify({
      token: 'placeholder-token', user: user('admin'),
    }))
    window.history.replaceState({}, '', '/courses/modules')
    renderApp()
    expect(screen.getByRole('alert').textContent).toBe('Access denied.')
    expect(screen.queryByRole('link', { name: 'Modules' })).toBeNull()
  })
})
