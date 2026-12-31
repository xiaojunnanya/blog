import assert from 'node:assert/strict'
import {
  copyFile,
  mkdir,
  mkdtemp,
  readdir,
  rm,
  writeFile,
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
  title: 'Build snapshot title',
  body: 'A description captured when the website was built.',
  state: 'open',
  merged: false,
  created_at: '2026-12-30T00:00:00Z',
  commits: 2,
}
const pagePayload = {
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
const pageHtml = `<script type="application/json">${JSON.stringify(
  pagePayload,
)}</script><div class="comment-body"><p>A description from the public pull request page.</p></div>`

async function createPlugin(t) {
  const siteDir = await mkdtemp(path.join(os.tmpdir(), 'blog-pr-build-'))
  t.after(() => rm(siteDir, { recursive: true, force: true }))
  const target = path.join(
    siteDir,
    'src/components/GitHubPullRequests/pullRequest.ts',
  )
  await mkdir(path.dirname(target), { recursive: true })
  await copyFile(helpersPath, target)
  await mkdir(path.join(siteDir, 'data'))
  await writeFile(
    path.join(siteDir, 'data/pullRequests.ts'),
    `export const openSourcePullRequests = ${JSON.stringify([
      {
        repo: reference.repo,
        pullRequests: [reference.url, `${reference.url}/files`],
      },
    ])}`,
  )
  return { plugin: githubPullRequests({ siteDir }), siteDir }
}

test('builds a fresh shared snapshot on every build without a disk cache', async t => {
  const { plugin, siteDir } = await createPlugin(t)
  let calls = 0
  t.mock.method(globalThis, 'fetch', async url => {
    assert.equal(url, 'https://api.github.com/repos/owner/repo/pulls/42')
    calls += 1
    return new Response(
      JSON.stringify({
        ...responseData,
        ...(calls > 1 ? { state: 'closed', merged: true } : {}),
      }),
      { status: 200 },
    )
  })
  const first = await plugin.loadContent()
  const second = await plugin.loadContent()
  assert.equal(
    first.pullRequests.length,
    1,
    'duplicate PR links are fetched once per build',
  )
  assert.equal(first.pullRequests[0].status, 'open')
  assert.equal(second.pullRequests[0].status, 'merged')
  assert.equal(calls, 2)
  assert.deepEqual((await readdir(siteDir)).sort(), ['data', 'src'])
  let globalData
  plugin.contentLoaded({
    content: second,
    actions: {
      setGlobalData: data => {
        globalData = data
      },
    },
  })
  assert.deepEqual(globalData, second)
})

test('build falls back to the public PR page when the API is unavailable', async t => {
  const { plugin } = await createPlugin(t)
  const urls = []
  t.mock.method(globalThis, 'fetch', async url => {
    urls.push(url)
    return url === reference.url
      ? new Response(pageHtml, { status: 200 })
      : new Response(null, { status: 403 })
  })
  const snapshot = await plugin.loadContent()
  assert.equal(snapshot.pullRequests[0].status, 'merged')
  assert.equal(snapshot.pullRequests[0].commits, 3)
  assert.deepEqual(urls, [
    'https://api.github.com/repos/owner/repo/pulls/42',
    reference.url,
  ])
})

test('build omits unavailable details without failing or reusing an old snapshot', async t => {
  const { plugin } = await createPlugin(t)
  t.mock.method(
    globalThis,
    'fetch',
    async () => new Response(JSON.stringify(responseData), { status: 200 }),
  )
  assert.equal((await plugin.loadContent()).pullRequests[0].status, 'open')
  t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('Offline')
  })
  t.mock.method(console, 'warn', () => {})
  assert.deepEqual((await plugin.loadContent()).pullRequests, [])
})

test('public page fallback validates PR metadata', async () => {
  const data = await parsePullRequestPage(pageHtml, reference, helpers)
  assert.equal(data.status, 'merged')
  assert.equal(
    data.description,
    'A description from the public pull request page.',
  )
  await assert.rejects(
    parsePullRequestPage('<html>Unavailable</html>', reference, helpers),
    /metadata/,
  )
  await assert.rejects(
    parsePullRequestPage(pageHtml, { ...reference, number: 43 }, helpers),
    /metadata/,
  )
})
