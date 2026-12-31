const path = require('path')
const { themes: prismThemes } = require('prism-react-renderer')
const contact = require('./data/contact.json')
const remarkGitHubCard = require('./src/plugin/remark-github-card')

/** @type {import('@docusaurus/types').Config} */
const config = {
  onBrokenLinks: 'ignore',
  future: {
    faster: {
      rspackBundler: true,
      rspackPersistentCache: true,
      mdxCrossCompilerCache: true,
      swcJsMinimizer: true,
      swcHtmlMinimizer: true,
      lightningCssMinimizer: true,
      // Keep Babel for the project's Emotion preset and plugin.
      swcJsLoader: false,
    },
  },
  markdown: {
    // Keep Markdown articles as CommonMark; specific card tags use remark plugins.
    format: 'detect',
    mermaid: true,
  },
  title: '鲸落',
  titleDelimiter: '-',
  url: 'https://www.xiaojunnan.cn',
  baseUrl: '/',
  favicon: 'img/favicon.ico',
  organizationName: 'jl',
  projectName: 'blog',
  tagline: '记录所学知识，领略编程之美',
  /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
  themeConfig: {
    image: 'img/logo.png',
    colorMode: {
      defaultMode: 'light',
      disableSwitch: false,
      respectPrefersColorScheme: false,
    },
    metadata: [
      {
        name: 'keywords',
        content: '鲸落',
      },
      {
        name: 'keywords',
        content: 'blog, javascript, typescript, node, react, vue, web',
      },
      {
        name: 'keywords',
        content: '编程爱好者, Web开发者',
      },
    ],
    docs: {
      sidebar: {
        hideable: true,
      },
    },
    navbar: {
      title: '鲸落',
      logo: {
        alt: '鲸落',
        src: 'img/logo.png',
        srcDark: 'img/logo.png',
      },
      hideOnScroll: true,
      items: [
        {
          label: '学习',
          position: 'right',
          items: [
            {
              label: '笔记',
              to: 'docs/notes',
            },
            {
              label: '探究',
              to: 'docs/explore',
            },
            {
              label: '使用',
              to: 'docs/use',
            },
            {
              label: '系列',
              to: 'docs/series',
            },
          ],
        },
        {
          label: '生活',
          position: 'right',
          items: [
            {
              label: '爱好',
              to: 'docs/hobby',
            },
            {
              label: '总结',
              to: 'docs/summarize',
            },
          ],
        },
        {
          label: '项目与开源贡献',
          position: 'right',
          to: 'project',
        },
        {
          label: '统计',
          position: 'right',
          to: 'statistics',
        },
        // {
        //   type: 'localeDropdown',//中文英文
        //   position: 'right',
        // },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: '学习',
          items: [
            {
              label: '学习笔记',
              to: 'docs/notes',
            },
            {
              label: '实战项目',
              to: 'project',
            }
          ],
        },
        {
          title: '社交媒体',
          items: [
            {
              label: '关于我',
              to: '/about',
            },
            {
              label: 'GitHub',
              href: 'https://github.com/xiaojunnanya',
            },
            {
              label: '掘金',
              href: 'https://juejin.cn/user/3633256370537165',
            },
            {
              label: 'bilibili',
              href: 'https://space.bilibili.com/629793289',
            },
          ],
        },
        {
          title: '更多',
          items: [
            {
              label: '友链',
              position: 'right',
              to: 'friends',
            },
            {
              label: '归档',
              to: 'archive',
            },
            {
              label: 'Docusaurus',
              position: 'right',
              to: 'https://docusaurus.io/zh-CN/',
            }
          ],
        },
      ],
      copyright:  `Copyright © ${new Date().getFullYear()} 鲸落<p><a href="https://beian.miit.gov.cn" class="footer_lin">皖ICP备2023012012号</a></p>`,
    },
    prism: {
      theme: prismThemes.vsLight,
      darkTheme: prismThemes.vsDark,
      additionalLanguages: ['java', 'php', 'rust', 'toml'],
      defaultLanguage: 'javascript',
      magicComments: [
        {
          className: 'theme-code-block-highlighted-line',
          line: 'highlight-next-line',
          block: { start: 'highlight-start', end: 'highlight-end' },
        },
        {
          className: 'code-block-error-line',
          line: 'This will error',
        },
      ],
    },
    tableOfContents: {
      minHeadingLevel: 2,
      maxHeadingLevel: 4,
    },
    zoom: {
      selector: '.markdown :not(em) > img:not([data-no-zoom])',
      background: {
        light: 'rgb(255, 255, 255)',
        dark: 'rgb(50, 50, 50)',
      },
      config: {},
    },
    matomo: {
      matomoUrl: 'http://xiaojunnan.cn',
      siteId: '1',
      phpLoader: 'matomo.php',
      jsLoader: 'matomo.js',
    },
    giscus: {
      repo: 'xiaojunnanya/blog',
      repoId: 'R_kgDOJ23KyQ',
      category: 'General',
      categoryId: 'DIC_kwDOJ23Kyc4Ccv-l',
      theme: 'light',
      darkTheme: 'dark',
    },
    liveCodeBlock: {
      playgroundPosition: 'top',
    },
    socials: {
      github: 'https://github.com/xiaojunnanya',
      juejin: 'https://juejin.cn/user/3633256370537165',
      twitter: 'https://x.com/jnglu167749',
      // csdn: 'https://blog.csdn.net',
      qq: `https://wpa.qq.com/msgrd?v=3&uin=${contact.qq}&site=qq&menu=yes`,
      // cloudmusic: 'https://music.163.com/#/user/home?id=1333010742',
    },
  },
  headTags: [
    {
      tagName: 'meta',
      attributes: {
        name: 'description',
        content: '鲸落的个人博客',
      },
    },
  ],
  presets: [
    [
      '@docusaurus/preset-classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          path: 'docs',
          sidebarPath: 'sidebars.js',
          editUrl: ({ docPath }) =>
            `https://github.com/xiaojunnanya/blog/blob/main/docs/${docPath}`,
          remarkPlugins: [require('./src/plugin/remark-article-summary')],
          beforeDefaultRemarkPlugins: [remarkGitHubCard],
        },
        blog: false,
        pages: {
          beforeDefaultRemarkPlugins: [remarkGitHubCard],
        },
        theme: {
          customCss: [require.resolve('./src/css/custom.scss')],
        },
        sitemap: {
          changefreq: 'daily',
          priority: 0.5,
        },
        gtag: {
          trackingID: 'G-S4SD5NXWXF',
          anonymizeIP: true,
        },
        // debug: true,
      }),
    ],
  ],
  themes: [
    '@docusaurus/theme-mermaid',
    [
      path.resolve(__dirname, './src/plugin/plugin-search-local'),
      {
        hashed: 'filename',
        language: ['en', 'zh'],
        indexDocs: true,
        indexBlog: true,
        indexPages: true,
        docsRouteBasePath: '/docs',
        blogRouteBasePath: '/',
        ignoreFiles: [
          /^page\/\d+$/,
          /^archive$/,
          /^(?:tags|authors)(?:\/|$)/,
        ],
        highlightSearchTermsOnTargetPage: true,
      },
    ],
  ],
  plugins: [
    path.resolve(__dirname, './src/plugin/plugin-github-pull-requests/index.mjs'),
    path.resolve(__dirname, './src/plugin/plugin-github-repositories/index.mjs'),
    path.resolve(__dirname, './src/plugin/plugin-content-statistics'),
    'docusaurus-plugin-matomo',
    'docusaurus-plugin-image-zoom',
    [
      'docusaurus-plugin-sass',
      {
        // Avoid embedded BOMs breaking selectors when Rspack concatenates CSS.
        sassOptions: { charset: false },
      },
    ],
    path.resolve(__dirname, './src/plugin/plugin-baidu-tongji'),
    path.resolve(__dirname, './src/plugin/plugin-baidu-push'),
    [
      path.resolve(__dirname, './src/plugin/plugin-content-blog'),
      {
        path: 'blog',
        beforeDefaultRemarkPlugins: [remarkGitHubCard],
        routeBasePath: '/',
        editUrl: ({ blogPath }) =>
          `https://github.com/xiaojunnanya/blog/blob/main/blog/${blogPath}`,
        editLocalizedFiles: false,
        blogDescription: '鲸落的个人博客',
        blogSidebarCount: 10,
        blogSidebarTitle: '最近更新',
        postsPerPage: 10,
        showReadingTime: true,
        readingTime: ({ content, frontMatter, defaultReadingTime }) =>
          defaultReadingTime({ content, options: { wordsPerMinute: 300 } }),
        feedOptions: {
          type: 'all',
          title: '鲸落',
          copyright: `Copyright © ${new Date().getFullYear()} 鲸落<p><a href="https://beian.miit.gov.cn" class="footer_lin">皖ICP备2023012012号</a></p>`,
        },
      },
    ],
    [
      '@docusaurus/plugin-ideal-image',
      {
        disableInDev: false,
      },
    ],
    [
      '@docusaurus/plugin-pwa',
      {
        debug: true,
        offlineModeActivationStrategies: [
          'appInstalled',
          'standalone',
          'queryString',
        ],
        pwaHead: [
          {
            tagName: 'link',
            rel: 'icon',
            href: '/img/logo.png',
          },
          {
            tagName: 'link',
            rel: 'manifest',
            href: '/manifest.json',
          },
          {
            tagName: 'meta',
            name: 'theme-color',
            content: 'rgb(51 139 255)',
          },
        ],
      },
    ],
  ],
  stylesheets: [],
  i18n: {
    defaultLocale: 'zh-CN',
    locales: ['zh-CN'],
    // localeConfigs: {
    //   en: {
    //     htmlLang: 'en-GB',
    //   },
    // },
  },
}

module.exports = config
