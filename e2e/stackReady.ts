const BASE_URL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost'

export const E2E_SKIP_MESSAGE =
  'Stack not running at http://localhost — run docker compose up -d --wait'

export async function isStackReady(): Promise<boolean> {
  if (process.env.E2E_SKIP === '1') return false
  if (process.env.E2E_READY === '1') return true

  try {
    const res = await fetch(`${BASE_URL}/api/health`, {
      signal: AbortSignal.timeout(3000),
    })
    if (!res.ok) return false
    const body = (await res.json()) as { status?: string }
    return body.status === 'ok'
  } catch {
    return false
  }
}
