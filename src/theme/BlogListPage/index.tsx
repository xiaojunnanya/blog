import clsx from 'clsx'
import React from 'react'

import Link from '@docusaurus/Link'
import Image from '@theme/IdealImage'
import {
  HtmlClassNameProvider,
  PageMetadata,
  ThemeClassNames,
} from '@docusaurus/theme-common'
import useDocusaurusContext from '@docusaurus/useDocusaurusContext'
import BackToTopButton from '@theme/BackToTopButton'
import type { Props } from '@theme/BlogListPage'
import BlogListPaginator from '@theme/BlogListPaginator'
import type { Props as BlogPostItemsProps } from '@theme/BlogPostItems'
import Layout from '@theme/Layout'
import SearchMetadata from '@theme/SearchMetadata'

import useGlobalData, { usePluginData } from '@docusaurus/useGlobalData'
import Hero from '@site/src/components/Hero'
import { BlogPost } from '@site/src/plugin/plugin-content-blog/src/types'
import Translate from '@docusaurus/Translate'
import { Fade } from 'react-awesome-reveal'

function PostArrow() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  )
}

function BlogListPageMetadata(props: Props): JSX.Element {
  const { metadata } = props
  const {
    siteConfig: { title: siteTitle },
  } = useDocusaurusContext()
  const { blogDescription, blogTitle, permalink } = metadata
  const isBlogOnlyMode = !permalink.includes('page')
  const title = isBlogOnlyMode ? '' : siteTitle

  return (
    <>
      <PageMetadata title={title} description={blogDescription} />
      <SearchMetadata tag="blog_posts_list" />
    </>
  )
}

function BlogPostGridItems({ items }: BlogPostItemsProps): JSX.Element {
  const { previews } = usePluginData('docusaurus-plugin-content-blog') as {
    previews: Record<string, string>
  }

  return (
    <>
      {items.map(({ content: BlogPostContent }) => {
        const { metadata: blogMetaData } = BlogPostContent
        const { title, permalink, date, description, tags, readingTime } =
          blogMetaData
        const preview = previews[permalink] || description
        const dateString = date.slice(0, 10)

        return (
          <article className="post__list-item" key={permalink}>
            <Link to={permalink} className="post__list-link" aria-label={title}>
              {tags.length > 0 && (
                <div className="post__list-tags">
                  {tags.slice(0, 2).map(tag => (
                    <span className="post__list-tag" key={tag.permalink}>
                      {tag.label}
                    </span>
                  ))}
                </div>
              )}
              <h3 className="post__list-title">{title}</h3>
              <p className="post__list-description">{preview}</p>
              <div className="post__list-meta">
                <div className="post__list-details">
                  <time className="post__list-date" dateTime={date}>
                    {dateString}
                  </time>
                  {typeof readingTime === 'number' && (
                    <span className="post__list-reading-time">
                      <Translate
                        id="theme.blog.latest.readingTime"
                        values={{
                          minutes: Math.max(1, Math.ceil(readingTime)),
                        }}
                      >
                        {'{minutes} 分钟阅读'}
                      </Translate>
                    </span>
                  )}
                </div>
                <span className="post__list-arrow">
                  <PostArrow />
                </span>
              </div>
            </Link>
          </article>
        )
      })}
    </>
  )
}

function BlogRecommend({ isPaginated }: { isPaginated: boolean }): JSX.Element {
  const globalData = useGlobalData()
  const blogPluginData = globalData?.['docusaurus-plugin-content-blog']?.[
    'default'
  ] as any

  const blogData = blogPluginData?.blogs as BlogPost[]
  const recommendedPosts = blogData
    .filter(b => (b.metadata.frontMatter.sticky as number) > 0)
    .map(b => b.metadata)
    .sort(
      (a, b) =>
        (a.frontMatter.sticky as number) - (b.frontMatter.sticky as number),
    )
    .slice(0, 8)

  if (recommendedPosts.length === 0) {
    return <></>
  }

  return (
    <>
      <div className="container-wrapper">
        <div
          className="container padding-vert--sm transition"
          style={{ maxWidth: 1200 }}
        >
          {!isPaginated && (
            <h2 className="blog__section-title">
              <Translate id="theme.blog.title.recommend">推荐阅读</Translate>
            </h2>
          )}
          <div className="row">
            <div className="col col--12">
              <div className="bloghome__posts">
                <ul className="blog__recommend">
                  <Fade direction="up" duration={800} triggerOnce={true}>
                    {recommendedPosts.map(post => (
                      <li className={clsx('card')} key={post.permalink}>
                        {post.frontMatter.image && (
                          <div className={clsx('card__image')}>
                            <Image
                              src={post.frontMatter.image!}
                              alt={post.title}
                              img={''}
                            />
                          </div>
                        )}
                        <div className="card__body">
                          <h4>
                            <Link href={post.permalink}>{post.title}</Link>
                          </h4>
                          <p>{post.description}</p>
                        </div>
                      </li>
                    ))}
                  </Fade>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

function BlogListPageContent(props: Props) {
  const { metadata, items } = props

  const isBlogOnlyMode = !metadata.permalink.includes('page')
  const isPaginated = metadata.page > 1

  return (
    <Layout wrapperClassName="blog=-list__page">
      {!isPaginated && isBlogOnlyMode && <Hero />}
      <BackToTopButton />

      {/* 推荐阅读 */}
      {!isPaginated && isBlogOnlyMode && (
        <BlogRecommend isPaginated={isPaginated} />
      )}

      {/* 最新博客 */}
      <section className="container-wrapper blog__latest">
        <div className="container padding-vert--sm" style={{ maxWidth: 1200 }}>
          {!isPaginated && (
            <div className="blog__latest-header">
              <div>
                <h2 className="blog__latest-title">
                  <Translate id="theme.blog.title.new">最新博客</Translate>
                </h2>
                <p className="blog__latest-description">
                  <Translate id="theme.blog.latest.description">
                    记录实践，也整理思考。
                  </Translate>
                </p>
              </div>
              <Link to="/archive" className="blog__latest-archive">
                <Translate id="theme.blog.latest.archive">全部文章</Translate>
                <PostArrow />
              </Link>
            </div>
          )}
          <div className="row">
            <div className="col col--12">
              <div className="bloghome__posts">
                <div className="bloghome__posts-grid">
                  <BlogPostGridItems items={items} />
                </div>
                <BlogListPaginator metadata={metadata} />
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  )
}

export default function BlogListPage(props: Props): JSX.Element {
  return (
    <HtmlClassNameProvider
      className={clsx(
        ThemeClassNames.wrapper.blogPages,
        ThemeClassNames.page.blogListPage,
      )}
    >
      <BlogListPageMetadata {...props} />
      <BlogListPageContent {...props} />
    </HtmlClassNameProvider>
  )
}
