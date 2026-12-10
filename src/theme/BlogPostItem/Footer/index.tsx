import React from 'react'
import clsx from 'clsx'
import { useBlogPost } from '@docusaurus/plugin-content-blog/client'
import EditThisPage from '@theme/EditThisPage'
import TagsListInline from '@theme/TagsListInline'
import Tag from '@theme/Tag'
import ReadMoreLink from '@theme/BlogPostItem/Footer/ReadMoreLink'
import { Icon } from '@iconify/react'
import { BlogPostDate, ReadingTime } from '../Header/Info/index'

import styles from './styles.module.css'

export default function BlogPostItemFooter(): JSX.Element | null {
  const { metadata, isBlogPostPage } = useBlogPost()
  const {
    tags,
    title,
    editUrl,
    hasTruncateMarker,
    date,
    readingTime,
    authors,
  } = metadata

  // A post is truncated if it's in the "list view" and it has a truncate marker
  const truncatedPost = !isBlogPostPage && hasTruncateMarker

  const tagsExists = tags.length > 0
  const authorsExists = authors.length > 0

  const renderFooter = isBlogPostPage

  if (!renderFooter) {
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
          {tagsExists && (
            <>
              <Icon icon="ri:price-tag-3-fill" color="#c4d3e0" />
              <span className={styles.blogPostInfoTags}>
                {tags.map(tag => (
                  <Tag {...tag} key={tag.permalink} />
                ))}
              </span>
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

  return (
    <footer
      className={clsx(
        'row docusaurus-mt-lg',
        isBlogPostPage && styles.blogPostFooterDetailsFull,
      )}
    >
      {tagsExists && (
        <div className={clsx('col', { 'col--9': truncatedPost })}>
          <TagsListInline tags={tags} />
        </div>
      )}

      {isBlogPostPage && editUrl && (
        <div className="col margin-top--sm">
          <EditThisPage editUrl={editUrl} />
        </div>
      )}

      {truncatedPost && (
        <div
          className={clsx('col text--right', {
            'col--3': tagsExists,
          })}
        >
          <ReadMoreLink blogPostTitle={title} to={metadata.permalink} />
        </div>
      )}
    </footer>
  )
}
