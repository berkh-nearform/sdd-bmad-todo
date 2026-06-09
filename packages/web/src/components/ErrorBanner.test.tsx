import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ErrorBanner } from './ErrorBanner.js'

describe('ErrorBanner', () => {
  it('renders message with role="alert"', () => {
    render(<ErrorBanner message="Something went wrong" />)

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong')
  })

  it('calls onRetry when Try again clicked', async () => {
    const onRetry = vi.fn()
    const user = userEvent.setup()

    render(<ErrorBanner message="Error" onRetry={onRetry} />)

    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('Try again button is focusable via Tab', async () => {
    const user = userEvent.setup()

    render(<ErrorBanner message="Error" onRetry={vi.fn()} />)

    await user.tab()

    expect(screen.getByRole('button', { name: 'Try again' })).toHaveFocus()
  })

  it('omits button when onRetry not provided', () => {
    render(<ErrorBanner message="Error" />)

    expect(
      screen.queryByRole('button', { name: 'Try again' })
    ).not.toBeInTheDocument()
  })
})
