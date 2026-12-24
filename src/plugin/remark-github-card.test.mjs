import assert from 'node:assert/strict'
import test from 'node:test'
import { evaluate } from '@mdx-js/mdx'
import React from 'react'
import * as runtime from 'react/jsx-runtime'
import { renderToStaticMarkup } from 'react-dom/server'
import rehypeRaw from 'rehype-raw'
import remarkGitHubCard from './remark-github-card.js'

async function render(content, format = 'md') {
  const { default: Content } = await evaluate(content, {
    ...runtime,
    format,
    remarkPlugins: [remarkGitHubCard],
    rehypePlugins:
      format === 'md'
        ? [[rehypeRaw, { passThrough: ['mdxJsxFlowElement'] }]]
        : [],
  })
  return renderToStaticMarkup(
    React.createElement(Content, {
      components: {
        GitHub: ({ repo }) =>
          React.createElement('aside', { 'data-repo': repo }),
      },
    }),
  )
}

test('renders the requested syntax in both Markdown and MDX', async () => {
  for (const format of ['md', 'mdx']) {
    assert.equal(
      await render('<GitHub repo="TapXWorld/ChinaTextbook" />', format),
      '<aside data-repo="TapXWorld/ChinaTextbook"></aside>',
    )
  }
})

test('supports adjacent cards, single quotes and multiline attributes', async () => {
  const html = await render(
    '<GitHub repo="one/repo" />\n<GitHub\n repo=\'two/repo\'\n/>',
  )
  assert.equal((html.match(/<aside /g) ?? []).length, 2)
  assert.match(html, /data-repo="one\/repo"/)
  assert.match(html, /data-repo="two\/repo"/)
})

test('renders cards inside blockquotes without changing surrounding Markdown', async () => {
  const html = await render(
    '# Title\n\n> <GitHub repo="one/repo" />\n\n[after](https://example.com)',
  )
  assert.match(html, /<h1>Title<\/h1>/)
  assert.match(
    html,
    /<blockquote>\s*<aside data-repo="one\/repo"><\/aside>\s*<\/blockquote>/,
  )
  assert.match(html, /<a href="https:\/\/example.com">after<\/a>/)
})

test('keeps fenced and inline examples as code', async () => {
  const html = await render(
    '```mdx\n<GitHub repo="one/repo" />\n```\n\n`<GitHub repo="two/repo" />`',
  )
  assert.doesNotMatch(html, /<aside/)
  assert.match(html, /<pre><code/)
  assert.match(html, /&lt;GitHub repo=/)
})

test('preserves HTML blocks and ordinary CommonMark angle brackets', async () => {
  const html = await render(
    '<div class="sample">HTML content</div>\n\n1 < 2 and {literal braces}',
  )
  assert.match(html, /<div class="sample">HTML content<\/div>/)
  assert.match(html, /1 &lt; 2 and \{literal braces\}/)
})
