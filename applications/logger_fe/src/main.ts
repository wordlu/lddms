import { createApp } from 'vue'
import 'element-plus/dist/index.css'
import './style.scss'
import App from './App.vue'
import router from './router'
import { store } from './store'
import i18n from '@/locales'
import '@/assets/icons'
// import '@/mock'

async function init() {
  const app = createApp(App)
  await i18n(app)
  app.use(router)
  app.use(store)
  app.mount('#app')
}

init()
