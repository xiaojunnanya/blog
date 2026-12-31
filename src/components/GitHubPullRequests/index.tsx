import React, { useEffect, useState } from 'react'
import clsx from 'clsx'
import Link from '@docusaurus/Link'
import Heading from '@theme/Heading'
import {
  loadPullRequest,
  resolvePullRequestProjects,
  sortPullRequestsByStatus,
  type PullRequest,
  type PullRequestProject,
  type PullRequestReference,
  type PullRequestStatus,
} from './pullRequest'
import styles from './styles.module.css'

type GitHubPullRequestsProps = {
  pullRequests: readonly PullRequestProject[]
  initialData?: readonly PullRequest[]
  defaultExpandedRepo?: string
}

const statusLabels: Record<PullRequestStatus, string> = {
  open: 'Open',
  merged: 'Merged',
  closed: 'Closed',
  draft: 'Draft',
}

const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

function ExternalArrow() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M6 3H3v10h10v-3M9 3h4v4M7 9l6-6" />
    </svg>
  )
}

function RepositoryAvatar({ owner }: { owner: string }) {
  const [failed, setFailed] = useState(false)

  return (
    <span className={styles.avatar} aria-hidden="true">
      {failed ? (
        owner.charAt(0).toUpperCase()
      ) : (
        <img
          src={`https://github.com/${owner}.png?size=80`}
          alt=""
          width="36"
          height="36"
          loading="lazy"
          onError={() => setFailed(true)}
        />
      )}
    </span>
  )
}

function PullRequestEntry({
  reference,
  pullRequest,
  failed,
}: {
  reference: PullRequestReference
  pullRequest?: PullRequest
  failed: boolean
}) {
  const href = reference.url
  const date =
    pullRequest &&
    (pullRequest.mergedAt || pullRequest.closedAt || pullRequest.createdAt)
  const dateLabel = pullRequest?.mergedAt
    ? 'Merged'
    : pullRequest?.closedAt
    ? 'Closed'
    : 'Opened'

  return (
    <li className={styles.pullRequest}>
      <div className={styles.pullRequestHeading}>
        <span
          className={clsx(styles.badge, styles[pullRequest?.status ?? 'draft'])}
        >
          {pullRequest
            ? statusLabels[pullRequest.status]
            : failed
            ? 'Unavailable'
            : 'Loading'}
        </span>
        <Link
          className={styles.number}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Pull request #${reference.number}`}
        >
          #{reference.number}
        </Link>
      </div>
      <Heading as="h3" className={styles.pullRequestTitle}>
        <Link href={href} target="_blank" rel="noopener noreferrer">
          {pullRequest?.title ?? `Pull request #${reference.number}`}
        </Link>
      </Heading>
      <p className={styles.description}>
        {pullRequest?.description ||
          (!pullRequest &&
            (failed
              ? '暂时无法获取详情，可前往 GitHub 查看。'
              : '正在获取 PR 信息…'))}
      </p>
      {pullRequest && date && (
        <div className={styles.metadata}>
          <span>
            {pullRequest.commits}{' '}
            {pullRequest.commits === 1 ? 'commit' : 'commits'}
            {pullRequest.checksPassed !== undefined &&
              ` · ${pullRequest.checksPassed} checks passed`}
          </span>
          <time
            dateTime={date}
            title={`${dateLabel}: ${dateFormat.format(new Date(date))}`}
          >
            {dateFormat.format(new Date(date))}
          </time>
        </div>
      )}
      <div className={styles.pullRequestFooter}>
        <Link href={href} target="_blank" rel="noopener noreferrer">
          View PR <ExternalArrow />
          <span className="screen-reader-only"> #{reference.number}</span>
        </Link>
      </div>
    </li>
  )
}

function RepositoryGroup({
  repo,
  pullRequests,
  initialData,
  defaultExpanded,
}: {
  repo: string
  pullRequests: PullRequestReference[]
  initialData: readonly PullRequest[]
  defaultExpanded: boolean
}) {
  const [metadata, setMetadata] = useState<Record<number, PullRequest>>({})
  const [failed, setFailed] = useState<Record<number, boolean>>({})
  const entries = sortPullRequestsByStatus(
    pullRequests.map(reference => ({
      reference,
      data:
        metadata[reference.number] ??
        initialData.find(
          data => data.url.toLowerCase() === reference.url.toLowerCase(),
        ),
    })),
  )
  const counts = entries.reduce(
    (result, entry) => {
      if (entry.data) result[entry.data.status] += 1
      return result
    },
    { merged: 0, open: 0, closed: 0, draft: 0 },
  )
  const summary =
    (Object.keys(statusLabels) as PullRequestStatus[])
      .filter(status => counts[status] > 0)
      .map(status => `${counts[status]} ${statusLabels[status]}`)
      .join(' · ') ||
    (entries.every(entry => failed[entry.reference.number])
      ? 'Details unavailable'
      : 'Loading…')
  const owner = repo.split('/')[0]!

  useEffect(() => {
    let active = true
    pullRequests.forEach(pullRequest => {
      loadPullRequest(pullRequest).then(
        result => {
          if (active) {
            setMetadata(previous => ({
              ...previous,
              [pullRequest.number]: result,
            }))
          }
        },
        () => {
          if (active)
            setFailed(previous => ({ ...previous, [pullRequest.number]: true }))
        },
      )
    })
    return () => {
      active = false
    }
  }, [repo, pullRequests])

  return (
    <details className={styles.repository} open={defaultExpanded}>
      <summary className={styles.repositoryHeader}>
        <RepositoryAvatar owner={owner} />
        <span className={styles.repositoryIdentity}>
          <span className={styles.repositoryName}>
            {repo.replace('/', ' / ')}
          </span>
          <span className={styles.repositorySummary}>
            {entries.length} Pull{' '}
            {entries.length === 1 ? 'Request' : 'Requests'}
            {' · '}
            {summary}
          </span>
        </span>
        <span className={styles.repositoryBadges} aria-hidden="true">
          {counts.merged > 0 && (
            <span className={clsx(styles.badge, styles.merged)}>
              {counts.merged} Merged
            </span>
          )}
        </span>
        <svg
          className={styles.chevron}
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path d="m3 6 5 5 5-5" />
        </svg>
      </summary>
      <ul className={styles.pullRequests}>
        {entries.map(({ reference, data }) => (
          <PullRequestEntry
            key={reference.number}
            reference={reference}
            pullRequest={data}
            failed={!!failed[reference.number]}
          />
        ))}
      </ul>
      <footer className={styles.repositoryFooter}>
        <span>github.com/{repo}</span>
        <Link
          href={`https://github.com/${repo}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          View Repository <ExternalArrow />
        </Link>
      </footer>
    </details>
  )
}

export default function GitHubPullRequests({
  pullRequests,
  initialData = [],
  defaultExpandedRepo,
}: GitHubPullRequestsProps) {
  const { groups, invalidUrls } = React.useMemo(
    () => resolvePullRequestProjects(pullRequests),
    [pullRequests],
  )

  if (groups.length === 0 && invalidUrls.length === 0) return null

  return (
    <div className={styles.contributions}>
      {invalidUrls.map(url => (
        <p key={url} role="alert">
          无效或与仓库不匹配的 Pull Request 链接：{url}
        </p>
      ))}
      {groups.map(({ repo, pullRequests: entries }) => (
        <RepositoryGroup
          key={repo}
          repo={repo}
          pullRequests={entries}
          initialData={initialData}
          defaultExpanded={repo === (defaultExpandedRepo ?? groups[0]?.repo)}
        />
      ))}
    </div>
  )
}
