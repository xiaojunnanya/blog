import assert from 'node:assert/strict'
import {
  mkdtemp,
  mkdir,
  readFile,
  writeFile,
  rm,
  copyFile,
} from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import { loadFreshModule } from '@docusaurus/utils'
import githubPullRequests from './index.mjs'
import { parsePullRequestPage } from './github.js'

const helpersPath = fileURLToPath(
  new URL(
    '../../components/GitHubPullRequests/pullRequest.ts',
    import.meta.url,
  ),
)
const helpers = await loadFreshModule(helpersPath)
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

test('parses a public PR page as data when the API is unavailable', async () => {
  const payload = {
    payload: {
      pullRequestsLayoutRoute: {
        pullRequest: {
          number: 42,
          title: 'Merged contribution',
          state: 'MERGED',
          createdTime: responseData.created_at,
          mergedTime: '2026-12-31T00:00:00Z',
          commitsCount: 3,
        },
      },
    },
  }
  const html = `<script type="application/json">${JSON.stringify(
    payload,
  )}</script><div class="comment-body"><p>name: pull request</p><h2>Summary</h2><p>The useful description should be extracted automatically.</p></div><div class="Details-content--shown">37 checks passed</div>`
  const data = await parsePullRequestPage(html, reference, helpers)
  assert.equal(data.status, 'merged')
  assert.equal(data.checksPassed, 37)
  assert.equal(
    data.description,
    'The useful description should be extracted automatically.',
  )
  await assert.rejects(
    parsePullRequestPage('<html>Unavailable</html>', reference, helpers),
    /metadata/,
  )
})

test('build loads URLs, deduplicates, caches, and retains data during an outage', async () => {
  const siteDir = await mkdtemp(path.join(os.tmpdir(), 'blog-pull-requests-'))
  const originalFetch = globalThis.fetch
  const originalWarn = console.warn
  try {
    const targetHelper = path.join(
      siteDir,
      'src/components/GitHubPullRequests/pullRequest.ts',
    )
    await mkdir(path.dirname(targetHelper), { recursive: true })
    await mkdir(path.join(siteDir, 'data'))
    await copyFile(helpersPath, targetHelper)
    await writeFile(
      path.join(siteDir, 'data/pullRequests.ts'),
      `export const openSourcePullRequests = ${JSON.stringify([
        {
          repo: reference.repo,
          pullRequests: [reference.url, `${reference.url}/files`],
        },
      ])}`,
    )
    let calls = 0
    globalThis.fetch = async () => {
      calls += 1
      return new Response(JSON.stringify(responseData), { status: 200 })
    }
    const plugin = githubPullRequests({ siteDir })
    const initial = await plugin.loadContent()
    assert.equal(initial.pullRequests.length, 1)
    assert.equal(calls, 1)
    assert.equal(
      (await plugin.loadContent()).pullRequests[0].title,
      responseData.title,
    )
    assert.equal(calls, 1)
    const cachePath = path.join(siteDir, '.cache/github-pull-requests.json')
    const cache = JSON.parse(await readFile(cachePath, 'utf8'))
    for (const value of Object.values(cache)) value.expires = 0
    await writeFile(cachePath, JSON.stringify(cache))
    globalThis.fetch = async () => {
      throw new Error('Offline')
    }
    console.warn = () => {}
    assert.deepEqual(
      (await plugin.loadContent()).pullRequests,
      JSON.parse(JSON.stringify(initial.pullRequests)),
    )
    await rm(cachePath)
    assert.deepEqual((await plugin.loadContent()).pullRequests, [])
  } finally {
    globalThis.fetch = originalFetch
    console.warn = originalWarn
    await rm(siteDir, { recursive: true, force: true })
  }
})
