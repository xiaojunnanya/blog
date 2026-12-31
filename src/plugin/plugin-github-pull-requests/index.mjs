import path from 'node:path'
import { loadFreshModule } from '@docusaurus/utils'
import { readPullRequestPage } from './github.js'

export default function githubPullRequests(context) {
  const configPath = path.join(context.siteDir, 'data/pullRequests.ts')
  const helpersPath = path.join(
    context.siteDir,
    'src/components/GitHubPullRequests/pullRequest.ts',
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
      const { groups, invalidUrls } = helpers.resolvePullRequestProjects(
        openSourcePullRequests,
      )
      for (const url of invalidUrls) {
        console.warn(
          `[github-pull-requests] Invalid or mismatched PR URL: ${url}`,
        )
      }
      const data = await Promise.all(
        groups
          .flatMap(group => group.pullRequests)
          .map(async reference => {
            try {
              try {
                return await helpers.fetchPullRequest(
                  reference,
                  process.env.GITHUB_TOKEN,
                )
              } catch {
                return await readPullRequestPage(reference, helpers)
              }
            } catch {
              console.warn(
                `[github-pull-requests] Details unavailable for ${reference.url}; keeping its link.`,
              )
              return null
            }
          }),
      )
      return { pullRequests: data.filter(Boolean) }
    },
    contentLoaded({ content, actions }) {
      actions.setGlobalData(content)
    },
  }
}
