import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AddTodoForm } from './AddTodoForm.js'

describe('AddTodoForm', () => {
  const onAdd = vi.fn(async () => {})

  beforeEach(() => {
    onAdd.mockReset()
  })

  it('has no Add button (Enter-only submit per SD-3)', () => {
    render(<AddTodoForm onAdd={onAdd} />)
    expect(screen.queryByRole('button', { name: 'Add' })).not.toBeInTheDocument()
  })

  it('submits on Enter and calls onAdd', async () => {
    const user = userEvent.setup()
    render(<AddTodoForm onAdd={onAdd} />)

    const input = screen.getByLabelText('Add a task')
    await user.type(input, 'Buy milk{Enter}')

    expect(onAdd).toHaveBeenCalledWith('Buy milk')
    expect(input).toHaveValue('')
  })

  it('shows inline validation for whitespace-only input', async () => {
    const user = userEvent.setup()
    render(<AddTodoForm onAdd={onAdd} />)

    await user.type(screen.getByLabelText('Add a task'), '   {Enter}')

    expect(screen.getByRole('alert')).toHaveTextContent('Description is required')
    expect(onAdd).not.toHaveBeenCalled()
  })

  it('shows inline validation for over 500 characters', async () => {
    const user = userEvent.setup()
    render(<AddTodoForm onAdd={onAdd} />)

    await user.type(screen.getByLabelText('Add a task'), `${'a'.repeat(501)}{Enter}`)

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Description must be 500 characters or fewer'
    )
    expect(onAdd).not.toHaveBeenCalled()
  })

  it('shows submit error when onAdd fails', async () => {
    onAdd.mockRejectedValue(new Error('Server error'))
    const user = userEvent.setup()
    render(<AddTodoForm onAdd={onAdd} />)

    await user.type(screen.getByLabelText('Add a task'), 'Buy milk{Enter}')

    expect(screen.getByRole('alert')).toHaveTextContent('Server error')
  })
})
