/*
 * @Author: XJN
 * @Date: 2023-07-02 09:37:16
 * @LastEditors: xiaojunnanya
 * @LastEditTime: 2024-01-04 10:31:08
 * @FilePath: \blog\data\project.ts
 * @Description:
 * @前端实习生：鲸落:
 */
export const projects: Project[] = [
  {
    title: '精灵开发低代码平台',
    description: '低代码产品',
    preview: 'https://img.xiaojunnan.cn/whaledev.png',
    website: 'http://whaledev.xiaojunnan.cn/',
    source: 'https://github.com/xiaojunnanya',
    tags: ['opensource', 'personal', 'fullstack'],
    type: '开源贡献',
  },
  {
    title: '鲸落',
    description: '基于 Docusaurus 静态网站生成器实现个人博客',
    preview: 'https://img.xiaojunnan.cn/blog.png',
    website: 'http://www.xiaojunnan.cn/',
    source: 'https://github.com/xiaojunnanya/blog',
    tags: ['personal', 'opensource'],
    type: '博客',
  },
  {
    title: '鲸落',
    description: 'Hexo + Github搭建个人静态博客',
    preview: 'https://img.xiaojunnan.cn/hexoGithub.png',
    website: 'https://xiaojunnanya.github.io/',
    source: 'https://github.com/xiaojunnanya/xiaojunnanya.github.io',
    tags: ['opensource', 'personal'],
    type: '博客',
  },
  {
    title: '精灵开发低代码平台',
    description: '低代码产品',
    preview: 'https://img.xiaojunnan.cn/whaledev.png',
    website: 'http://whaledev.xiaojunnan.cn/',
    source: 'https://github.com/xiaojunnanya',
    tags: ['opensource', 'personal', 'fullstack'],
    type: '个人项目',
  },
  {
    title: '实时聊天前端',
    description: '基于React的实时聊天前端部分',
    preview: 'https://img.xiaojunnan.cn/chatFrontEnd.png',
    website: 'https://github.com/xiaojunnanya/chat-frontEnd',
    source: 'https://github.com/xiaojunnanya/chat-frontEnd',
    tags: ['opensource', 'personal', 'fullstack'],
    type: '个人项目',
  },
  {
    title: '实时聊天后端',
    description: '基于Node/Express的实时聊天后端部分',
    preview: 'https://img.xiaojunnan.cn/null.png',
    website: 'https://github.com/xiaojunnanya/chat-backEnd',
    source: 'https://github.com/xiaojunnanya/chat-backEnd',
    tags: ['opensource', 'personal', 'fullstack'],
    type: '个人项目',
  },
  {
    title: '网易云音乐',
    description: '基于TS+React实现网易云音乐部分内容',
    preview: 'https://img.xiaojunnan.cn/wyyyy.png',
    website: 'https://github.com/xiaojunnanya/cloud_music',
    source: 'https://github.com/xiaojunnanya/cloud_music',
    tags: ['opensource', 'personal', 'frontend'],
    type: '个人项目',
  },
  {
    title: 'Easy云盘',
    description: '网盘项目',
    preview: 'https://img.xiaojunnan.cn/easy.png',
    website: 'https://github.com/xiaojunnanya/easy_pan',
    source: 'https://github.com/xiaojunnanya/easy_pan',
    tags: ['opensource', 'personal', 'frontend'],
    type: '个人项目',
  },
  {
    title: '仿爱彼迎页面',
    description: '初学React仿爱彼迎页面',
    preview: 'https://img.xiaojunnan.cn/airbnbReact.png',
    website: 'https://github.com/xiaojunnanya/airbnbReact',
    source: 'https://github.com/xiaojunnanya/airbnbReact',
    tags: ['opensource', 'personal', 'frontend'],
    type: '个人项目',
  },
  {
    title: 'whale-design',
    description: '个人组件库',
    preview: 'https://img.xiaojunnan.cn/whale-design.png',
    website: 'https://github.com/xiaojunnanya/whale-design',
    source: 'https://github.com/xiaojunnanya/whale-design',
    tags: ['opensource', 'personal', 'frontend'],
    type: '个人项目',
  },
]

export type Tag = {
  label: string
  description: string
  color: string
}

// tags的类型
export type TagType = 'opensource' | 'personal' | 'fullstack' | 'frontend'

// 项目分类
export type ProjectType = '博客' | '个人项目' | '开源贡献'

export type Project = {
  title: string
  description: string
  preview?: any
  website: string
  source?: string | null
  tags: TagType[]
  type: ProjectType
}

export const Tags: Record<TagType, Tag> = {
  opensource: {
    label: '开源',
    description: '开源项目',
    color: '#39ca30',
  },
  personal: {
    label: '个人',
    description: '个人项目',
    color: '#12affa',
  },
  fullstack: {
    label: '全栈',
    description: '全栈项目',
    color: '#a44fb7',
  },
  frontend: {
    label: '前端',
    description: '前端项目',
    color: '#df9b24',
  },
}

export const TagList = Object.keys(Tags) as TagType[]

export const groupByProjects = projects.reduce((group, project) => {
  const { type } = project
  group[type] = group[type] ?? []
  group[type].push(project)
  return group
}, {} as Record<ProjectType, Project[]>)
