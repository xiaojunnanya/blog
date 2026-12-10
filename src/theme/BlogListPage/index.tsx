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

import useGlobalData from '@docusaurus/useGlobalData'
import Hero from '@site/src/components/Hero'
import { BlogPost } from '@site/src/plugin/plugin-content-blog/src/types'
import Translate from '@docusaurus/Translate'
import { Fade } from 'react-awesome-reveal'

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
  return (
    <>
      {items.map(({ content: BlogPostContent }, index) => {
        const { metadata: blogMetaData, frontMatter } = BlogPostContent
        const { title } = frontMatter
        const { permalink, date, tags } = blogMetaData
        const dateObj = new Date(date)
        const dateString = `${dateObj.getFullYear()}-${(
          '0' +
          (dateObj.getMonth() + 1)
        ).slice(-2)}-${('0' + dateObj.getDate()).slice(-2)}`

        return (
          <div className="post__list-item" key={blogMetaData.permalink}>
            <Link to={permalink} className="post__list-title">
              {title}
            </Link>
            <div className="post__list-tags">
              {tags.length > 0 &&
                tags
                  .slice(0, 2)
                  .map(({ label, permalink: tagPermalink }, index) => (
                    <Link
                      key={tagPermalink}
                      className={`post__tags ${
                        index < tags.length ? 'margin-right--sm' : ''
                      }`}
                      to={tagPermalink}
                      style={{ fontSize: '0.75em', fontWeight: 500 }}
                    >
                      {label}
                    </Link>
                  ))}
            </div>
            <div className="post__list-date">{dateString}</div>
          </div>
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
      <div className="container-wrapper">
        <div className="container padding-vert--sm" style={{ maxWidth: 1200 }}>
          {!isPaginated && (
            <h2 className="blog__section-title">
              <Translate id="theme.blog.title.new">最新博客</Translate>
            </h2>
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
      </div>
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
