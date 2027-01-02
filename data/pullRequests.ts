import type { PullRequestProject } from '@site/src/components/GitHubPullRequests/pullRequest'

// Repositories follow array order; PRs are sorted automatically by status.
// Titles, status, dates, and other details are fetched automatically.
export const openSourcePullRequests: PullRequestProject[] = [
  {
    repo: 'pingdotgg/t3code',
    pullRequests: [
      'https://github.com/pingdotgg/t3code/pull/69061',
      'https://github.com/pingdotgg/t3code/pull/69116',
      'https://github.com/pingdotgg/t3code/pull/69790',
      'https://github.com/pingdotgg/t3code/pull/71388'
    ],
  },
  {
    repo: 'stablyai/orca',
    pullRequests: [
      'https://github.com/stablyai/orca/pull/98143',
    ]
  },
  {
    repo: 'NervJS/taro',
    pullRequests: [
      'https://github.com/NervJS/taro/pull/19808',
      'https://github.com/NervJS/taro/pull/19806',
      'https://github.com/NervJS/taro/pull/19813'
    ],
  },
  {
    repo: 'flutter/flutter',
    pullRequests: ['https://github.com/flutter/flutter/pull/199614'],
  },
  {
    repo: 'JackySoft/marsview',
    pullRequests: [
      'https://github.com/JackySoft/marsview/pull/87',
      'https://github.com/JackySoft/marsview/pull/30',
    ],
  },
]
