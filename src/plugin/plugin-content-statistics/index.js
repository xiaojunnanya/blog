module.exports = function contentStatistics(context) {
  return {
    name: 'plugin-content-statistics',
    async allContentLoaded({ allContent, actions }) {
      const { collectArticles, aggregateStatistics } = await import(
        './statistics.mjs'
      )
      const articles = collectArticles(allContent, context.siteDir)
      actions.setGlobalData(
        await aggregateStatistics(articles, {
          siteDir: context.siteDir,
          parseFrontMatter: context.siteConfig.markdown.parseFrontMatter,
        }),
      )
    },
  }
}
