import React, { useState } from 'react'
import { usePluginData } from '@docusaurus/useGlobalData'
import Layout from '@theme/Layout'
import Heading from '@theme/Heading'
import type {
  ContentStatistics,
  StatisticsDistribution,
} from '@site/src/types/statistics'
import styles from './styles.module.css'

const numberFormat = new Intl.NumberFormat('zh-CN')
const percentageFormat = new Intl.NumberFormat('zh-CN', {
  style: 'percent',
  maximumFractionDigits: 1,
})

function Distribution({
  title,
  description,
  items,
  total,
  unit,
  expandable = false,
}: {
  title: string
  description: string
  items: StatisticsDistribution[]
  total: number
  unit: string
  expandable?: boolean
}) {
  const [expanded, setExpanded] = useState(false)
  const visibleItems = expandable && !expanded ? items.slice(0, 10) : items

  return (
    <section className={styles.panel} aria-label={title}>
      <div className={styles.panelHeading}>
        <Heading as="h2">{title}</Heading>
        <p>{description}</p>
      </div>
      {total > 0 ? (
        <ul className={styles.distribution}>
          {visibleItems.map(item => {
            const ratio = total > 0 ? item.count / total : 0
            return (
              <li key={item.label}>
                <div className={styles.barLabel}>
                  <span className={styles.itemLabel}>{item.label}</span>
                  <span className={styles.barValue}>
                    {numberFormat.format(item.count)} {unit}
                    <span className={styles.percentage}>
                      {ratio > 0 && ratio < 0.001
                        ? '<0.1%'
                        : percentageFormat.format(ratio)}
                    </span>
                  </span>
                </div>
                <div className={styles.track} aria-hidden="true">
                  <div
                    className={styles.fill}
                    style={{ width: `${ratio * 100}%` }}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className={styles.empty}>暂无数据</p>
      )}
      {expandable && items.length > 10 && (
        <button
          type="button"
          className={styles.expandButton}
          aria-expanded={expanded}
          onClick={() => setExpanded(value => !value)}
        >
          {expanded ? '收起' : `展开全部 ${items.length} 种语言`}
        </button>
      )}
    </section>
  )
}

export default function Statistics(): JSX.Element {
  const statistics = usePluginData(
    'plugin-content-statistics',
  ) as ContentStatistics
  const metrics = [
    {
      label: '文章总数',
      value: statistics.articleCount,
      unit: '篇',
      mark: '文',
    },
    { label: '总字数', value: statistics.wordCount, unit: '字', mark: '字' },
    {
      label: '代码块数量',
      value: statistics.codeBlockCount,
      unit: '段',
      mark: '</>',
    },
    { label: '图片数量', value: statistics.imageCount, unit: '张', mark: '图' },
  ]

  return (
    <Layout
      title="统计"
      description="博客文章与知识文档的字数、代码、图片和内容分布统计"
    >
      <main className={styles.page}>
        <header className={styles.header}>
          <span className={styles.eyebrow}>写下的每一点积累</span>
          <Heading as="h1">博客统计</Heading>
          <p>从文字到代码，看看这里记录了多少知识与思考。</p>
        </header>

        <dl className={styles.metrics}>
          {metrics.map(metric => (
            <div className={styles.metric} key={metric.label}>
              <dt>
                <span>{metric.label}</span>
                <span className={styles.metricMark} aria-hidden="true">
                  {metric.mark}
                </span>
              </dt>
              <dd>
                <strong>{numberFormat.format(metric.value)}</strong>
                <span>{metric.unit}</span>
              </dd>
            </div>
          ))}
        </dl>

        <div className={styles.columns}>
          <div className={styles.column}>
            <Distribution
              title="内容分布"
              description="博客文章与知识文档，都是积累的一部分。"
              items={statistics.contentDistribution}
              total={statistics.articleCount}
              unit="篇"
            />
            <Distribution
              title="内容分类分布"
              description="按照现有栏目归类，每篇文章只计入一个栏目。"
              items={statistics.categoryDistribution}
              total={statistics.articleCount}
              unit="篇"
            />
          </div>
          <div className={styles.column}>
            <Distribution
              title="代码语言分布"
              description="以代码块为单位，未声明语言的单独列出。"
              items={statistics.languageDistribution}
              total={statistics.codeBlockCount}
              unit="段"
              expandable
            />
          </div>
        </div>
      </main>
    </Layout>
  )
}
