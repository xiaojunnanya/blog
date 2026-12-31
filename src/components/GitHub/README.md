# GitHub 仓库卡片

在 Markdown 或 MDX 中使用 `<GitHub repo="owner/repo" />`，也可以通过 `href` 指向仓库、目录或文件，使用 `personalDescription` 添加个人描述。

构建插件会从博客、文档和 Markdown 页面中收集实际使用的 GitHub 卡片，忽略代码示例和注释，同一仓库只获取一次。每次构建重新请求 GitHub API，将头像、简介、Star 和 Fork 数保存到网站的共享快照。不使用磁盘缓存、浏览器本地缓存或应用内请求缓存。

打开包含卡片的页面时，先展示构建快照，同时重新请求 GitHub API；成功则展示最新信息，失败则继续使用快照。若构建和浏览器都未获取到数据，简介、Star 和 Fork 数显示 `-`，仓库链接、目标路径和个人描述保留。

可在构建环境设置 `GITHUB_TOKEN` 提高 API 配额，令牌只用于构建，不写入网站或发送给浏览器。浏览器请求跳过 HTTP 缓存，超时时间为 10 秒。

```sh
node --test src/components/GitHub/repository.test.mjs src/plugin/plugin-github-repositories/repositories.test.mjs
```
