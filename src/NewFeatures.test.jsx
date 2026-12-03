// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router'
import App from './App.jsx'

const requestMock = vi.hoisted(() => vi.fn())
vi.mock('axios', () => ({ default: { create: () => ({ request: requestMock }) } }))

function ok(data) {
  return { status: 200, data: JSON.stringify({ success: true, data }) }
}

function openAs(role, path) {
  sessionStorage.setItem('lms-session', JSON.stringify({ token: 'test-token', user: {
    _id: role + '-1', name: 'Test User', email: 'test@example.com', role,
  } }))
  window.history.replaceState({}, '', path)
  render(<BrowserRouter><App /></BrowserRouter>)
}

beforeEach(() => { sessionStorage.clear(); requestMock.mockReset() })
afterEach(() => { cleanup() })

it('loads trainer statistics on the dashboard', async () => {
  requestMock.mockResolvedValue(ok({ coursesCount: 2, courses: [{ courseId: 'course-1', courseTitle: 'React', enrolledLearnersCount: 4 }] }))
  openAs('trainer', '/dashboard')
  expect(await screen.findByText('courses Count:')).toBeTruthy()
  expect(screen.getByText('React')).toBeTruthy()
  expect(requestMock.mock.calls[0][0]).toMatchObject({ url: '/trainer/statistics', headers: { Authorization: 'Bearer test-token' } })
})

it('lets an admin load users, change a role, and create an account', async () => {
  const users = [{ _id: 'user-1', name: 'Ada', email: 'ada@example.com', role: 'learner', accountStatus: 'active' }]
  requestMock.mockImplementation(async (request) => {
    if (request.url === '/admin/users' && request.method === 'GET') return ok({ users })
    if (request.url === '/admin/users/user-1' && request.method === 'PATCH') {
      users[0] = { ...users[0], ...request.data }
      return ok({ user: users[0] })
    }
    if (request.url === '/admin/users' && request.method === 'POST') return ok({ user: { _id: 'user-2', ...request.data } })
    throw new Error('Unexpected request: ' + request.url)
  })
  openAs('admin', '/admin/users')
  expect(await screen.findByText('Ada')).toBeTruthy()
  fireEvent.change(screen.getByLabelText('Role'), { target: { value: 'trainer' } })
  fireEvent.click(screen.getByRole('button', { name: 'Save role' }))
  expect(await screen.findByText('User updated.')).toBeTruthy()
  expect(requestMock.mock.calls.at(-1)[0]).toMatchObject({ url: '/admin/users/user-1', method: 'PATCH', data: { role: 'trainer' } })
  fireEvent.click(screen.getByRole('button', { name: 'Add user' }))
  fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Ben' } })
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ben@example.com' } })
  fireEvent.change(screen.getByLabelText('Temporary password'), { target: { value: 'secret123' } })
  fireEvent.click(screen.getByRole('button', { name: 'Create user' }))
  expect(await screen.findByText('User created.')).toBeTruthy()
  expect(requestMock.mock.calls.some(([request]) => request.url === '/admin/users' && request.method === 'POST')).toBe(true)
})

it('enrolls a learner and lets them cancel enrollment from course details', async () => {
  let enrolled = false
  const course = { _id: 'course-1', title: 'React Basics', category: 'Programming', level: 'beginner' }
  const enrollment = { _id: 'enrollment-1', course: 'course-1', status: 'active' }
  requestMock.mockImplementation(async (request) => {
    if (request.url === '/courses/course-1') return ok({ course })
    if (request.url === '/enrollments/me') return ok({ enrollments: enrolled ? [{ ...enrollment, course }] : [] })
    if (request.url === '/courses/course-1/modules') return ok({ modules: [{ _id: 'module-1', title: 'Introduction' }] })
    if (request.url === '/enrollments/courses/course-1/enroll') { enrolled = true; return ok({ enrollment }) }
    if (request.url === '/enrollments/enrollment-1/cancel') { enrolled = false; return ok({ enrollment: { ...enrollment, status: 'dropped' } }) }
    throw new Error('Unexpected request: ' + request.url)
  })
  openAs('learner', '/courses/course-1')
  expect(await screen.findByRole('heading', { name: 'React Basics' })).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Enroll in course' }))
  expect(await screen.findByText('Introduction')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Cancel enrollment' }))
  await waitFor(() => expect(screen.getByRole('button', { name: 'Enroll in course' })).toBeTruthy())
  expect(requestMock.mock.calls.some(([request]) => request.url === '/enrollments/enrollment-1/cancel' && request.method === 'PATCH')).toBe(true)
})
