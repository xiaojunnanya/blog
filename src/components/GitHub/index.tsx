import React, { useEffect, useState } from 'react'
import Link from '@docusaurus/Link'
import Translate from '@docusaurus/Translate'
import { usePluginData } from '@docusaurus/useGlobalData'
import {
  formatCount,
  getRepositoryLink,
  loadRepository,
  resolveRepositoryName,
  type Repository,
} from './repository'
import styles from './styles.module.css'

function GitHubMark() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .75a11.25 11.25 0 0 0-3.558 21.923c.563.104.768-.244.768-.543 0-.267-.01-.975-.015-1.913-3.13.68-3.79-1.508-3.79-1.508-.512-1.3-1.25-1.646-1.25-1.646-1.022-.699.077-.685.077-.685 1.13.08 1.725 1.16 1.725 1.16 1.005 1.722 2.635 1.225 3.277.937.102-.728.393-1.225.715-1.507-2.498-.284-5.124-1.25-5.124-5.562 0-1.229.44-2.234 1.16-3.022-.116-.285-.503-1.43.11-2.98 0 0 .945-.303 3.094 1.155A10.784 10.784 0 0 1 12 6.18c.956.004 1.92.129 2.82.379 2.148-1.458 3.091-1.155 3.091-1.155.615 1.55.228 2.695.112 2.98.722.788 1.158 1.793 1.158 3.022 0 4.323-2.63 5.275-5.136 5.554.404.35.765 1.042.765 2.1 0 1.516-.014 2.739-.014 3.111 0 .302.203.652.774.542A11.252 11.252 0 0 0 12 .75Z" />
    </svg>
  )
}

type GitHubProps = {
  repo?: string
  href?: string
  personalDescription?: string
}

export default function GitHub({
  repo,
  href,
  personalDescription,
}: GitHubProps) {
  const repository = resolveRepositoryName(repo, href)
  if (!repository) {
    return (
      <p className={styles.error}>
        <Translate id="github.invalidSource">
          请填写有效的 GitHub 仓库名（owner/repository）或仓库链接。
        </Translate>
      </p>
    )
  }
  return (
    <RepositoryCard
      key={repository}
      repo={repository}
      href={href}
      personalDescription={personalDescription}
    />
  )
}

function RepositoryCard({
  repo,
  href,
  personalDescription,
}: GitHubProps & { repo: string }) {
  const snapshots = usePluginData('github-repositories') as
    | {
        repositories: Record<string, Repository>
      }
    | undefined
  const [latest, setLatest] = useState<Repository | null>(null)
  const data = latest ?? snapshots?.repositories[repo.toLowerCase()] ?? null
  const [failed, setFailed] = useState(false)
  const [avatarFailed, setAvatarFailed] = useState(false)

  useEffect(() => {
    let active = true
    loadRepository(repo).then(
      result => {
        if (active) setLatest(result)
      },
      () => {
        if (active) setFailed(true)
      },
    )
    return () => {
      active = false
    }
  }, [repo])

  const [owner, name] = repo.split('/')
  const loading = !data && !failed
  const destination = getRepositoryLink(repo, href)
  const personalDescriptionText =
    typeof personalDescription === 'string' ? personalDescription.trim() : ''

  return (
    <div>
      <Link
        className={styles.card}
        href={destination.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-busy={loading}
      >
        <span className={styles.header}>
          <span className={styles.identity}>
            <span className={styles.avatar} aria-hidden="true">
              {data && !avatarFailed ? (
                <img
                  src={data.owner.avatar_url}
                  alt=""
                  width="32"
                  height="32"
                  loading="lazy"
                  decoding="async"
                  data-no-zoom="true"
                  onError={() => setAvatarFailed(true)}
                />
              ) : (
                owner?.charAt(0).toUpperCase()
              )}
            </span>
            <span className={styles.heading}>
              <span className={styles.title}>
                <span className={styles.owner}>
                  {data?.owner.login ?? owner}
                </span>
                <span className={styles.separator} aria-hidden="true">
                  /
                </span>
                <strong className={styles.name}>{data?.name ?? name}</strong>
              </span>
              {destination.path && (
                <span className={styles.destination}>
                  <Translate id="github.targetPath">目标路径：</Translate>
                  <span>{destination.path}</span>
                </span>
              )}
            </span>
          </span>
          <span className={styles.mark}>
            <GitHubMark />
          </span>
        </span>
        <span className={styles.description}>
          {loading ? (
            <Translate id="github.loading">正在加载仓库信息…</Translate>
          ) : !data ? (
            '-'
          ) : (
            data?.description || (
              <Translate id="github.noDescription">暂无仓库简介。</Translate>
            )
          )}
        </span>
        {personalDescriptionText && (
          <span className={styles.personalDescription}>
            <span className={styles.personalDescriptionLabel}>
              <Translate id="github.personalDescription">个人描述：</Translate>
            </span>
            {personalDescriptionText}
          </span>
        )}
        <span className={styles.stats}>
          <span
            title={
              data
                ? `${data.stargazers_count.toLocaleString('en-US')} stars`
                : 'Stars'
            }
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m12 3 2.78 5.63L21 9.54l-4.5 4.38 1.06 6.2L12 17.2l-5.56 2.92 1.06-6.2L3 9.54l6.22-.91L12 3Z" />
            </svg>
            <span className="screen-reader-only">Stars: </span>
            {data ? formatCount(data.stargazers_count) : '-'}
          </span>
          <span
            title={
              data
                ? `${data.forks_count.toLocaleString('en-US')} forks`
                : 'Forks'
            }
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="6" cy="5" r="2" />
              <circle cx="18" cy="5" r="2" />
              <circle cx="12" cy="19" r="2" />
              <path d="M6 7v2a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V7m-6 5v5" />
            </svg>
            <span className="screen-reader-only">Forks: </span>
            {data ? formatCount(data.forks_count) : '-'}
          </span>
        </span>
      </Link>
    </div>
  )
}
