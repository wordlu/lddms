import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { store } from './store'
import i18n from '@/locales'
// import "./styles/element/index.scss";
import 'element-plus/dist/index.css'
// import "./styles/element/index.scss";
import '@/assets/icons'
import './style.css'
async function init() {
  const app = createApp(App)
  app.use(router)
  app.use(store)
  await i18n(app)
  app.mount('#app')
}

init()
