import React from 'react'
import ArticleImageExport from '@site/src/components/ArticleImageExport'
import ArticleEditLink from '@site/src/components/ArticleEditLink'
import styles from './styles.module.css'

type Props = {
  title: string
  editUrl?: string | null
}

export default function ArticleActions({ title, editUrl }: Props): JSX.Element {
  return (
    <div className={styles.actions} aria-label="文章操作">
      <ArticleImageExport title={title} />
      <ArticleEditLink editUrl={editUrl} />
    </div>
  )
}
