## 个人博客

基于 Docusaurus 3.10.2、React 18 和 TypeScript 5。

已启用官方 Faster 的 Rspack、持久缓存和压缩优化；JavaScript 继续通过 Babel 编译，以应用项目的 Emotion 配置。

### 本地开发

使用 Node.js 24（最低要求 Node.js 20）。项目提供 `.nvmrc`，可使用 `nvm use` 切换版本。

```sh
npm ci
npm start
```

### 构建与检查

```sh
npm run typecheck
npm run build
npm run serve
```

生产部署使用 `build/` 目录。部署环境同样需要 Node.js 20 或以上版本，并使用 `npm ci` 按锁文件安装依赖。

### 本地全文搜索

使用 `@easyops-cn/docusaurus-search-local`，支持中文和英文，索引范围包含文档、博客文章和独立页面。搜索索引在 `npm run build` 时自动生成，随 `build/` 一起部署，无需 Algolia 账号、API Key 或额外的搜索服务。

博客位于站点根路径，本地适配插件 `src/plugin/plugin-search-local` 使用构建时的文章地址区分博客、文档和独立页面；归档、分页、作者和标签聚合页不参与索引。

`npm start` 的开发模式不生成搜索索引。验证搜索功能时，先运行 `npm run build`，再运行 `npm run serve`。新增或修改文章后，需要重新构建并部署。索引文件名包含内容哈希，便于部署后更新浏览器缓存。

当前全文索引约 19.8 MB，gzip 后约 5.3 MB，首次使用搜索时加载。部署服务器应对 JSON 启用 gzip 或 Brotli 压缩。

按扩展名识别文章格式：`.md` 使用 CommonMark，`.mdx` 使用 MDX 3。需要导入 React 组件或使用 JSX 时，请使用 `.mdx` 文件。正文中的代码示例应放在行内代码或代码块里。
