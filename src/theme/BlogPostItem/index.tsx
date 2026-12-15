import React from 'react'
import clsx from 'clsx'
import { useBlogPost } from '@docusaurus/plugin-content-blog/client'
import BlogPostItemContainer from '@theme/BlogPostItem/Container'
import BlogPostItemHeader from '@theme/BlogPostItem/Header'
import BlogPostItemContent from '@theme/BlogPostItem/Content'
import BlogPostItemFooter from '@theme/BlogPostItem/Footer'
import type { Props } from '@theme/BlogPostItem'
import ArticleSummary from '@site/src/components/ArticleSummary'

export default function BlogPostItem({
  children,
  className,
}: Props): JSX.Element {
  const { isBlogPostPage, metadata } = useBlogPost()
  const containerClassName =
    !isBlogPostPage && 'blogPost-container margin-bottom--lg'

  return (
    <BlogPostItemContainer className={clsx(containerClassName, className)}>
      <BlogPostItemHeader />
      {isBlogPostPage && (
        <ArticleSummary
          key={metadata.permalink}
          summary={metadata.frontMatter.summary}
        />
      )}
      <BlogPostItemContent>{children}</BlogPostItemContent>
      <BlogPostItemFooter />
    </BlogPostItemContainer>
  )
}
