import { useState, type FormEvent } from 'react'

const MAX_LENGTH = 500

type AddTodoFormProps = {
  onAdd: (description: string) => Promise<void>
}

export function AddTodoForm({ onAdd }: AddTodoFormProps) {
  const [description, setDescription] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function validate(value: string): string | null {
    const trimmed = value.trim()
    if (trimmed.length === 0) return 'Description is required'
    if (trimmed.length > MAX_LENGTH) return 'Description must be 500 characters or fewer'
    return null
  }

  async function submit() {
    const error = validate(description)
    if (error) {
      setValidationError(error)
      return
    }

    setValidationError(null)
    setSubmitError(null)
    setIsSubmitting(true)
    try {
      await onAdd(description.trim())
      setDescription('')
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to add task')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await submit()
  }

  const displayError = validationError ?? submitError

  return (
    <form onSubmit={handleSubmit} className="mb-4">
      <input
        type="text"
        value={description}
        onChange={(event) => {
          setDescription(event.target.value)
          if (validationError) setValidationError(null)
          if (submitError) setSubmitError(null)
        }}
        placeholder="Add a task…"
        enterKeyHint="done"
        disabled={isSubmitting}
        aria-label="Add a task"
        className="w-full rounded-lg border border-[#E5E5E5] bg-white px-4 py-3 text-base text-[#171717] outline-none focus:border-[#404040] focus:ring-1 focus:ring-[#404040] disabled:opacity-60"
      />
      {displayError ? (
        <p className="mt-2 text-sm text-[#991B1B]" role="alert">
          {displayError}
        </p>
      ) : null}
    </form>
  )
}
