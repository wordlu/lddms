import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'
import { store } from './store'
import i18n from '@/locales'
import 'element-plus/dist/index.css'
import '@/assets/icons'
async function init() {
  const app = createApp(App)
  app.use(router)
  app.use(store)
  await i18n(app)
  app.mount('#app')
}

init()
