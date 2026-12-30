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

export function resolveRepositoryName(repo?: string, href?: string): string {
  const repository = typeof repo === 'string' ? repo.trim() : ''
  if (repository) return isRepositoryName(repository) ? repository : ''
  if (typeof href !== 'string') return ''

  try {
    const url = new URL(href.trim())
    if (
      url.hostname !== 'github.com' ||
      (url.protocol !== 'https:' && url.protocol !== 'http:')
    ) {
      return ''
    }
    const inferredRepository = url.pathname.split('/').slice(1, 3).join('/')
    return isRepositoryName(inferredRepository) ? inferredRepository : ''
  } catch {
    return ''
  }
}

export function getRepositoryLink(repo: string, href?: string) {
  const fallback = { href: `https://github.com/${repo}`, path: '' }
  const destination = typeof href === 'string' ? href.trim() : ''
  if (!destination) return fallback

  try {
    const url = new URL(destination)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return fallback

    const repositoryPath = `/${repo}`
    const isSameRepository =
      url.hostname === 'github.com' &&
      (url.pathname.toLowerCase() === repositoryPath.toLowerCase() ||
        url.pathname
          .toLowerCase()
          .startsWith(`${repositoryPath.toLowerCase()}/`))

    // Keep the full route: refs can contain slashes, so their boundary is ambiguous.
    const path = isSameRepository
      ? url.pathname.slice(repositoryPath.length).replace(/^\//, '') +
        url.search +
        url.hash
      : destination

    return { href: destination, path }
  } catch {
    return fallback
  }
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
