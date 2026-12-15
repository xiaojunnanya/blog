import React, { useEffect, useRef, useState, type MouseEvent } from 'react'
import Translate from '@docusaurus/Translate'
import styles from './styles.module.css'

export default function ArticleSummary({ summary }: { summary: unknown }) {
  const text = typeof summary === 'string' ? summary.trim() : ''
  return text ? <SummaryCard key={text} text={text} /> : null
}

function SummaryCard({ text }: { text: string }) {
  const [partialText, setPartialText] = useState<string | null>(null)
  const frame = useRef(0)

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  function handleClick(event: MouseEvent<HTMLElement>) {
    cancelAnimationFrame(frame.current)

    if (
      event.currentTarget.closest('details')?.open ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setPartialText(null)
      return
    }

    const characters =
      typeof Intl.Segmenter === 'function'
        ? Array.from(
            new Intl.Segmenter().segment(text),
            ({ segment }) => segment,
          )
        : Array.from(text)
    const characterDelay = Math.min(20, 2000 / characters.length)
    let start: number | undefined

    function reveal(now: number) {
      start ??= now
      const visibleCount = 1 + Math.floor((now - start) / characterDelay)
      if (visibleCount >= characters.length) {
        setPartialText(null)
        return
      }

      setPartialText(characters.slice(0, visibleCount).join(''))
      frame.current = requestAnimationFrame(reveal)
    }

    setPartialText(characters[0] ?? '')
    frame.current = requestAnimationFrame(reveal)
  }

  return (
    <details className={styles.summary}>
      <summary className={styles.trigger} onClick={handleClick}>
        <span className={styles.icon} aria-hidden="true">
          ✦
        </span>
        <Translate id="theme.article.summary">摘要</Translate>
      </summary>
      <p className={styles.body}>
        <span
          className={partialText === null ? undefined : 'screen-reader-only'}
        >
          {text}
        </span>
        {partialText !== null && <span aria-hidden="true">{partialText}</span>}
      </p>
    </details>
  )
}
