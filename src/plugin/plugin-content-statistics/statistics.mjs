import path from 'node:path'
import { readFile } from 'node:fs/promises'
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import remarkMdx from 'remark-mdx'
import remarkDirective from 'remark-directive'
import { parseFragment } from 'parse5'
import {
  DEFAULT_PARSE_FRONT_MATTER,
  admonitionTitleToDirectiveLabel,
  parseMarkdownFile,
} from '@docusaurus/utils'

const categories = {
  notes: '笔记',
  explore: '探究',
  use: '使用',
  series: '系列',
  summarize: '总结',
}

const languageAliases = {
  js: 'JavaScript',
  javascript: 'JavaScript',
  ts: 'TypeScript',
  typescript: 'TypeScript',
  jsx: 'JSX',
  tsx: 'TSX',
  html: 'HTML',
  css: 'CSS',
  scss: 'SCSS',
  json: 'JSON',
  yml: 'YAML',
  yaml: 'YAML',
  sh: 'Shell',
  shell: 'Shell',
  bash: 'Shell',
  py: 'Python',
  python: 'Python',
  cs: 'C#',
  csharp: 'C#',
  'c#': 'C#',
  txt: '纯文本',
  text: '纯文本',
  plaintext: '纯文本',
}

const markdownParser = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkDirective)
const mdxParser = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkDirective)
  .use(remarkMdx)

function walk(node, visit) {
  if (visit(node) === false) return
  for (const child of node.children ?? []) walk(child, visit)
}

function sourcePath(source, siteDir) {
  return source.startsWith('@site/')
    ? path.resolve(siteDir, source.slice(6))
    : path.resolve(siteDir, source)
}

export function collectArticles(allContent, siteDir) {
  const articles = new Map()
  function add(metadata, type, contentRoot) {
    if (
      metadata.draft ||
      metadata.unlisted ||
      metadata.frontMatter?.draft ||
      metadata.frontMatter?.unlisted ||
      !metadata.source ||
      !metadata.permalink
    ) {
      return
    }
    const filePath = sourcePath(metadata.source, siteDir)
    if (!/\.mdx?$/i.test(filePath)) return
    const section = path.relative(contentRoot, filePath).split(path.sep)[0]
    articles.set(metadata.permalink, {
      filePath,
      title: metadata.title,
      permalink: metadata.permalink,
      type,
      category: type === 'blog' ? '博客' : categories[section] ?? '其他',
    })
  }

  for (const content of Object.values(
    allContent['docusaurus-plugin-content-blog'] ?? {},
  )) {
    for (const post of content.blogPosts ?? []) {
      add(post.metadata, 'blog', siteDir)
    }
  }
  for (const content of Object.values(
    allContent['docusaurus-plugin-content-docs'] ?? {},
  )) {
    const version = content.loadedVersions?.find(
      item => item.versionName === 'current',
    )
    if (!version) continue
    for (const doc of version.docs) {
      add(doc, 'docs', version.contentPath ?? path.join(siteDir, 'docs'))
    }
  }
  return [...articles.values()].sort((a, b) =>
    a.permalink < b.permalink ? -1 : a.permalink > b.permalink ? 1 : 0,
  )
}

export function countWords(text) {
  // Count Han characters individually, and other words/identifiers as tokens.
  const hanCount = text.match(/\p{Script=Han}/gu)?.length ?? 0
  const otherCount =
    text.replace(/\p{Script=Han}/gu, ' ').match(/[\p{L}\p{N}_]+/gu)?.length ?? 0
  return hanCount + otherCount
}

function normalizeLanguage(language) {
  const name = language?.trim().toLowerCase()
  return name ? languageAliases[name] ?? name : '未标注'
}

