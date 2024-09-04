import { loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'

// https://vitejs.dev/config/
export default ({ command, mode }: any): any => {
  if (!command) return
  const root = process.cwd()
  const env = loadEnv(mode, root)
  return {
    base: env.VITE_PUBLIC_PATH,
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src'),
      },
    },
    css: {
      // css 预处理器
      preprocessorOptions: {
        // 引入 全局.scss, 最后别忘了加上 ;
        scss: {
          additionalData: `@use "@/styles/element/index.scss" as *;`,
          // additionalData: '@import "@/styles/element/index.scss";',
        },
      },
    },
    plugins: [
      vue(),
      AutoImport({
        resolvers: [ElementPlusResolver({ importStyle: 'sass' })],
      }),
      Components({
        resolvers: [ElementPlusResolver({ importStyle: 'sass' })],
      }),
      // ElementPlus({
      // useSource: true,
      // }),
    ],
    build: {
      target: 'es2020',
      outDir: 'ld_logger_fe', // 根据项目实际情况进行配置
      sourcemap: true,
    },
    server: {
      host: '0.0.0.0',
      port: 8686,
      proxy: {
        '/api': {
          target: 'http://10.86.24.56:8100',
          ws: true,
          changeOrigin: true,
        },
        '/ws': {
          target: 'ws://10.86.24.56:8100',
          ws: true,
          changeOrigin: true,
        },
      },
    },
  }
}
