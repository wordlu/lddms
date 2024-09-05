import { App } from 'vue'
import type { I18n, I18nOptions } from 'vue-i18n'
import { createI18n } from 'vue-i18n'

async function createI18nOptions(): Promise<I18nOptions> {
  const locale = localStorage.getItem('lang') || 'zh-CN' // 获取本地语言类型
  const defaultLocal = await import(`./langs/${locale}.ts`) // 加载语言入口文件
  const message = defaultLocal.default ?? {} // 获取翻译包内容

  return {
    locale,
    messages: {
      [locale]: message,
    },
    fallbackLocale: 'en',
    legacy: false, // you must set `false`, to use Composition API
  }
}

export let i18nWithout: any = {}

export default async function (app: App) {
  const options = await createI18nOptions()
  const i18n = createI18n(options) as I18n
  i18nWithout = i18n
  app.use(i18n)
}
