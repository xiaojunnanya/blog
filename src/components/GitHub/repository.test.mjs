import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import { loadFreshModule } from '@docusaurus/utils'

const helpers = await loadFreshModule(
  fileURLToPath(new URL('./repository.ts', import.meta.url)),
)
const repository = {
  name: 'repo',
  description: 'Snapshot description',
  stargazers_count: 12,
  forks_count: 3,
  owner: { login: 'owner', avatar_url: 'https://github.com/owner.png' },
}

test('resolves repository names and preserves nested destination links', () => {
  assert.equal(helpers.resolveRepositoryName('owner/repo'), 'owner/repo')
  const href = 'https://github.com/owner/repo/tree/main/docs?plain=1#readme'
  assert.equal(helpers.resolveRepositoryName(undefined, href), 'owner/repo')
  assert.equal(helpers.resolveRepositoryName('other/repo', href), 'other/repo')
  assert.equal(helpers.resolveRepositoryName('invalid', href), '')
  assert.equal(
    helpers.resolveRepositoryName(undefined, 'https://example.com/a/b'),
    '',
  )
  assert.deepEqual(helpers.getRepositoryLink('owner/repo', href), {
    href,
    path: 'tree/main/docs?plain=1#readme',
  })
  assert.equal(helpers.formatCount(1200), '1.2K')
})

test('validates API data before it can replace a build snapshot', () => {
  assert.deepEqual(
    helpers.normalizeRepository({ ...repository, extra: 'discarded' }),
    repository,
  )
  assert.equal(
    helpers.normalizeRepository({ ...repository, description: null })
      .description,
    null,
  )
  for (const invalid of [
    null,
    {},
    { ...repository, owner: null },
    { ...repository, stargazers_count: -1 },
    { ...repository, forks_count: '3' },
  ]) {
    assert.throws(() => helpers.normalizeRepository(invalid), /Invalid/)
  }
})

test('fetches fresh data every time and propagates failures without cached results', async t => {
  let calls = 0
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'https://api.github.com/repos/owner/repo')
    assert.equal(options.cache, 'no-store')
    assert.equal(options.headers.Authorization, undefined)
    calls += 1
    if (calls === 3) return new Response(null, { status: 403 })
    if (calls === 4) throw new Error('Offline')
    if (calls === 5) return new Response('{}', { status: 200 })
    return new Response(
      JSON.stringify({ ...repository, stargazers_count: calls }),
      { status: 200 },
    )
  })
  assert.equal((await helpers.loadRepository('owner/repo')).stargazers_count, 1)
  assert.equal((await helpers.loadRepository('owner/repo')).stargazers_count, 2)
  await assert.rejects(helpers.loadRepository('owner/repo'), /GitHub: 403/)
  await assert.rejects(helpers.loadRepository('owner/repo'), /Offline/)
  await assert.rejects(helpers.loadRepository('owner/repo'), /Invalid/)
  assert.equal((await helpers.loadRepository('owner/repo')).stargazers_count, 6)
})

test('uses a token only when explicitly provided by the build', async t => {
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(options.headers.Authorization, 'Bearer build-test-token')
    return new Response(JSON.stringify(repository), { status: 200 })
  })
  assert.deepEqual(
    await helpers.loadRepository('owner/repo', 'build-test-token'),
    repository,
  )
})
