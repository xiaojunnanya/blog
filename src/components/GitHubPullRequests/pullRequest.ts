export type PullRequestStatus = 'open' | 'merged' | 'closed' | 'draft'

const statusOrder: Record<PullRequestStatus, number> = {
  merged: 0,
  open: 1,
  draft: 2,
  closed: 3,
}

export function sortPullRequestsByStatus<
  T extends { data?: { status: PullRequestStatus } },
>(entries: readonly T[]): T[] {
  const priority = (entry: T) =>
    entry.data ? statusOrder[entry.data.status] : 4
  return [...entries].sort((left, right) => priority(left) - priority(right))
}

export type PullRequestReference = {
  repo: string
  number: number
  url: string
}

export type PullRequestProject = {
  repo: string
  pullRequests: readonly string[]
}

export function resolvePullRequestProjects(
  projects: readonly PullRequestProject[],
) {
  const groups: { repo: string; pullRequests: PullRequestReference[] }[] = []
  const invalidUrls: string[] = []
  const seen = new Set<string>()
  projects.forEach(project => {
    const repo = project.repo.trim()
    const entries: PullRequestReference[] = []
    project.pullRequests.forEach(url => {
      const reference = parsePullRequestUrl(url)
      if (!reference || reference.repo.toLowerCase() !== repo.toLowerCase()) {
        invalidUrls.push(url)
        return
      }
      const key = reference.url.toLowerCase()
      if (seen.has(key)) return
      seen.add(key)
      entries.push(reference)
    })
    if (entries.length) groups.push({ repo, pullRequests: entries })
  })
  return { groups, invalidUrls }
}

export type PullRequest = PullRequestReference & {
  title: string
  description: string
  status: PullRequestStatus
  createdAt: string
  mergedAt?: string
  closedAt?: string
  commits: number
  checksPassed?: number
}

export function parsePullRequestUrl(
  value: string,
): PullRequestReference | null {
  try {
    const url = new URL(value.trim())
    const match = url.pathname.match(
      /^\/([a-z\d][a-z\d-]*)\/([a-z\d._-]+)\/pull\/([1-9]\d*)(?:\/.*)?$/i,
    )
    if (
      url.protocol !== 'https:' ||
      url.hostname !== 'github.com' ||
      url.port ||
      url.username ||
      url.password ||
      !match ||
      !Number.isSafeInteger(Number(match[3]))
    )
      return null

    const repo = `${match[1]}/${match[2]}`
    const number = Number(match[3])
    return { repo, number, url: `https://github.com/${repo}/pull/${number}` }
  } catch {
    return null
  }
}

export function summarizeBody(body: string): string {
  const summary = body
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]*>/g, '')
    .split(/\n/)
    .map(line =>
      line
        .replace(/^\s*(?:#{1,6}\s+|[-*>]\s+|\d+\.\s+)/, '')
        .replace(/[`*_]/g, '')
        .trim(),
    )
    .filter(
      line =>
        line.length > 15 &&
        !/^(?:name:|about:|title:|labels:|assignees:|请详细描述|请列出|\(简要描述)/i.test(
          line,
        ),
    )
    .join(' ')
  return summary.length > 180 ? `${summary.slice(0, 179).trimEnd()}…` : summary
}

export function normalizePullRequest(
  reference: PullRequestReference,
  value: unknown,
): PullRequest {
  const data = value as Record<string, unknown> | null
  const validDate = (date: unknown): date is string =>
    typeof date === 'string' && Number.isFinite(Date.parse(date))
  if (
    !data ||
    typeof data.title !== 'string' ||
    !['open', 'closed'].includes(String(data.state)) ||
    typeof data.merged !== 'boolean' ||
    !validDate(data.created_at) ||
    (data.merged_at != null && !validDate(data.merged_at)) ||
    (data.closed_at != null && !validDate(data.closed_at)) ||
    typeof data.commits !== 'number' ||
    !Number.isInteger(data.commits) ||
    data.commits < 0
  )
    throw new Error('Invalid GitHub pull request response')

  return {
    ...reference,
    title: data.title,
    description: summarizeBody(typeof data.body === 'string' ? data.body : ''),
    status: data.merged
      ? 'merged'
      : data.state === 'closed'
      ? 'closed'
      : data.draft
      ? 'draft'
      : 'open',
    createdAt: data.created_at,
    mergedAt: validDate(data.merged_at) ? data.merged_at : undefined,
    closedAt: validDate(data.closed_at) ? data.closed_at : undefined,
    commits: data.commits,
  }
}

export async function fetchPullRequest(
  reference: PullRequestReference,
  token?: string,
) {
  const response = await fetch(
    `https://api.github.com/repos/${reference.repo}/pulls/${reference.number}`,
    {
      headers: {
        Accept: 'application/vnd.github+json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      signal: AbortSignal.timeout(10000),
    },
  )
  if (!response.ok) throw new Error(`GitHub: ${response.status}`)
  return normalizePullRequest(reference, await response.json())
}

const requests = new Map<
  string,
  { expires: number; promise: Promise<PullRequest> }
>()

export function loadPullRequest(reference: PullRequestReference) {
  const key = reference.url.toLowerCase()
  const cached = requests.get(key)
  if (cached && cached.expires > Date.now()) return cached.promise
  const promise = fetchPullRequest(reference)
  requests.set(key, { expires: Date.now() + 5 * 60 * 1000, promise })
  return promise
}
