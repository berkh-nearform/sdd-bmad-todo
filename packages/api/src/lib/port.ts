export function resolvePort(env: NodeJS.ProcessEnv = process.env): number {
  const raw = env.PORT?.trim()

  if (raw === undefined || raw === '') {
    return 3000
  }

  const port = Number.parseInt(raw, 10)

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    console.error(
      `Invalid PORT "${raw}": must be an integer between 1 and 65535`,
    )
    process.exit(1)
  }

  return port
}
