// Preserve CommonMark parsing while allowing standalone GitHub cards in .md files.
// .mdx files already parse these tags as JSX and need no transformation.
module.exports = function remarkGitHubCard() {
  return tree => {
    const cardTag = /<GitHub\s+repo\s*=\s*(["'])([^"'<>]+)\1\s*\/>/g
    function visit(parent) {
      if (!parent.children) return
      parent.children = parent.children.flatMap(node => {
        if (node.type === 'html' && parent.type !== 'paragraph') {
          const matches = [...node.value.matchAll(cardTag)]
          // Convert only complete card blocks, leaving other HTML untouched.
          if (matches.length && !node.value.replace(cardTag, '').trim()) {
            return matches.map(match => ({
              type: 'mdxJsxFlowElement',
              name: 'GitHub',
              attributes: [
                { type: 'mdxJsxAttribute', name: 'repo', value: match[2] },
              ],
              children: [],
            }))
          }
        }
        visit(node)
        return [node]
      })
    }
    visit(tree)
  }
}
