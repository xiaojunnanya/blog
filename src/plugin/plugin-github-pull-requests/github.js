function textContent(node) {
  if (node.nodeName === '#text') return node.value
  const text = (node.childNodes || []).map(textContent).join(' ')
  return /^(?:p|div|h[1-6]|li|br)$/.test(node.nodeName) ? `${text}\n` : text
}

// Build-only fallback when the GitHub API is unavailable or rate limited.
async function readPullRequestPage(reference, helpers) {
  const response = await fetch(reference.url, {
    signal: AbortSignal.timeout(10000),
    cache: 'no-store',
    headers: { 'User-Agent': 'blog-contributions' },
  })
  if (!response.ok) throw new Error(`GitHub page: ${response.status}`)
  return parsePullRequestPage(await response.text(), reference, helpers)
}

async function parsePullRequestPage(html, reference, helpers) {
  const { parse } = await import('parse5')
  let metadata
  let body = ''
  function visit(node) {
    if (node.nodeName === 'script') {
      const content = textContent(node)
      if (content.includes('pullRequestsLayoutRoute')) {
        try {
          const data = JSON.parse(content)
          metadata =
            data.payload?.pullRequestsLayoutRoute?.pullRequest ?? metadata
        } catch {
          // Parse embedded JSON as data; never evaluate page scripts.
        }
      }
    }
    const classes =
      node.attrs
        ?.find(attribute => attribute.name === 'class')
        ?.value.split(/\s+/) || []
    if (!body && classes.includes('comment-body')) body = textContent(node)
    for (const child of node.childNodes || []) visit(child)
  }
  visit(parse(html))
  if (
    !metadata ||
    metadata.number !== reference.number ||
    !['OPEN', 'CLOSED', 'MERGED', 'DRAFT'].includes(metadata.state)
  ) {
    throw new Error('GitHub page did not contain pull request metadata')
  }
  return helpers.normalizePullRequest(reference, {
    title: metadata.title,
    body,
    state: ['CLOSED', 'MERGED'].includes(metadata.state) ? 'closed' : 'open',
    merged: metadata.state === 'MERGED',
    draft: metadata.state === 'DRAFT' || metadata.isDraft,
    created_at: metadata.createdTime,
    merged_at: metadata.mergedTime,
    closed_at: metadata.closedTime,
    commits: metadata.commitsCount,
  })
}

module.exports = { readPullRequestPage, parsePullRequestPage }
