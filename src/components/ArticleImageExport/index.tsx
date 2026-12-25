import React, { useState } from 'react'
import { Icon } from '@iconify/react'
import { toCanvas } from 'html-to-image'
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

      const pixelRatio = 2
      const padding = 32 * pixelRatio
      const articleCanvas = await toCanvas(article, {
        cacheBust: true,
        pixelRatio,
        backgroundColor,
      })
      const canvas = document.createElement('canvas')
      canvas.width = articleCanvas.width + padding * 2
      canvas.height = articleCanvas.height + padding * 2

      const context = canvas.getContext('2d')
      if (!context) throw new Error('Unable to create image canvas')

      context.fillStyle = backgroundColor
      context.fillRect(0, 0, canvas.width, canvas.height)
      context.drawImage(articleCanvas, padding, padding)

      const link = document.createElement('a')
      link.download = getSafeFilename(title)
      link.href = canvas.toDataURL('image/png')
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
        width="16"
        height="16"
        className={isExporting ? styles.loadingIcon : undefined}
      />
    </button>
  )
}
