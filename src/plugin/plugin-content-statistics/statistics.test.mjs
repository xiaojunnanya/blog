import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {
  aggregateStatistics,
  analyzeArticle,
  collectArticles,
  countWords,
  normalizeImage,
} from './statistics.mjs'
import plugin from './index.js'

async function workspace(t) {
  const siteDir = await mkdtemp(path.join(os.tmpdir(), 'blog-statistics-'))
  t.after(() => rm(siteDir, { recursive: true, force: true }))
  return {
    siteDir,
    async article(source, content, overrides = {}) {
      const filePath = path.join(siteDir, source)
      await mkdir(path.dirname(filePath), { recursive: true })
      await writeFile(filePath, content)
      return {
        filePath,
        title: '测试文章',
        permalink: `/${source}`,
        type: 'docs',
        category: '笔记',
        ...overrides,
      }
    },
  }
}

test('counts Han characters, foreign words, numbers and identifiers', () => {
  assert.equal(countWords('中文 hello world 2026 user_id React组件'), 9)
  assert.equal(countWords('  \n ,。<>+=! '), 0)
  assert.equal(countWords(''), 0)
})

test('extracts Markdown words including code, without metadata or markup', async t => {
  const work = await workspace(t)
  const article = await work.article(
    'docs/notes/test.md',
    [
      '---',
      'title: hidden metadata',
      '---',
      '# 中文 Hello 2026',
      '',
      '[链接](https://excluded.invalid)',
      '',
      '`user_id`',
      '',
      '```js title="example.js"',
      'const answer = 42',
      '```',
      '',
      '| 表头 |',
      '| --- |',
      '| 数据 |',
      '',
      '<!-- hidden comment -->',
      '',
      '<https://excluded.invalid/autolink>',
    ].join('\n'),
  )
  const result = await analyzeArticle(article, work)
  assert.equal(result.wordCount, 14)
  assert.deepEqual([...result.languages], [['JavaScript', 1]])
})

test('counts nested fences only once, normalizes aliases and includes indented code', async t => {
  const work = await workspace(t)
  const article = await work.article(
    'blog/test.md',
    [
      '```JS',
      'first()',
      '```',
      '',
      '~~~javascript',
      'second()',
      '~~~',
      '',
      '```ts',
      'third()',
      '```',
      '',
      '```typescript',
      'fourth()',
      '```',
      '',
      '````markdown',
      '```js',
      'example()',
      '```',
      '````',
      '',
      '    indented()',
      '',
      '```Custom-Lang',
      'custom()',
      '```',
      '',
      '`inline_code`',
    ].join('\n'),
  )
  const { languages } = await analyzeArticle(article, work)
  assert.deepEqual(Object.fromEntries(languages), {
    JavaScript: 2,
    TypeScript: 2,
    markdown: 1,
    未标注: 1,
    'custom-lang': 1,
  })
})

test('counts admonition titles and contents without the directive syntax', async t => {
  const work = await workspace(t)
  const article = await work.article(
    'docs/notes/admonition.md',
    ':::info 自定标题\n\n正文\n\n```js\nconst x = 1\n```\n\n:::',
  )
  const result = await analyzeArticle(article, work)
  assert.equal(result.wordCount, 9)
  assert.deepEqual([...result.languages], [['JavaScript', 1]])
})

test('deduplicates Markdown, reference and HTML images while ignoring examples', async t => {
  const work = await workspace(t)
  const article = await work.article(
    'docs/notes/test.md',
    [
      '![first](./images/pic%20one.png)',
      '',
      '![duplicate][ref]',
      '',
      '[ref]: ./images/pic%20one.png',
      '',
      '<img src="./images/pic one.png">',
      '',
      '![root](/img/global.png)',
      '',
      '![alias](@site/static/img/global.png)',
      '',
      '![remote](https://EXAMPLE.com/a.png#caption)',
      '',
      '<img src="https://example.com/a.png">',
      '',
      '<!-- <img src="hidden.png"> -->',
      '',
      '```html',
      '<img src="code-example.png">',
      '```',
      '',
      '`![inline](inline-example.png)`',
      '',
      '<img src="${item.src}">',
    ].join('\n'),
  )
  const { images } = await analyzeArticle(article, work)
  assert.deepEqual(
    [...images].sort(),
    [
      path.join(work.siteDir, 'docs/notes/images/pic one.png'),
      path.join(work.siteDir, 'static/img/global.png'),
      'https://example.com/a.png',
    ].sort(),
  )
})

test('extracts static MDX images and ignores imports, expressions and JSX comments', async t => {
  const work = await workspace(t)
  const article = await work.article(
    'docs/notes/test.mdx',
    [
      "import picture from './picture.png'",
      "import Ideal from '@theme/IdealImage'",
      '',
      '# 正文',
      '',
      '<img src={picture} />',
      '<Image src={"./picture.png"} />',
      '<Ideal img={require("./other.png")} />',
      '<img src={dynamicPicture} />',
      '{/* invisible comment */}',
      '{someVariable}',
      '',
      '<span>可见文字</span>',
    ].join('\n'),
  )
  const result = await analyzeArticle(article, work)
  assert.equal(result.wordCount, 6)
  assert.equal(result.images.size, 2)
})

