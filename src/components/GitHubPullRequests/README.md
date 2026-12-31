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

开发启动、链接变更和生产构建时，插件自动从 GitHub 获取详情并按仓库分组。页面默认展开第一个仓库，浏览器会再次尝试刷新详情。

简介自动摘取 PR 正文，保留原文语言。数据缓存自动生成在 `.cache/github-pull-requests.json`，无需编辑或提交。API 限流时，构建插件会尝试读取公开 PR 页面；网络不可用时保留缓存。首次获取失败时，组件仍保留 PR 跳转链接，不显示未经确认的状态。

可选：在构建环境中设置 `GITHUB_TOKEN` 以提高 API 配额，令牌仅用于构建端，不发送给浏览器。

运行数据获取相关测试：

```sh
node --test src/plugin/plugin-github-pull-requests/github.test.mjs
```
