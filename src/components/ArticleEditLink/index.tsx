import React from 'react'
import { Icon } from '@iconify/react'
import styles from './styles.module.css'

type Props = {
  editUrl?: string | null
}

export default function ArticleEditLink({ editUrl }: Props): JSX.Element | null {
  if (!editUrl) return null

  return (
    <a
      href={editUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={styles.editButton}
      aria-label="在 GitHub 查看本文"
      data-tooltip="在 GitHub 查看本文"
    >
      <Icon icon="ri:edit-line" width="16" height="16" />
    </a>
  )
}
