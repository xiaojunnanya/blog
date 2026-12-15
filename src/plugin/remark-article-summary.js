module.exports = function remarkArticleSummary() {
  return (tree, file) => {
    const summary = file.data.frontMatter?.summary
    if (typeof summary !== 'string' || !summary.trim()) {
      return
    }

    // Docusaurus wraps the Markdown title in a header before this plugin runs.
    const titleIndex = tree.children.findIndex(
      node =>
        node.type === 'mdxJsxFlowElement' &&
        node.name === 'header' &&
        node.children.some(
          child => child.type === 'heading' && child.depth === 1,
        ),
    )

    tree.children.splice(titleIndex + 1, 0, {
      type: 'mdxJsxFlowElement',
      name: 'ArticleSummary',
      attributes: [
        { type: 'mdxJsxAttribute', name: 'summary', value: summary },
      ],
      children: [],
    })
  }
}
