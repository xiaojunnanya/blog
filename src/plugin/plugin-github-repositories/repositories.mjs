import path from 'node:path'
import { readFile } from 'node:fs/promises'
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkMdx from 'remark-mdx'
import remarkGitHubCard from '../remark-github-card.js'
import {
  DEFAULT_PARSE_FRONT_MATTER,
  parseMarkdownFile,
} from '@docusaurus/utils'

const markdownParser = unified().use(remarkParse).use(remarkGitHubCard)
const mdxParser = unified().use(remarkParse).use(remarkMdx)

export function collectRepositoryNames(content, isMdx, resolveRepositoryName) {
  const parser = isMdx ? mdxParser : markdownParser
  const tree = parser.runSync(parser.parse(content))
  const repositories = new Set()
  function visit(node) {
    if (node.name === 'GitHub' && node.type.startsWith('mdxJsx')) {
      const props = {}
      for (const attribute of node.attributes) {
        if (attribute.type !== 'mdxJsxAttribute') continue
        const literal = attribute.value?.data?.estree?.body?.[0]?.expression
        const value =
          typeof attribute.value === 'string'
            ? attribute.value
            : literal?.type === 'Literal'
            ? literal.value
            : undefined
        if (typeof value === 'string') props[attribute.name] = value
      }
      const repo = resolveRepositoryName(props.repo, props.href)
      if (repo) repositories.add(repo.toLowerCase())
    }
    for (const child of node.children ?? []) visit(child)
  }
  visit(tree)
  return [...repositories]
}

export async function collectRepositories(allContent, context, helpers) {
  const sources = new Set()
  const add = metadata => {
    if (/\.mdx?$/i.test(metadata?.source ?? '')) sources.add(metadata.source)
  }
  for (const content of Object.values(
    allContent['docusaurus-plugin-content-blog'] ?? {},
  )) {
    for (const post of content.blogPosts ?? []) add(post.metadata)
  }
  for (const content of Object.values(
    allContent['docusaurus-plugin-content-docs'] ?? {},
  )) {
    for (const version of content.loadedVersions ?? []) {
      for (const doc of version.docs ?? []) add(doc)
    }
  }
  for (const content of Object.values(
    allContent['docusaurus-plugin-content-pages'] ?? {},
  )) {
    for (const page of content ?? []) add(page)
  }
  const repositories = new Set()
  for (const source of sources) {
    const filePath = path.resolve(
      context.siteDir,
      source.startsWith('@site/') ? source.slice(6) : source,
    )
    const fileContent = await readFile(filePath, 'utf8')
    if (!fileContent.includes('<GitHub')) continue
    const { content } = await parseMarkdownFile({
      filePath,
      fileContent,
      parseFrontMatter:
        context.siteConfig?.markdown?.parseFrontMatter ??
        DEFAULT_PARSE_FRONT_MATTER,
      removeContentTitle: false,
    })
    for (const repo of collectRepositoryNames(
      content,
      /\.mdx$/i.test(filePath),
      helpers.resolveRepositoryName,
    )) {
      repositories.add(repo)
    }
  }
  return [...repositories]
}
