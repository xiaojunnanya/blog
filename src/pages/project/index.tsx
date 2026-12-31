import React from 'react'
import Layout from '@theme/Layout'
import Heading from '@theme/Heading'
import Link from '@docusaurus/Link'
import clsx from 'clsx'
import Translate, { translate } from '@docusaurus/Translate'
import { usePluginData } from '@docusaurus/useGlobalData'
import type { PullRequest } from '@site/src/components/GitHubPullRequests/pullRequest'

import ShowcaseCard from './_components/ShowcaseCard'
import { projects, groupByProjects } from '@site/data/project'
import GitHubPullRequests from '@site/src/components/GitHubPullRequests'
import { openSourcePullRequests } from '@site/data/pullRequests'

import ExecutionEnvironment from '@docusaurus/ExecutionEnvironment'

import styles from './styles.module.css'

const TITLE = translate({
  id: 'theme.project.title',
  message: '项目展示',
})
const DESCRIPTION = translate({
  id: 'theme.project.description',
  message: '这里展示了我参与贡献的开源项目，以及学习实践与个人创作的成果。',
})

const GITHUB_URL = 'https://github.com/xiaojunnanya'

type ProjectState = {
  scrollTopPosition: number
  focusedElementId: string | undefined
}

export function prepareUserState(): ProjectState | undefined {
  if (ExecutionEnvironment.canUseDOM) {
    return {
      scrollTopPosition: window.scrollY,
      focusedElementId: document.activeElement?.id,
    }
  }

  return undefined
}

function ShowcaseHeader() {
  return (
    <section className="margin-top--lg margin-bottom--lg text--center">
      <Heading as="h1">{TITLE}</Heading>
      <p>{DESCRIPTION}</p>
      <Link
        className="button button--primary"
        href={GITHUB_URL}
        target="_blank"
        rel="noreferrer"
      >
        <Translate id="showcase.header.button">前往 Github 克隆项目</Translate>
      </Link>
    </section>
  )
}

function ShowcaseCards() {
  const contributionData = usePluginData('github-pull-requests') as {
    pullRequests: PullRequest[]
  }
  const projectGroups = new Map([
    ['开源贡献', []],
    ...Object.entries(groupByProjects),
  ])

  if (projects.length === 0 && openSourcePullRequests.length === 0) {
    return (
      <section className="margin-top--lg margin-bottom--xl">
        <div className="container padding-vert--md text--center">
          <Heading as="h2">No result</Heading>
        </div>
      </section>
    )
  }

  return (
    <section className="margin-top--lg margin-bottom--xl">
      <>
        <div className="container margin-top--lg">
          <div
            className={clsx('margin-bottom--md', styles.showcaseFavoriteHeader)}
          ></div>

          {Array.from(projectGroups).map(([key, value]) => {
            return (
              <div key={key}>
                <div
                  className={clsx(
                    'margin-bottom--md',
                    styles.showcaseFavoriteHeader,
                  )}
                >
                  <Heading as="h2">
                    {key.charAt(0).toUpperCase() + key.slice(1)}
                  </Heading>
                </div>
                {key === '开源贡献' && (
                  <GitHubPullRequests
                    pullRequests={openSourcePullRequests}
                    initialData={contributionData?.pullRequests}
                  />
                )}
                {value.length > 0 && (
                  <ul className={styles.showcaseList}>
                    {value.map(project => (
                      <ShowcaseCard key={project.website} project={project} />
                    ))}
                  </ul>
                )}
              </div>
            )
          })}
        </div>
      </>
    </section>
  )
}

function Showcase(): JSX.Element {
  return (
    <Layout title={TITLE} description={DESCRIPTION}>
      <main className="margin-vert--lg">
        <ShowcaseHeader />
        <ShowcaseCards />
      </main>
    </Layout>
  )
}

export default Showcase
