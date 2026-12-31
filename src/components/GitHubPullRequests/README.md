# GitHub Pull Requests

在 `data/pullRequests.ts` 中按仓库配置对象，每个对象包含 `repo` 和 `pullRequests` 链接数组，无需填写标题、状态、日期或提交数。

```ts
export const openSourcePullRequests = [
  {
    repo: 'pingdotgg/t3code',
    pullRequests: ['https://github.com/pingdotgg/t3code/pull/69790'],
  },
  {
    repo: 'NervJS/taro',
    pullRequests: ['https://github.com/NervJS/taro/pull/19806'],
  },
]
```

仓库按外层数组顺序展示，移动整个对象即可调整仓库位置。仓库内 PR 自动按 Merged → Open → Draft → Closed 排序，同状态保持 `pullRequests` 数组顺序，尚未获取状态的链接放在最后。链接必须属于所在对象的仓库。

构建时仅保留配置的仓库名和 PR 链接，不请求 GitHub，也不保存 PR 详情或状态。页面默认展开第一个仓库，每次进入项目页后，浏览器直接请求 GitHub API 获取各 PR 的最新详情。

简介自动摘取 PR 正文，保留原文语言。请求不使用应用缓存或浏览器 HTTP 缓存，超时时间为 10 秒。加载时显示 Loading；请求成功后展示详情和状态；网络不可用、API 限流或响应无效时，详情字段显示 `-`，保留 PR 编号和跳转链接。重新进入项目页会重新请求，不沿用上次的成功或失败结果。

运行数据获取相关测试：

```sh
node --test src/components/GitHubPullRequests/pullRequest.test.mjs
```
