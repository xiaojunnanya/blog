"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const blogPluginExports = require("@docusaurus/plugin-content-blog");
const utils_1 = require("@docusaurus/utils");
const blogPlugin = blogPluginExports.default;
function createListPreview(content) {
    const text = content
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/^\s*(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\s*\1\s*$/gm, '')
        .split(/\r?\n/)
        .filter(line => !/^\s*[-=|: ]+\s*$/.test(line))
        .map(line => (0, utils_1.createExcerpt)(line.replace(/^\s*(?:[-+*]|\d+[.)])\s+/, '')))
        .filter(Boolean)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
    // Supply enough text for wide cards; CSS controls the visible single line.
    return text.length > 300 ? `${text.slice(0, 300)}…` : text;
}
async function blogPluginEnhanced(context, options) {
    const blogPluginInstance = await blogPlugin(context, options);
    return {
        ...blogPluginInstance,
        async loadContent() {
            const content = await blogPluginInstance.loadContent();
            // Keep article front matter intact while disabling blog tag pages and links.
            return {
                ...content,
                blogTags: {},
                blogPosts: content.blogPosts.map(post => ({
                    ...post,
                    metadata: { ...post.metadata, tags: [] },
                })),
            };
        },
        async contentLoaded(args) {
            // Create default plugin pages
            await blogPluginInstance.contentLoaded?.(args);
            // Create your additional pages
            const { content, actions } = args;
            const { blogPosts } = content;
            const { setGlobalData } = actions;
            setGlobalData({
                blogs: blogPosts,
                previews: Object.fromEntries(blogPosts.map(post => [
                    post.metadata.permalink,
                    createListPreview(post.content),
                ])),
            });
        },
    };
}
module.exports = {
    ...blogPluginExports,
    default: blogPluginEnhanced,
};
