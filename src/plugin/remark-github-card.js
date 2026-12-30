// Preserve CommonMark parsing while allowing standalone GitHub cards in .md files.
// .mdx files already parse these tags as JSX and need no transformation.
module.exports = function remarkGitHubCard() {
  const parseMarkdown = value => this.parse(value)
  return tree => {
    const cardTag =
      /<GitHub((?:\s+(?:repo|href|personalDescription)\s*=\s*(?:"[^"]*"|'[^']*'))+)\s*\/>/g
    const leadingCard = new RegExp(
      `^[\\t ]*(${cardTag.source})[\\t ]*(?:\\r?\\n|$)`,
    )

    function parseCards(value) {
      const matches = [...value.matchAll(cardTag)]
      if (!matches.length || value.replace(cardTag, '').trim()) return null
      const cards = matches.map(match => ({
        type: 'mdxJsxFlowElement',
        name: 'GitHub',
        attributes: [
          ...match[1].matchAll(
            /(repo|href|personalDescription)\s*=\s*(["'])(.*?)\2/gs,
          ),
        ].map(attribute => ({
          type: 'mdxJsxAttribute',
          name: attribute[1],
          value: attribute[3],
        })),
        children: [],
      }))
      return cards.every(
        card =>
          new Set(card.attributes.map(attribute => attribute.name)).size ===
          card.attributes.length,
      )
        ? cards
        : null
    }

    function isLineBoundary(siblings, before) {
      for (const sibling of before ? siblings.slice().reverse() : siblings) {
        if (sibling.type === 'break') return true
        if (sibling.type !== 'text') return false
        const lines = sibling.value.split('\n')
        if ((before ? lines[lines.length - 1] : lines[0]).trim()) return false
        if (lines.length > 1) return true
      }
      return true
    }

    function splitParagraph(node) {
      const result = []
      let pending = []
      function flush() {
        // Remove only the paragraph edges introduced by moving a card out.
        for (const before of [true, false]) {
          while (pending.length) {
            const index = before ? 0 : pending.length - 1
            const child = pending[index]
            if (child.type === 'text') {
              const value = before
                ? child.value.trimStart()
                : child.value.trimEnd()
              pending[index] = { ...child, value }
              if (value) break
            } else if (child.type !== 'break') {
              break
            }
            pending.splice(index, 1)
          }
        }
        if (pending.length) {
          result.push({ ...node, children: pending, position: undefined })
        }
        pending = []
      }
      node.children.forEach((child, index) => {
        const cards = child.type === 'html' ? parseCards(child.value) : null
        if (
          cards &&
          isLineBoundary(node.children.slice(0, index), true) &&
          isLineBoundary(node.children.slice(index + 1), false)
        ) {
          flush()
          result.push(...cards)
        } else {
          pending.push(child)
        }
      })
      if (!result.length) return [node]
      flush()
      return result
    }

    function visit(parent) {
      if (!parent.children) return
      parent.children = parent.children.flatMap(node => {
        if (node.type === 'paragraph') return splitParagraph(node)
        if (node.type === 'html' && parent.type !== 'paragraph') {
          const cards = parseCards(node.value)
          if (cards) return cards

          // HTML blocks can absorb Markdown immediately following a card.
          const match = node.value.match(leadingCard)
          const firstCard = match && parseCards(match[1])
          if (firstCard) {
            const rest = parseMarkdown(node.value.slice(match[0].length))
            visit(rest)
            return [...firstCard, ...rest.children]
          }
        }
        visit(node)
        return [node]
      })
    }
    visit(tree)
  }
}
