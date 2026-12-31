import assert from 'node:assert/strict'
import {
  copyFile,
  mkdir,
  mkdtemp,
  readdir,
  rm,
  writeFile,
} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import { loadFreshModule } from '@docusaurus/utils'
import githubRepositories from './index.mjs'
import { collectRepositoryNames } from './repositories.mjs'

const helpersPath = fileURLToPath(
  new URL('../../components/GitHub/repository.ts', import.meta.url),
)
const helpers = await loadFreshModule(helpersPath)

test('collects rendered Markdown cards and ignores code examples and comments', () => {
  const markdown = [
    '<GitHub repo="Owner/Repo" />',
    '',
    '<GitHub\n href="https://github.com/other/project/tree/main/docs"\n personalDescription="My description" />',
    '',
    '<GitHub repo="owner/repo" />',
    '',
    '<GitHub repo="invalid" />',
    '',
    '```mdx',
    '<GitHub repo="example/fenced" />',
    '```',
    '',
    '`<GitHub repo="example/inline" />`',
    '',
    '<!-- <GitHub repo="example/comment" /> -->',
  ].join('\n')
  assert.deepEqual(
    collectRepositoryNames(markdown, false, helpers.resolveRepositoryName),
    ['owner/repo', 'other/project'],
  )
})

test('collects MDX string props while ignoring expressions and examples', () => {
  const mdx = [
    '<GitHub repo={"Owner/Repo"} href="https://github.com/ignored/repo" />',
    '',
    '<GitHub href="https://github.com/other/project/blob/main/README.md" />',
    '',
    '<GitHub repo={dynamicRepo} />',
    '',
    '{/* <GitHub repo="example/comment" /> */}',
    '',
    '```jsx',
    '<GitHub repo="example/fenced" />',
    '```',
  ].join('\n')
  assert.deepEqual(
    collectRepositoryNames(mdx, true, helpers.resolveRepositoryName),
    ['owner/repo', 'other/project'],
  )
})

async function createPlugin(t) {
  const siteDir = await mkdtemp(
    path.join(os.tmpdir(), 'blog-repository-build-'),
  )
  t.after(() => rm(siteDir, { recursive: true, force: true }))
  const target = path.join(siteDir, 'src/components/GitHub/repository.ts')
  await mkdir(path.dirname(target), { recursive: true })
  await copyFile(helpersPath, target)
  const sources = {
    'docs/test.md': '---\ntitle: Test\n---\n<GitHub repo="owner/repo" />',
    'blog/test.md':
      '<GitHub href="https://github.com/owner/repo/tree/main/docs" />',
    'src/pages/test.mdx': '<GitHub repo="other/project" />',
  }
  for (const [source, content] of Object.entries(sources)) {
    await mkdir(path.dirname(path.join(siteDir, source)), { recursive: true })
    await writeFile(path.join(siteDir, source), content)
  }
  const allContent = {
    'docusaurus-plugin-content-docs': {
      default: {
        loadedVersions: [{ docs: [{ source: '@site/docs/test.md' }] }],
      },
    },
    'docusaurus-plugin-content-blog': {
      default: { blogPosts: [{ metadata: { source: '@site/blog/test.md' } }] },
    },
    'docusaurus-plugin-content-pages': {
      default: [
        { source: '@site/src/pages/test.mdx' },
        { source: '@site/src/pages/ignored.tsx' },
      ],
    },
  }
  const plugin = githubRepositories({ siteDir })
  async function build() {
    let result
    await plugin.allContentLoaded({
      allContent,
      actions: {
        setGlobalData: data => {
          result = data
        },
      },
    })
    return result.repositories
  }
  return { build, siteDir }
}

test('build snapshots cover docs, blog and pages, deduplicate and refresh each build', async t => {
  const { build, siteDir } = await createPlugin(t)
  const calls = []
  t.mock.method(globalThis, 'fetch', async url => {
    calls.push(url)
    return new Response(
      JSON.stringify({
        name: 'repo',
        description: 'Build snapshot',
        owner: { login: 'owner', avatar_url: 'https://github.com/owner.png' },
        stargazers_count: calls.length,
        forks_count: 0,
      }),
      { status: 200 },
    )
  })
  const first = await build()
  const second = await build()
  assert.deepEqual(Object.keys(first), ['owner/repo', 'other/project'])
  assert.equal(first['owner/repo'].stargazers_count, 1)
  assert.equal(second['owner/repo'].stargazers_count, 3)
  assert.equal(calls.length, 4)
  assert.deepEqual((await readdir(siteDir)).sort(), ['blog', 'docs', 'src'])
})

test('an unavailable repository does not break the build or reuse a previous snapshot', async t => {
  const { build } = await createPlugin(t)
  t.mock.method(console, 'warn', () => {})
  t.mock.method(globalThis, 'fetch', async url => {
    if (url.endsWith('/other/project')) throw new Error('Offline')
    return new Response(
      JSON.stringify({
        name: 'repo',
        description: null,
        owner: { login: 'owner', avatar_url: '' },
        stargazers_count: 1,
        forks_count: 0,
      }),
      { status: 200 },
    )
  })
  assert.deepEqual(Object.keys(await build()), ['owner/repo'])
  t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('Offline')
  })
  assert.deepEqual(await build(), {})
})
