"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const blogPluginExports = require("@docusaurus/plugin-content-blog");
const blogPlugin = blogPluginExports.default;
async function blogPluginEnhanced(context, options) {
    const blogPluginInstance = await blogPlugin(context, options);
    return {
        ...blogPluginInstance,
        async contentLoaded(args) {
            // Create default plugin pages
            await blogPluginInstance.contentLoaded?.(args);
            // Create your additional pages
            const { content, actions } = args;
            const { blogPosts, blogTags } = content;
            const { setGlobalData } = actions;
            setGlobalData({
                blogs: blogPosts,
                tags: blogTags,
            });
        },
    };
}
module.exports = {
    ...blogPluginExports,
    default: blogPluginEnhanced,
};
