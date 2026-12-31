export type Repository = {
  name: string
  description: string | null
  stargazers_count: number
  forks_count: number
  owner: { login: string; avatar_url: string }
}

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

export function normalizeRepository(value: unknown): Repository {
  const data = value as Repository | null
  if (
    typeof data?.name !== 'string' ||
    typeof data.owner?.login !== 'string' ||
    typeof data.owner.avatar_url !== 'string' ||
    (data.description !== null && typeof data.description !== 'string') ||
    !Number.isInteger(data.stargazers_count) ||
    data.stargazers_count < 0 ||
    !Number.isInteger(data.forks_count) ||
    data.forks_count < 0
  ) {
    throw new Error('Invalid GitHub repository response')
  }
  return {
    name: data.name,
    description: data.description,
    stargazers_count: data.stargazers_count,
    forks_count: data.forks_count,
    owner: { login: data.owner.login, avatar_url: data.owner.avatar_url },
  }
}

export async function loadRepository(
  repo: string,
  token?: string,
): Promise<Repository> {
  const response = await fetch(`https://api.github.com/repos/${repo}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
  })
  if (!response.ok) throw new Error(`GitHub: ${response.status}`)
  return normalizeRepository(await response.json())
}

const numberFormat = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

export function formatCount(count: number): string {
  return numberFormat.format(count)
}
