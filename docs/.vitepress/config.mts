import { defineConfig } from 'vitepress'
import { withSidebar } from 'vitepress-sidebar'

const vitePressOptions = {
  title: '我的个人知识库',
  description: '个人笔记与文档站',
  lang: 'zh-CN',
  // 如果后续部署到非根路径的 GitHub 仓库（如 username.github.io/my-notes/），
  // 请取消下面这行的注释并改为你的仓库名：
  base: '/note/',
  ignoreDeadLinks: true,
  themeConfig: {
    // 顶部导航栏
    nav: [
      { text: '首页', link: '/' },
      { text: '学习笔记', link: '/学习笔记/', activeMatch: '/学习笔记/' },
      { text: '随笔', link: '/随笔/', activeMatch: '/随笔/' }
    ],
    // 开启本地全文搜索
    search: {
      provider: 'local'
    },
    outline: {
      label: '本页目录'
    }
  }
}

const vitePressSidebarOptions = {
  documentRootPath: '/docs',       // 扫描 docs 目录
  collapsed: true,                 // 默认折叠文件夹，可点击展开
  collapseDepth: 2,                // 展开层级
  useTitleFromFileHeading: true,   // 优先读取文章内的 # 一级标题作为目录名
  useFolderLinkFromIndexFile: true, // 点击文件夹标题可跳转到目录下的 index.md
  hyphenToSpace: true              // 文件名中的连字符自动转为空格
}

export default defineConfig(withSidebar(vitePressOptions, vitePressSidebarOptions))