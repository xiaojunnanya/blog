export type StatisticsDistribution = {
  label: string
  count: number
}

export type ContentStatistics = {
  articleCount: number
  wordCount: number
  codeBlockCount: number
  imageCount: number
  contentDistribution: StatisticsDistribution[]
  categoryDistribution: StatisticsDistribution[]
  languageDistribution: StatisticsDistribution[]
  longestArticle: {
    title: string
    permalink: string
    category: string
    wordCount: number
  } | null
}
