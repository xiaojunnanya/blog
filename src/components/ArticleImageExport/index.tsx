import React, { useState } from 'react'
import { Icon } from '@iconify/react'
import { toPng } from 'html-to-image'
import styles from './styles.module.css'

type Props = {
  title: string
  targetSelector?: string
}

function waitForImages(element: HTMLElement) {
  const images = Array.from(element.querySelectorAll('img'))

  return Promise.all(
    images.map(
      image =>
        new Promise<void>(resolve => {
          if (image.complete) {
            resolve()
            return
          }

          image.addEventListener('load', () => resolve(), { once: true })
          image.addEventListener('error', () => resolve(), { once: true })
        }),
    ),
  )
}

function getSafeFilename(title: string) {
  const safeTitle = title
    .replace(/[\\/:*?\"<>|]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()

  return `${safeTitle || 'article'}.png`
}

export default function ArticleImageExport({
  title,
  targetSelector = '[data-article-export]',
}: Props): JSX.Element {
  const [isExporting, setIsExporting] = useState(false)

  const exportArticle = async () => {
    if (isExporting) return

    const article = document.querySelector<HTMLElement>(targetSelector)
    if (!article) return

    setIsExporting(true)

    try {
      await waitForImages(article)
      await document.fonts?.ready

      const articleStyle = window.getComputedStyle(article)
      const bodyBackground = window.getComputedStyle(document.body).backgroundColor
      const backgroundColor =
        articleStyle.backgroundColor === 'rgba(0, 0, 0, 0)'
          ? bodyBackground
          : articleStyle.backgroundColor

      const dataUrl = await toPng(article, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor,
      })

      const link = document.createElement('a')
      link.download = getSafeFilename(title)
      link.href = dataUrl
      link.click()
    } catch (error) {
      console.error('Failed to export article as image:', error)
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <button
      type="button"
      className={styles.exportButton}
      onClick={exportArticle}
      disabled={isExporting}
      aria-label={isExporting ? '正在生成文章图片' : '生成文章图片'}
      data-tooltip={isExporting ? '正在生成图片…' : '生成文章图片'}
    >
      <Icon
        icon={isExporting ? 'ri:loader-4-line' : 'ri:image-line'}
        width="20"
        height="20"
        className={isExporting ? styles.loadingIcon : undefined}
      />
    </button>
  )
}
