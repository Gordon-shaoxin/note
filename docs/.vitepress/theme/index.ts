import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import TechHome from './components/TechHome.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('TechHome', TechHome)
  }
} satisfies Theme
