import type { LoadContext, Plugin } from '@docusaurus/types'
import * as blogPluginExports from '@docusaurus/plugin-content-blog'
import type { PluginOptions } from '@docusaurus/plugin-content-blog'
import type { BlogContent } from './types'

const blogPlugin = blogPluginExports.default

async function blogPluginEnhanced(
  context: LoadContext,
  options: PluginOptions,
): Promise<Plugin<BlogContent>> {
  const blogPluginInstance = await blogPlugin(context, options)

  return {
    ...blogPluginInstance,
    async contentLoaded(args) {
      // Create default plugin pages
      await blogPluginInstance.contentLoaded?.(args)

      // Create your additional pages
      const { content, actions } = args
      const { blogPosts, blogTags } = content
      const { setGlobalData } = actions

      setGlobalData({
        blogs: blogPosts,
        tags: blogTags,
      })
    },
  }
}

module.exports = {
  ...blogPluginExports,
  default: blogPluginEnhanced,
}
