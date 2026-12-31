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

仓库按外层数组顺序展示，移动整个对象即可调整仓库位置。仓库内 PR 自动按 Merged → Open → Draft → Closed 排序，同状态按 PR 编号降序排列，例如 #19808 排在 #19806 前面。尚未获取状态的链接放在最后，也按编号降序排列。链接必须属于所在对象的仓库。

每次构建时，插件从 GitHub 获取 PR 详情和状态，将成功取得的数据写入网站的静态页面和全局数据，作为所有设备、访客共享的构建快照。构建不读取或写入本地数据缓存，每次重新部署都会重新获取。API 不可用时，构建插件会尝试读取公开 PR 页面；仍失败的 PR 只保留链接。

简介自动摘取 PR 正文，保留原文语言。页面默认展开第一个仓库，先显示构建快照；每次进入项目页后，浏览器都会向 GitHub API 请求最新详情，跳过 HTTP 缓存，超时时间为 10 秒。请求成功后展示最新详情并更新状态统计；失败时继续使用构建快照。构建和浏览器都没有取得数据时显示 `-`，保留 PR 编号和跳转链接。

不使用 localStorage、sessionStorage 或应用内请求缓存。浏览器获取成功的数据只用于当前页面，不会修改构建快照。可在构建环境设置 `GITHUB_TOKEN` 提高 API 配额，令牌仅在构建时使用，不写入网站或发送给浏览器。

运行数据获取相关测试：

```sh
node --test src/components/GitHubPullRequests/pullRequest.test.mjs src/plugin/plugin-github-pull-requests/github.test.mjs
```
