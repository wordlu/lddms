import { loadEnv } from 'vite'
import path from 'path'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import vueI18n from '@intlify/vite-plugin-vue-i18n'

import qiankun from 'vite-plugin-qiankun'
const packageName = require('./package.json').name;
const useDevMode = true

// https://vitejs.dev/config/
export default ({ command, mode }: any): any => {
  if (!command) return
  const root = process.cwd()
  const env = loadEnv(mode, root)
  return {
    // base: env.VITE_PUBLIC_PATH,
    base: `/apps/ldvizfe`,
    resolve: {
      alias: {
        '@': resolve(__dirname, './src'),
      },
    },
    server: {
      host: '0.0.0.0',
      port: 5273,
    },
    css: {
      // css 预处理器
      preprocessorOptions: {
        // 引入 var.scss, 最后别忘了加上 ;
        scss: {
          additionalData: '@import "@/assets/styles/global.scss";',
        },
      },
      // postcss: {
      //   plugins: [
      //     {
      //       // 删除 warning: @charset. https://www.jianshu.com/p/a45f48448be9
      //       postcssPlugin: 'internal:charset-removal',
      //       AtRule: {
      //         charset: (atRule) => {
      //           if (atRule.name === 'charset') {
      //             atRule.remove();
      //           }
      //         }
      //       }
      //     }
      //   ]
      // },
    },
    plugins: [
      vue(),
      qiankun('ldvizfe', {useDevMode}),
      AutoImport({
        resolvers: [ElementPlusResolver()],
      }),
      Components({
        resolvers: [ElementPlusResolver()],
      }),
      /**
       * 解决开发模式下vue-i18n的警告:影响打包时tree-shake的优化
       * 参考https://github.com/intlify/vue-i18n-next/issues/810
       */
      vueI18n({
        // if you want to use Vue I18n Legacy API, you need to set `compositionOnly: false`
        // compositionOnly: false,
        // you need to set i18n resource including paths !
        include: path.resolve(__dirname, './path/to/src/locales/**'),
      }),
    ],
    output: {
      library: `${packageName}`,
      libraryTarget: 'umd', // 把微应用打包成 umd 库格式
      // jsonpFunction: `webpackJsonp_${packageName}`,
      chunkLoadingGlobal: `webpackJsonp_${packageName}`
    },
    build: {
      // target: 'es2020',
      target: ['edge90', 'chrome90', 'firefox90', 'safari15'],
      outDir: 'ld_viz',
    },
  }
}
