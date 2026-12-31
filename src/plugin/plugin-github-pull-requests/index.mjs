import fs from 'node:fs/promises'
import path from 'node:path'
import { loadFreshModule } from '@docusaurus/utils'
import { readPullRequestPage } from './github.js'

export default function githubPullRequests(context) {
  const configPath = path.join(context.siteDir, 'data/pullRequests.ts')
  const helpersPath = path.join(
    context.siteDir,
    'src/components/GitHubPullRequests/pullRequest.ts',
  )
  const cachePath = path.join(
    context.siteDir,
    '.cache/github-pull-requests.json',
  )

  return {
    name: 'github-pull-requests',
    getPathsToWatch() {
      return [configPath, helpersPath]
    },
    async loadContent() {
      const [{ openSourcePullRequests }, helpers] = await Promise.all([
        loadFreshModule(configPath),
        loadFreshModule(helpersPath),
      ])
      let cache = {}
      try {
        cache = JSON.parse(await fs.readFile(cachePath, 'utf8'))
      } catch {
        // A clean checkout has no generated cache yet.
      }
      const { groups, invalidUrls } = helpers.resolvePullRequestProjects(
        openSourcePullRequests,
      )
      const references = groups.flatMap(group => group.pullRequests)
      for (const url of invalidUrls) {
        console.warn(
          `[github-pull-requests] Invalid or mismatched PR URL: ${url}`,
        )
      }
      const nextCache = {}
      const data = await Promise.all(
        references.map(async reference => {
          const key = reference.url.toLowerCase()
          const cached = cache[key]
          if (cached?.data && cached.expires > Date.now()) {
            nextCache[key] = cached
            return cached.data
          }
          try {
            let data
            try {
              data = await helpers.fetchPullRequest(
                reference,
                process.env.GITHUB_TOKEN,
              )
            } catch {
              data = await readPullRequestPage(reference, helpers)
            }
            nextCache[key] = { data, expires: Date.now() + 5 * 60 * 1000 }
            return data
          } catch {
            if (cached?.data) {
              nextCache[key] = cached
              console.warn(
                `[github-pull-requests] Using cached data for ${reference.url}`,
              )
              return cached.data
            }
            console.warn(
              `[github-pull-requests] Details unavailable for ${reference.url}; keeping its link.`,
            )
            return null
          }
        }),
      )
      await fs.mkdir(path.dirname(cachePath), { recursive: true })
      const temporaryPath = `${cachePath}.${process.pid}.tmp`
      await fs.writeFile(temporaryPath, JSON.stringify(nextCache))
      await fs.rename(temporaryPath, cachePath)
      return { pullRequests: data.filter(Boolean) }
    },
    contentLoaded({ content, actions }) {
      actions.setGlobalData(content)
    },
  }
}