export function normalizeImage(address, filePath, siteDir) {
  if (
    typeof address !== 'string' ||
    !address.trim() ||
    /\$\{|[{}]/.test(address) ||
    address === '...'
  ) {
    return null
  }
  const value = address.trim()
  if (/^(https?:)?\/\//i.test(value)) {
    try {
      const url = new URL(value.startsWith('//') ? `https:${value}` : value)
      url.hash = ''
      return url.href
    } catch {
      return null
    }
  }
  if (/^[\w+.-]+:/.test(value) || value.startsWith('#')) return null
  let localPath
  try {
    localPath = decodeURIComponent(value.split(/[?#]/)[0])
  } catch {
    localPath = value.split(/[?#]/)[0]
  }
  if (localPath.startsWith('@site/')) {
    return path.resolve(siteDir, localPath.slice(6))
  }
  return localPath.startsWith('/')
    ? path.resolve(siteDir, 'static', localPath.slice(1))
    : path.resolve(path.dirname(filePath), localPath)
}

function staticExpression(expression, imports) {
  if (expression?.type === 'Literal' && typeof expression.value === 'string') {
    return expression.value
  }
  if (expression?.type === 'Identifier') return imports.get(expression.name)
  if (
    expression?.type === 'CallExpression' &&
    expression.callee.type === 'Identifier' &&
    expression.callee.name === 'require' &&
    expression.arguments.length === 1
  ) {
    return staticExpression(expression.arguments[0], imports)
  }
  return undefined
}

export async function analyzeArticle(
  article,
  { siteDir, parseFrontMatter = DEFAULT_PARSE_FRONT_MATTER },
) {
  const fileContent = await readFile(article.filePath, 'utf8')
  const { content } = await parseMarkdownFile({
    filePath: article.filePath,
    fileContent,
    parseFrontMatter,
    removeContentTitle: false,
  })
  const parser = article.filePath.endsWith('.mdx') ? mdxParser : markdownParser
  const tree = parser.parse(
    admonitionTitleToDirectiveLabel(content, [
      'note',
      'tip',
      'info',
      'warning',
      'danger',
      'caution',
      'important',
      'secondary',
      'success',
    ]),
  )
  const definitions = new Map()
  const imports = new Map()
  const imageComponents = new Set(['img', 'Image', 'IdealImage'])
  walk(tree, node => {
    if (node.type === 'definition') {
      definitions.set(node.identifier.toLowerCase(), node.url)
    }
    if (node.type === 'mdxjsEsm') {
      for (const statement of node.data?.estree?.body ?? []) {
        if (statement.type !== 'ImportDeclaration') continue
        for (const specifier of statement.specifiers) {
          imports.set(specifier.local.name, statement.source.value)
          if (statement.source.value.includes('IdealImage')) {
            imageComponents.add(specifier.local.name)
          }
        }
      }
    }
  })

  const words = []
  const images = new Set()
  const languages = new Map()
  function addImage(address) {
    const image = normalizeImage(address, article.filePath, siteDir)
    if (image) images.add(image)
  }
  function visitHtml(node) {
    if (['script', 'style', 'template'].includes(node.tagName)) return
    if (node.nodeName === '#text') words.push(node.value)
    if (node.tagName === 'img') {
      addImage(node.attrs.find(attr => attr.name === 'src')?.value)
    }
    for (const child of node.childNodes ?? []) visitHtml(child)
  }
  walk(tree, node => {
    if (node.type === 'mdxjsEsm' || node.type.endsWith('Expression')) {
      return false
    }
    if (
      node.type === 'link' &&
      node.children?.length === 1 &&
      node.children[0].type === 'text' &&
      [node.url, node.url.replace(/^mailto:/, '')].includes(
        node.children[0].value,
      )
    ) {
      return false
    }
    if (node.type === 'code') {
      const language = normalizeLanguage(node.lang)
      languages.set(language, (languages.get(language) ?? 0) + 1)
      words.push(node.value)
      return false
    }
    if (node.type === 'html') {
      visitHtml(parseFragment(node.value))
      return false
    }
    if (node.type === 'text' || node.type === 'inlineCode') {
      words.push(node.value)
    }
    if (node.type === 'image') addImage(node.url)
    if (node.type === 'imageReference') {
      addImage(definitions.get(node.identifier.toLowerCase()))
    }
    if (node.type.startsWith('mdxJsx') && imageComponents.has(node.name)) {
      const attribute = node.attributes.find(
        attr =>
          attr.type === 'mdxJsxAttribute' && ['src', 'img'].includes(attr.name),
      )
      addImage(
        typeof attribute?.value === 'string'
          ? attribute.value
          : staticExpression(
              attribute?.value?.data?.estree?.body?.[0]?.expression,
              imports,
            ),
      )
    }
    return undefined
  })
  return { wordCount: countWords(words.join(' ')), images, languages }
}

function distribution(counts) {
  return [...counts].map(([label, count]) => ({ label, count }))
}

/** @returns {Promise<import('../../types/statistics').ContentStatistics>} */
export async function aggregateStatistics(articles, options) {
  const contentCounts = new Map([
    ['博客文章', 0],
    ['知识文档', 0],
  ])
  const categoryCounts = new Map(
    ['博客', ...Object.values(categories)].map(label => [label, 0]),
  )
  const languageCounts = new Map()
  const images = new Set()
  let wordCount = 0
  let longestArticle = null
  // Read sequentially to keep memory bounded even for very large documents.
  for (const article of articles) {
    let result
    try {
      result = await analyzeArticle(article, options)
    } catch (error) {
      throw new Error(`无法统计文章 ${article.filePath}`, { cause: error })
    }
    const contentType = article.type === 'blog' ? '博客文章' : '知识文档'
    contentCounts.set(contentType, contentCounts.get(contentType) + 1)
    categoryCounts.set(
      article.category,
      (categoryCounts.get(article.category) ?? 0) + 1,
    )
    wordCount += result.wordCount
    for (const image of result.images) images.add(image)
    for (const [language, count] of result.languages) {
      languageCounts.set(language, (languageCounts.get(language) ?? 0) + count)
    }
    if (
      !longestArticle ||
      result.wordCount > longestArticle.wordCount ||
      (result.wordCount === longestArticle.wordCount &&
        article.permalink < longestArticle.permalink)
    ) {
      longestArticle = {
        title: article.title,
        permalink: article.permalink,
        category: article.category,
        wordCount: result.wordCount,
      }
    }
  }
  return {
    articleCount: articles.length,
    wordCount,
    codeBlockCount: [...languageCounts.values()].reduce((sum, n) => sum + n, 0),
    imageCount: images.size,
    contentDistribution: distribution(contentCounts),
    categoryDistribution: distribution(categoryCounts),
    languageDistribution: distribution(languageCounts).sort(
      (a, b) => b.count - a.count || a.label.localeCompare(b.label, 'zh-CN'),
    ),
    longestArticle,
  }
}
