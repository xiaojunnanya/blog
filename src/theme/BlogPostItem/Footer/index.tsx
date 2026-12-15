import React from 'react'
import clsx from 'clsx'
import { useBlogPost } from '@docusaurus/plugin-content-blog/client'
import EditThisPage from '@theme/EditThisPage'
import { Icon } from '@iconify/react'
import { BlogPostDate, ReadingTime } from '../Header/Info/index'

import styles from './styles.module.css'

export default function BlogPostItemFooter(): JSX.Element | null {
  const { metadata, isBlogPostPage } = useBlogPost()
  const { editUrl, date, readingTime, authors } = metadata
  const authorsExists = authors.length > 0

  if (!isBlogPostPage) {
    return (
      <>
        <hr className={styles.divider} />
        <div className={styles.blogPostInfo}>
          {authorsExists && (
            <>
              <Icon icon="ri:user-fill" color="#c4d3e0" />
              {authors.map(a => (
                <span key={a.url} className="blog__author">
                  <a href={a.url} className={styles.blogPostAuthor}>
                    {a.name}
                  </a>
                </span>
              ))}
            </>
          )}
          {date && (
            <>
              <Icon icon="ri:calendar-fill" color="#c4d3e0" />
              <BlogPostDate
                date={date}
                className={styles.blogPostDate}
              />
            </>
          )}
          {readingTime && (
            <>
              <Icon icon="ri:time-fill" color="#c4d3e0" />
              <span
                className={clsx(styles.blogPostReadTime, 'blog__readingTime')}
              >
                <ReadingTime readingTime={readingTime} />
              </span>
            </>
          )}
        </div>
      </>
    )
  }

  if (!editUrl) {
    return null
  }

  return (
    <footer
      className={clsx(
        'row docusaurus-mt-lg',
        styles.blogPostFooterDetailsFull,
      )}
    >
      <div className="col margin-top--sm">
        <EditThisPage editUrl={editUrl} />
      </div>
    </footer>
  )
}
