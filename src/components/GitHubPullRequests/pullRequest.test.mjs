import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import { loadFreshModule } from '@docusaurus/utils'

const helpers = await loadFreshModule(
  fileURLToPath(new URL('./pullRequest.ts', import.meta.url)),
)
const reference = helpers.parsePullRequestUrl(
  'https://github.com/owner/repo/pull/42',
)
const responseData = {
  title: 'A title fetched from GitHub',
  body: '## Summary\nAn automatically fetched description of this contribution.',
  state: 'open',
  merged: false,
  created_at: '2026-12-30T00:00:00Z',
  commits: 2,
}

test('parses and canonicalizes PR links, rejects other sites and routes', () => {
  assert.deepEqual(
    helpers.parsePullRequestUrl(`${reference.url}/files?diff=split#comment`),
    reference,
  )
  for (const url of [
    'https://example.com/owner/repo/pull/42',
    'https://github.com/owner/repo/issues/42',
    'https://github.com/owner/repo/pull/0',
    'https://user:password@github.com/owner/repo/pull/42',
    'javascript:alert(1)',
  ]) {
    assert.equal(helpers.parsePullRequestUrl(url), null)
  }
})

test('repository objects and PRs retain array order, including after reordering', () => {
  const projects = [
    {
      repo: 'second/repo',
      pullRequests: [
        'https://github.com/second/repo/pull/20',
        'https://github.com/second/repo/pull/3',
        'https://github.com/second/repo/pull/20/files',
        reference.url,
      ],
    },
    { repo: 'owner/repo', pullRequests: [reference.url] },
  ]
  const result = helpers.resolvePullRequestProjects(projects)
  assert.deepEqual(
    result.groups.map(group => group.repo),
    ['second/repo', 'owner/repo'],
  )
  assert.deepEqual(
    result.groups[0].pullRequests.map(pr => pr.number),
    [20, 3],
  )
  assert.deepEqual(result.invalidUrls, [reference.url])
  const reordered = helpers.resolvePullRequestProjects(
    projects.slice().reverse(),
  )
  assert.deepEqual(
    reordered.groups.map(group => group.repo),
    ['owner/repo', 'second/repo'],
  )
  assert.deepEqual(
    reordered.groups[1].pullRequests.map(pr => pr.number),
    [20, 3],
  )
})

test('sorts PRs by status, preserving ties and placing unloaded entries last', () => {
  const entries = [
    { id: 'closed', data: { status: 'closed' } },
    { id: 'unloaded' },
    { id: 'open-first', data: { status: 'open' } },
    { id: 'merged-first', data: { status: 'merged' } },
    { id: 'draft', data: { status: 'draft' } },
    { id: 'open-second', data: { status: 'open' } },
    { id: 'merged-second', data: { status: 'merged' } },
    { id: 'unavailable' },
  ]
  const originalOrder = entries.map(entry => entry.id)
  assert.deepEqual(
    helpers.sortPullRequestsByStatus(entries).map(entry => entry.id),
    [
      'merged-first',
      'merged-second',
      'open-first',
      'open-second',
      'draft',
      'closed',
      'unloaded',
      'unavailable',
    ],
  )
  assert.deepEqual(
    entries.map(entry => entry.id),
    originalOrder,
  )

  const refreshed = entries.map(entry =>
    entry.id === 'closed' ? { ...entry, data: { status: 'merged' } } : entry,
  )
  assert.equal(helpers.sortPullRequestsByStatus(refreshed)[0].id, 'closed')
})

test('derives metadata and status without manually configured fields', () => {
  for (const [extra, expected] of [
    [{}, 'open'],
    [{ draft: true }, 'draft'],
    [{ state: 'closed' }, 'closed'],
    [{ state: 'closed', merged: true }, 'merged'],
  ]) {
    const data = helpers.normalizePullRequest(reference, {
      ...responseData,
      ...extra,
    })
    assert.equal(data.status, expected)
    assert.equal(data.title, responseData.title)
    assert.match(data.description, /^An automatically fetched/)
    assert.equal(data.url, reference.url)
  }
  assert.throws(
    () =>
      helpers.normalizePullRequest(reference, {
        ...responseData,
        merged_at: 'invalid',
      }),
    /Invalid/,
  )
})

test('fetches current API data on every visit and propagates failures', async t => {
  let calls = 0
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'https://api.github.com/repos/owner/repo/pulls/42')
    assert.equal(options.cache, 'no-store')
    assert.equal(options.headers.Authorization, undefined)
    calls += 1
    if (calls === 3) return new Response(null, { status: 403 })
    if (calls === 4) throw new Error('Offline')
    if (calls === 5) return new Response('{}', { status: 200 })
    return new Response(
      JSON.stringify({
        ...responseData,
        ...(calls > 1 ? { state: 'closed', merged: true } : {}),
      }),
      { status: 200 },
    )
  })

  assert.equal((await helpers.fetchPullRequest(reference)).status, 'open')
  assert.equal((await helpers.fetchPullRequest(reference)).status, 'merged')
  await assert.rejects(helpers.fetchPullRequest(reference), /GitHub: 403/)
  await assert.rejects(helpers.fetchPullRequest(reference), /Offline/)
  await assert.rejects(helpers.fetchPullRequest(reference), /Invalid/)
  assert.equal((await helpers.fetchPullRequest(reference)).status, 'merged')
  assert.equal(calls, 6)
})

test('uses a token only when explicitly supplied by the build plugin', async t => {
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(options.headers.Authorization, 'Bearer build-test-token')
    return new Response(JSON.stringify(responseData), { status: 200 })
  })
  assert.equal(
    (await helpers.fetchPullRequest(reference, 'build-test-token')).status,
    'open',
  )
})
