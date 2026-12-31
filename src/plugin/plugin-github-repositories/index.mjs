import path from 'node:path'
import { loadFreshModule } from '@docusaurus/utils'
import { collectRepositories } from './repositories.mjs'

export default function githubRepositories(context) {
  const helpersPath = path.join(
    context.siteDir,
    'src/components/GitHub/repository.ts',
  )
  return {
    name: 'github-repositories',
    getPathsToWatch() {
      return [helpersPath]
    },
    async allContentLoaded({ allContent, actions }) {
      const helpers = await loadFreshModule(helpersPath)
      const repositories = await collectRepositories(
        allContent,
        context,
        helpers,
      )
      const entries = await Promise.all(
        repositories.map(async repo => {
          try {
            return [
              repo,
              await helpers.loadRepository(repo, process.env.GITHUB_TOKEN),
            ]
          } catch {
            console.warn(
              `[github-repositories] Details unavailable for ${repo}; keeping its link.`,
            )
            return null
          }
        }),
      )
      actions.setGlobalData({
        repositories: Object.fromEntries(entries.filter(Boolean)),
      })
    },
  }
}
