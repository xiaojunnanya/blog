export type Repository = {
  name: string
  description: string | null
  stargazers_count: number
  forks_count: number
  owner: { login: string; avatar_url: string }
}

const cache = new Map<string, { expires: number; data: Repository }>()
const pending = new Map<string, Promise<Repository>>()
const cacheDuration = 5 * 60 * 1000

export function isRepositoryName(repo: string): boolean {
  return /^[a-z\d][a-z\d-]*\/(?!\.{1,2}$)[a-z\d._-]+$/i.test(repo)
}

export function loadRepository(repo: string): Promise<Repository> {
  const key = repo.toLowerCase()
  const cached = cache.get(key)
  if (cached && cached.expires > Date.now()) {
    return Promise.resolve(cached.data)
  }
  const request = pending.get(key)
  if (request) return request

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 10000)
  const promise = fetch(`https://api.github.com/repos/${repo}`, {
    headers: { Accept: 'application/vnd.github+json' },
    signal: controller.signal,
  })
    .then(async response => {
      if (!response.ok) throw new Error(`GitHub: ${response.status}`)
      const data: Repository = await response.json()
      if (
        typeof data?.name !== 'string' ||
        typeof data.owner?.login !== 'string' ||
        typeof data.owner.avatar_url !== 'string' ||
        (data.description !== null && typeof data.description !== 'string') ||
        !Number.isFinite(data.stargazers_count) ||
        !Number.isFinite(data.forks_count)
      ) {
        throw new Error('Invalid GitHub repository response')
      }
      cache.set(key, { data, expires: Date.now() + cacheDuration })
      return data
    })
    .finally(() => {
      clearTimeout(timeout)
      pending.delete(key)
    })
  pending.set(key, promise)
  return promise
}

const numberFormat = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

export function formatCount(count: number): string {
  return numberFormat.format(count)
}
