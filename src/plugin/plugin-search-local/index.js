const searchLocal = require('@easyops-cn/docusaurus-search-local')

// The upstream plugin matches blog routes before docs and standalone pages.
// A blog mounted at "/" would therefore classify every page as a blog post.
function searchLocalWithRootBlog(context, options) {
  const plugin = searchLocal.default(context, options)

  return {
    ...plugin,
    async postBuild(buildData) {
      const blogPosts = buildData.plugins
        .filter(({ name }) => name === 'docusaurus-plugin-content-blog')
        .flatMap(({ content }) =>
          content.blogPosts.map(({ metadata }) => metadata),
        )

      // Docs and blogs use the same article parser. Include the actual blog
      // permalinks in docs routing, whose allowlist keeps standalone pages out.
      // Unlike blog routing, docs routing also accepts the base path itself.
      const indexer = searchLocal.default(context, {
        ...options,
        blogRouteBasePath: [],
        docsRouteBasePath: [
          ...[].concat(options.docsRouteBasePath),
          ...blogPosts.map(({ permalink }) =>
            permalink.slice(buildData.baseUrl.length),
          ),
        ],
      })
      await indexer.postBuild({
        ...buildData,
        plugins: [
          ...buildData.plugins,
          {
            name: 'docusaurus-plugin-content-docs',
            content: {
              loadedVersions: [
                { path: buildData.baseUrl, isLast: true, docs: blogPosts },
              ],
            },
          },
        ],
      })
    },
  }
}

module.exports = {
  ...searchLocal,
  default: searchLocalWithRootBlog,
}
