import { createApp } from 'vue'
import App from './App.vue'
import routers from './router'
import store from '@/store'
import '@/icons'  // 导入图标资源
import SvgIcon from '@/components/SvgIcon/index.vue'// svg component
import ElementPlus from 'element-plus'
import '@/styles/element.scss'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
import i18n from '@/lang';

import * as ElementPlusIconsVue from '@element-plus/icons-vue'


let instance = null
let router = null
function render(props) {
  const { dmsApi } = props
  router = routers
  instance = createApp(App).component('svg-icon', SvgIcon).use(store).use(router).use(i18n).use(ElementPlus, { locale: zhCn })
  for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
    instance.component(key, component)
  }
  instance.config.globalProperties.$api = dmsApi
  instance.mount('#project')
}

if (window.__POWERED_BY_QIANKUN__) { // 动态添加publicPath
  __webpack_public_path__ = window.__INJECTED_PUBLIC_PATH_BY_QIANKUN__;
}

export async function bootstrap(props) {
  console.log('[vue] vue app bootstraped');
};

// to do
export async function mount(props) {
  props.onGlobalStateChange((state, prev) => {
    i18n.global.locale.value = state.lang
  });
  render(props)
}

export async function unmount(props) {
  instance.unmount()
  instance=null;
  router=null;
}

export async function update(props) {
  render(props);
}