test('rejects invalid or dynamic image addresses without fetching them', () => {
  const file = '/site/docs/test.md'
  for (const address of [
    undefined,
    '',
    '#anchor',
    'https://',
    '${src}',
    '{src}',
    '...',
    'data:image/png;base64,AA',
  ]) {
    assert.equal(normalizeImage(address, file, '/site'), null)
  }
})

test('selects current public content, maps columns and deduplicates permalinks', () => {
  const metadata = (source, overrides = {}) => ({
    source: `@site/${source}`,
    title: source,
    permalink: `/${source}`,
    ...overrides,
  })
  const publicPost = metadata('blog/post.md')
  const allContent = {
    'docusaurus-plugin-content-blog': {
      default: {
        blogPosts: [
          { metadata: publicPost },
          { metadata: publicPost },
          {
            metadata: metadata('blog/draft.md', {
              frontMatter: { draft: true },
            }),
          },
          { metadata: metadata('blog/unlisted.md', { unlisted: true }) },
        ],
      },
    },
    'docusaurus-plugin-content-docs': {
      default: {
        loadedVersions: [
          { versionName: '1.0', docs: [metadata('versioned_docs/old.md')] },
          {
            versionName: 'current',
            contentPath: '/site/docs',
            docs: [
              metadata('docs/notes/note.md'),
              metadata('docs/series/series.md'),
              metadata('docs/new-column/test.md'),
              metadata('docs/draft.md', { draft: true }),
              metadata('docs/hidden.md', { unlisted: true }),
              { title: 'Generated category', permalink: '/docs/category/test' },
            ],
          },
        ],
      },
    },
  }
  const articles = collectArticles(allContent, '/site')
  assert.equal(articles.length, 4)
  assert.deepEqual(
    articles.map(item => item.category).sort(),
    ['博客', '系列', '笔记', '其他'].sort(),
  )
})

test('aggregate totals reconcile, ties are stable and edits/deletions recalculate', async t => {
  const work = await workspace(t)
  const first = await work.article(
    'blog/a.md',
    '中文\n\n![image](/img/shared.png)\n\n```js\nconst x = 1\n```',
    {
      type: 'blog',
      category: '博客',
      permalink: '/a',
    },
  )
  const second = await work.article(
    'docs/notes/b.md',
    '中文\n\n![image](@site/static/img/shared.png)\n\n```javascript\nconst y = 2\n```',
    {
      permalink: '/b',
    },
  )
  const result = await aggregateStatistics([second, first], work)
  assert.equal(result.articleCount, 2)
  assert.equal(result.wordCount, 10)
  assert.equal(result.imageCount, 1)
  assert.equal(result.codeBlockCount, 2)
  assert.equal(result.longestArticle.permalink, '/a')
  for (const distribution of [
    result.contentDistribution,
    result.categoryDistribution,
  ]) {
    assert.equal(
      distribution.reduce((sum, item) => sum + item.count, 0),
      result.articleCount,
    )
  }
  assert.equal(
    result.languageDistribution.reduce((sum, item) => sum + item.count, 0),
    result.codeBlockCount,
  )
  assert.ok(!JSON.stringify(result).includes(work.siteDir))
  await writeFile(second.filePath, '更长的中文文章')
  const edited = await aggregateStatistics([first, second], work)
  assert.equal(edited.longestArticle.permalink, '/b')
  const deleted = await aggregateStatistics([first], work)
  assert.equal(deleted.articleCount, 1)
  assert.equal(deleted.wordCount, 5)
})

test('empty content returns zero totals and no longest article', async () => {
  const result = await aggregateStatistics([], { siteDir: '/site' })
  for (const key of [
    'articleCount',
    'wordCount',
    'codeBlockCount',
    'imageCount',
  ]) {
    assert.equal(result[key], 0)
  }
  assert.equal(result.longestArticle, null)
  assert.deepEqual(result.languageDistribution, [])
})

test('plugin publishes compact global data and fails clearly on missing source', async t => {
  const work = await workspace(t)
  const article = await work.article('docs/notes/test.md', '测试正文')
  const instance = plugin({
    siteDir: work.siteDir,
    siteConfig: { markdown: {} },
  })
  let published
  await instance.allContentLoaded({
    allContent: {
      'docusaurus-plugin-content-docs': {
        default: {
          loadedVersions: [
            {
              versionName: 'current',
              contentPath: path.join(work.siteDir, 'docs'),
              docs: [
                {
                  source: '@site/docs/notes/test.md',
                  title: article.title,
                  permalink: '/test',
                },
              ],
            },
          ],
        },
      },
    },
    actions: {
      setGlobalData: data => {
        published = data
      },
    },
  })
  assert.equal(published.articleCount, 1)
  assert.equal(published.wordCount, 4)
  await assert.rejects(
    aggregateStatistics(
      [{ ...article, filePath: path.join(work.siteDir, 'missing.md') }],
      work,
    ),
    /无法统计文章.*missing\.md/,
  )
})
