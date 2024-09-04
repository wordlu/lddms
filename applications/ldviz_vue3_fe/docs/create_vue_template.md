# 创建 vue 模板工程

**本文档不再更新, 关于如何创建模板请参考对应的模板仓库.**

随着开发人员的增加, 为了保证代码质量, 需要统一团队内的代码风格, 进行一些基本的代码检查以及对常用的依赖库进行规范. 这里我们前端开发时统一约定使用 vue3 作为开发框架, 并进行以下统一配置:

- 使用 vite 作为构建工具.
- 使用 typescript 作为编程语言.
- 使用 element-pluse 作为 UI 框架.
- 使用 pinia 作为全局状态管理.
- 使用 vue-router 作为路由管理.
- 使用 vue-i18n 作为国际化语言处理工具.
- 使用 eslint 作为代码检查工具.
- 使用 prettier 作为代码格式化工具.
- 使用 tailwindcss 作为 CSS 的补充.
- 使用 iconfiy 作为图标补充集.
- 对一些常用路径进行别名定义.
- 使用 stylelint 作为样式检查工具.

下面我们将逐步介绍如何搭建这样一个基础工程模板.

## 创建基础模板

首先执行 [vite](https://vitejs.dev/guide/#trying-vite-online) 官方教程使用 `yarn create vite my-vue-app --template vue-ts` 命令. 创建一个名为 `my-vue-app` 的项目. 然后根据提示执行以下命令尝试安装依赖并启动项目:

```shell
cd my-vue-app
yarn
yarn dev
```

确定能够正常启动, 就可以使用 `ctrl + c` 关闭服务了.

## 安装 prettier 并配置默认文件

执行 `yarn add -D prettier` 安装 prettier. 然后在根目录下创建 `.prettierrc.cjs` 文件写入以下内容:

```js
module.exports = {
  semi: false,
  singleQuote: true,
  trailingComma: 'es5',
}
```

创建 `.prettierignore` 文件写入以下内容:

```ini
# Ignore artifacts:
dist
coverage

```

编辑 `package.json` 文件在其中的 `scripts` 字段添加 `"format": "prettier --write ."` 该命令能够帮助我们自动化格式化代码. 目前为止, `scripts` 包含命令如下:

```json
"scripts": {
    "dev": "vite",
    "build": "vue-tsc --noEmit && vite build",
    "preview": "vite preview",
    "format": "prettier --write .",
}
```

我们可以将 `src/style.css` 文件中的内容格式打乱, 然后执行 `yarn format` 命令观察是否能够自动的将我们的代码格式化完毕. 确认无误后即可进行后续配置.本小节内容参考自 [Creating vite vue ts template: Install prettier](https://dev.to/imomaliev/install-prettier-5425)

关于 prettier 的更多安装, 配置, 忽略文件的设置可以参考 [prettier 官方教程](https://prettier.io/docs/en/configuration.html).

## 安装 eslint 并配置默认文件

执行 `yarn add -D eslint typescript @typescript-eslint/parser @typescript-eslint/eslint-plugin`. 然后在根目录下创建 `.eslintrc.cjs` 文件写入以下内容:

```js
module.exports = {
  env: {
    browser: true,
    es2021: true,
    node: true,
  },
  root: true,
  parser: '@typescript-eslint/parser',
  plugins: ['@typescript-eslint'],
  extends: ['eslint:recommended', 'plugin:@typescript-eslint/recommended'],
}
```

创建 `.eslintignore` 文件写入以下内容:

```ini
# don't ever lint node_modules
node_modules
# don't lint build output (make sure it's set to your correct build folder name)
dist
# don't lint nyc coverage output
coverage

```

编辑 `package.json` 文件在其中的 `scripts` 字段添加 `"lint:ts": "eslint . --ext .js,.jsx,.ts,.tsx"` 该命令能够帮助我们检查 ts, js 代码中的问题. 目前为止, `scripts` 包含命令如下:

```json
"scripts": {
    "dev": "vite",
    "build": "vue-tsc --noEmit && vite build",
    "preview": "vite preview",
    "format": "prettier --write .",
    "lint:jsts": "eslint . --ext .js,.jsx,.ts,.tsx"
}
```

然后执行 `yarn lint:jsts` 命令观察是否能够检查到我们代码中的错误. 如果正确运行的话此时会检测到 `src/vite-env.d.ts` 中出现错误. 此时我们可以选择禁止 eslint 检查该行, 也可以修改代码满足 eslint 的规则要求. 如果禁止 eslint 检查的话, 将内容修改如下:

```ts
/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  // eslint-disable-next-line @typescript-eslint/ban-types
  const component: DefineComponent<{}, {}, any>
  export default component
}
```

如果修改代码满足 eslint 的规则要求的话, 根据规则提示修改代码如下即可:

```ts
/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<Record<string, unknown>, Record<string, unknown>, unknown>
  export default component
}
```

本小节内容参考自 [Creating vite vue ts template: Install eslint](https://dev.to/imomaliev/install-eslint-2m24)

关于 eslint 的更多安装, 配置, 忽略文件的设置可以参考 [eslint 官方教程](https://eslint.org/docs/latest/user-guide/getting-started).

其他参考资料:

- [Project Set-up: Vite + Vue 3 + Linter + Tailwind CSS](https://vicong.medium.com/project-set-up-vite-vue-3-linter-tailwind-css-413aa53c01eb).
- [Build a Vue 3 + TypeScript dev environment with Vite](https://lobotuerto.com/notes/build-a-vue3-typescript-dev-environment-with-vite).

## 解决 eslint 和 prettier 的冲突

执行 `yarn add -D eslint-config-prettier`. 然后修改 `.eslintrc.cjs` 在 `extends` 字段的最后添加 `prettier`, 为了保证 `prettier` 总是能够最后处理冲突, 必须保证 `prettier` 字段在 `extends` 的最后. 修改后的 `extends` 字段如下:

```js
extends: [
  'eslint:recommended',
  'plugin:@typescript-eslint/recommended',
  'plugin:vue/vue3-recommended',
  'prettier',
]
```

重新执行 `yarn lint:jsts` 命令观察是否能够检查到我们代码中的错误. 本小节内容参考自 [Creating vite vue ts template: Make eslint and prettier play nice together](https://dev.to/imomaliev/make-eslint-and-prettier-play-nice-together-38ab).

## 使 eslint 能够对 vue 文件进行检查

之前配置的 eslint 只能对 js, ts 文件进行检查. 接下来需要使 eslint 能够对 vue 文件也进行检查. 执行 `yarn add -D eslint-plugin-vue vue-eslint-parser`, 然后修改 `eslintrc.cjs` 文件中的 `parser, extends` 字段并添加 `parserOptions` 字段. 修改后的文件内容如下:

```js
module.exports = {
  env: {
    browser: true,
    es2021: true,
    node: true,
  },
  root: true,
  parser: 'vue-eslint-parser',
  parserOptions: {
    parser: '@typescript-eslint/parser',
  },
  plugins: ['@typescript-eslint'],
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:vue/vue3-recommended',
    'prettier',
  ],
}
```

同样修改 `package.json` 文件中 `scripts` 字段中的 `lint:jsts` 内容为 `"lint": "eslint . --ext .js,.jsx,.ts,.tsx,.vue"`. 修改后的 `scripts` 字段为:

```json
"scripts": {
    "dev": "vite",
    "build": "vue-tsc --noEmit && vite build",
    "preview": "vite preview",
    "format": "prettier --write .",
    "lint:jsts": "eslint . --ext .js,.jsx,.ts,.tsx,.vue"
},
```

再次执行 `yarn lint:jsts` 可以发现此时也可以对 vue 文件进行检查了.

本小节内容参考自 [Creating vite vue ts template: Eslint and vue](https://dev.to/imomaliev/eslint-and-vue-457a).

## 添加 tailwindcss

tailwindcss 的安装配置只需要根据 [tailwindcss 官方教程](https://tailwindcss.com/docs/guides/vite) 操作即可. 执行 `yarn add -D tailwindcss postcss autoprefixer`. 然后在根目录下创建 `tailwind.config.cjs` 添加如下内容:

```js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

修改 `src/style.css` 中的内容为:

```CSS
@tailwind base;
@tailwind components;
@tailwind utilities;

```

使用 `yarn dev` 启动项目, 此时可以发现项目样式已经被格式化了且可以正常使用 `tailwindcss` 相关语法. 为了方便进行代码编写也可以根据官方提示安装一些 vscode 插件, 这部分内容参考官方教程即可.

## 安装 stylelint 并配置默认文件

执行 `yarn add -D stylelint stylelint-config-standard stylelint-config-prettier stylelint-config-recommended-vue postcss-html` 然后在根目录下创建 `stylelint.config.cjs` 文件并添加以下内容:

```js
module.exports = {
  extends: [
    'stylelint-config-standard',
    'stylelint-config-recommended-vue',
    'stylelint-config-prettier',
  ],
  rules: {
    'at-rule-no-unknown': [
      true,
      {
        ignoreAtRules: ['extends', 'tailwind', 'layer'],
      },
    ],
    'block-no-empty': null,
  },
}
```

编辑 `package.json` 文件在其中的 `scripts` 字段添加 `"lint:style": "stylelint src/**/*.{css,scss,vue}"` 该命令能够帮助我们检查样式中的问题. 目前为止, `scripts` 包含命令如下:

```json
"scripts": {
  "dev": "vite",
  "build": "vue-tsc --noEmit && vite build",
  "preview": "vite preview",
  "format": "prettier --write .",
  "lint:jsts": "eslint . --ext .js,.jsx,.ts,.tsx,.vue",
  "lint:style": "stylelint src/**/*.{css,scss,vue}"
}
```

执行 `yarn lint:style` 命令即可发现可以正常对样式文件进行检查了. 本小节内容参考自 [Build a Vue3 + TypeScript dev environment with Vite](https://lobotuerto.com/notes/build-a-vue3-typescript-dev-environment-with-vite#stylelint) 以及 [Project Set-up: Vite + Vue 3 + Linter + Tailwind CSS](https://vicong.medium.com/project-set-up-vite-vue-3-linter-tailwind-css-413aa53c01eb)

## 常用路径别名定义

执行 `yarn add -D @types/node`. 一般我们会给一些常用的根目录起一个别名, 如 `src` 文件夹用 `@` 代替. 修改根目录下的 `vite.config.ts` 内容如下:

```ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  plugins: [vue()],
})
```

修改根目录下 `tsconfig.json` 中的 `compilerOptions` 字段添加 `baseUrl, paths` 字段内容如下:

```json
{
  "compilerOptions": {
    //...
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
  // ...
}
```

修改完毕之后我们可以将所有相对于 `src` 目录的引用改为 `@` 并使用 `yarn dev` 验证项目是否能够正常运行.如将 `src/main.ts` 中的内容修改如下:

```ts
import { createApp } from 'vue'
import '@/style.css'
import App from '@/App.vue'

createApp(App).mount('#app')
```

本小节内容参考自 [Building a Vue3 Typescript Environment with Vite](https://miyauchi.dev/posts/vite-vue3-typescript/).

## 添加 typescript 静态检查

编辑 `package.json` 文件在其中的 `scripts` 字段添加 `"tscheck": "vue-tsc --noEmit"` 该命令能够帮助我们检查 typescript 中的问题. 通过执行 `yarn tscheck` 即可进行检查.

本小节内容参考自 [Building a Vue3 Typescript Environment with Vite](https://miyauchi.dev/posts/vite-vue3-typescript/).

## 使用 iconify 图标

iconify 的使用直接参考 [官方教程](https://icon-sets.iconify.design/) 即可. 一种简单的离线图标使用方法是: 直接在线搜索想要的图标, 如 `home` 然后选择一个合适的图标, 在下方选择 `vue, vue3(offline)` 即可看到使用该图标的步骤. 如果使用组合式 API 则和官方的示例略有不同. 比如使用 ant-desing 中的 home 图标方法如下:

首先执行 `yarn add -D @iconify/vue @iconify-icons/ant-design`. 然后修改 `src/App.vue` 内容如下来使用 home 图标:

```vue
<script setup lang="ts">
// This starter template is using Vue 3 <script setup> SFCs
// Check out https://vuejs.org/api/sfc-script-setup.html#script-setup
import HelloWorld from './components/HelloWorld.vue'
import { Icon } from '@iconify/vue'
import homeOutlined from '@iconify-icons/ant-design/home-outlined'
</script>

<template>
  <div>
    <a href="https://vitejs.dev" target="_blank">
      <img src="/vite.svg" class="logo" alt="Vite logo" />
    </a>
    <a href="https://vuejs.org/" target="_blank">
      <img src="./assets/vue.svg" class="logo vue" alt="Vue logo" />
    </a>

    <Icon :icon="homeOutlined"></Icon>
  </div>
  <HelloWorld msg="Vite + Vue" />
</template>

<style scoped>
// ...
</style>
```

这里建议使用离线的图标, 这样用户即使没有网络也可以正确显示图标.

## 使用 element-pluse

element pluse 的安装直接参考 [element pluse 官方教程](https://element-plus.org/zh-CN/guide/installation.html) 即可. 执行 `yarn add element-plus` 即可安装. 为了能够实现按需加载, 需要额外安装 `yarn add -D unplugin-vue-components unplugin-auto-import`. 然后修改根目录下的 `vite.config.ts` 内容如下:

```ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'

// https://vitejs.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  plugins: [
    vue(),
    AutoImport({
      resolvers: [ElementPlusResolver()],
    }),
    Components({
      resolvers: [ElementPlusResolver()],
    }),
  ],
})
```

然后修改 `src/App.vue` 中的内容如下, 使用一个日期选择控件看是否能够正常使用:

```Vue
<script setup lang="ts">
// This starter template is using Vue 3 <script setup> SFCs
// Check out https://vuejs.org/api/sfc-script-setup.html#script-setup
import HelloWorld from './components/HelloWorld.vue'
import { Icon } from '@iconify/vue'
import homeOutlined from '@iconify-icons/ant-design/home-outlined'
import { ElConfigProvider } from 'element-plus'
import zhCn from 'element-plus/lib/locale/lang/zh-cn'
import { ref } from 'vue'

const value = ref('')

</script>

<template>
  <el-config-provider :locale="zhCn">
    <div>
      <a href="https://vitejs.dev" target="_blank">
        <img src="/vite.svg" class="logo" alt="Vite logo" />
      </a>
      <a href="https://vuejs.org/" target="_blank">
        <img src="./assets/vue.svg" class="logo vue" alt="Vue logo" />
      </a>

      <Icon :icon="homeOutlined"></Icon>
    </div>
    <HelloWorld msg="Vite + Vue" />

    <el-date-picker v-model="value" type="datetime" placeholder="Select date and time" />

    <h1 class="text-3xl font-bold underline">
      Hello world!
    </h1>
  </el-config-provider>
</template>

<style scoped>
</style>

```

默认 element plus 使用的是英语, 这里我们通过 `ElConfigProvider` 控件将其变成了中文.

## 使用 vue-router

并不是每一个项目都一定要使用到路由, 但是强烈建议即使你只需要包含一个页面也使用路由. 这样方便进行扩展. 路由的使用可以直接参考 [vue-router 官方教程](https://router.vuejs.org/installation.html). 不过由于我们使用的是 typescript 加组合式 API 的方式官方教程中的相关代码还需要对应的修改一下. 执行 `yarn add vue-router` 进行安装. 为了演示路由的切换, 创建
`src/components/AboutPage.vue` 组件, 组件的内容随便写一些内容即可. 对应的将 `src/components/HelloWorld.vue` 中 `msg` 属性的定义删除或者将该组件也变成一个简单的组件方便进行演示.

添加 `src/router/index.ts` 文件并在其中填入以下内容:

```ts
import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    name: 'helloWorld',
    path: '/hello-world',
    component: () => import('@/components/HelloWorld.vue'),
  },
  {
    name: 'aboutPage',
    path: '/about',
    component: () => import('@/components/AboutPage.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
```

在 `src/main.ts` 中挂载路由, 代码如下:

```ts
import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'

const app = createApp(App)
app.use(router)
app.mount('#app')
```

最后在 `src/App.vue` 中使用路由即可:

```Vue
<script setup lang="ts">
// This starter template is using Vue 3 <script setup> SFCs
// Check out https://vuejs.org/api/sfc-script-setup.html#script-setup
import HelloWorld from './components/HelloWorld.vue'
import { Icon } from '@iconify/vue'
import homeOutlined from '@iconify-icons/ant-design/home-outlined'
import { ElConfigProvider } from 'element-plus'
import zhCn from 'element-plus/lib/locale/lang/zh-cn'
import { ref } from 'vue'

const value = ref('')

</script>

<template>
  <el-config-provider :locale="zhCn">
    <div>
      <a href="https://vitejs.dev" target="_blank">
        <img src="/vite.svg" class="logo" alt="Vite logo" />
      </a>
      <a href="https://vuejs.org/" target="_blank">
        <img src="./assets/vue.svg" class="logo vue" alt="Vue logo" />
      </a>

    </div>
    <Icon :icon="homeOutlined"></Icon>
    <HelloWorld/>

    <el-date-picker v-model="value" type="datetime" placeholder="Select date and time" />

    <h1 class="text-3xl font-bold underline">
      Hello world!
    </h1>

    <router-link to="/hello-world">hello world</router-link>
    <router-link to="/about">about</router-link>
    <router-view></router-view>
  </el-config-provider>
</template>

<style scoped>
</style>

```

本小节代码主要参考自 [Build a Vue 3 + TypeScript dev environment with Vite](https://lobotuerto.com/notes/build-a-vue3-typescript-dev-environment-with-vite#vue-router).

## 使用 pinia

pinia 是 vuex 的替代品作为 typescript + vue3 中的状态管理模块. 执行 `yarn add pinia` 进行安装. 然后创建 `src/store` 目录, 目录结构如下:

```ts
;src |
  -store |
  -index.ts | // 引入定义
  -modules | // 放置各个状态
  -status.ts | // 示例状态
  -types | // 放置各个状态的类型声明
  -status.ts // 示例状态类型声明
```

`src/store/index.ts` 中的内容如下:

```ts
import { createPinia } from 'pinia'

export const store = createPinia()
```

`src/store/types/status.ts` 中的内容如下:

```ts
export interface Status {
  msg: string
}
```

`src/store/modules/status.ts` 中的内容如下:

```ts
import { defineStore } from 'pinia'
import { store } from '@/store'
import { Status } from '@/store/types/status'

export const useStatusStore = defineStore('status', {
  state: (): Status => ({
    msg: 'hello',
  }),
  getters: {},
  actions: {},
})

// Need to be used outside the setup
export function useStatusStoreWithout() {
  return useStatusStore(store)
}
```

最后修改 `src/App.vue` 内容如下来验证 pinia 的使用.

```vue
<script setup lang="ts">
// ...

const statusStore = useStatusStore()
</script>

<template>
  <el-config-provider :locale="zhCn">
    <!-- ... -->
    <div>{{ statusStore.msg }}</div>
  </el-config-provider>
</template>

<style scoped></style>
```

## 使用 vue-i18n

执行 `yarn add vue-i18n` 进行安装. 然后创建 `src/i18n` 目录, 目录结构如下:

```ts
;src |
  -locals |
  -index.ts | // 创建 i18n
  -langs | // 包含各个语言的翻译
  (-zh - CN) | // 包含中文翻译
  -common.ts | // 以命名空间命名的翻译文件(中文)
  -en | // 包含英文翻译
  -common.ts | // 以命名空间命名的翻译文件(英文)
  -index.ts // 导出各个语言的翻译
```

`src/locales/index.ts` 中的内容如下:

```ts
import { App } from 'vue'
import { createI18n } from 'vue-i18n'
import messages from './langs'

export const i18n = createI18n({
  locale: localStorage.getItem('lang') || 'zh-CN',
  messages,
  fallbackLocale: 'en',
  legacy: false, // you must set `false`, to use Composition API
})

export default function (app: App) {
  app.use(i18n)
}
```

`src/locales/langs/index.ts` 中的内容如下:

```ts
import cnCommon from './zh-CN/common'
import enCommon from './en/common'

export default {
  'zh-CN': {
    common: cnCommon,
  },
  en: {
    common: enCommon,
  },
}
```

`src/locales/langs/zh-CN/common.ts` 中的内容如下:

```ts
export default {
  hello: '你好',
}
```

`src/locales/langs/en/common.ts` 中的内容如下:

```ts
export default {
  hello: 'hello',
}
```

修改 `src/main.ts` 中的内容如下:

```ts
import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'
import { store } from './store'
import i18n from '@/i18n'

const app = createApp(App)
app.use(router)
app.use(store)
app.use(i18n)
app.mount('#app')
```

最后可以在 `src/App.vue` 中添加如下代码验证是否能够正确使用.

```vue
<script setup lang="ts">
import { useI18n } from 'vue-i18n'
// ...

const { t } = useI18n()
console.log(t('common.hello'))
</script>

<template>
  <!-- ... -->
  <div>{{ $t('common.hello') }}</div>
</template>
```

如果需要显示英文, 建立一个键为 `lang` 的 localStorage 并将其值改为 `en` 即可. 如果你使用了 vscode 的 [i18n-ally](https://github.com/lokalise/i18n-ally) 插件. 可以使用以下配置使其能够识别翻译文件(settings.json):

```json
{
  // ...
  "i18n-ally.localesPaths": ["src/locales/langs"],
  "i18n-ally.keystyle": "nested",
  "i18n-ally.sortKeys": true,
  "i18n-ally.namespace": true,
  "i18n-ally.pathMatcher": "{locale}/{namespaces}.{ext}",
  "i18n-ally.enabledParsers": ["ts", "json"],
  "i18n-ally.sourceLanguage": "en",
  "i18n-ally.displayLanguage": "zh-CN",
  "i18n-ally.enabledFrameworks": ["vue", "react"]
}
```

关于 i18n 的使用还有一些需要优化的地方, 比如使用 `vite` 的 `const modules = import.meta.globEager('./zh-CN/**/*.ts');` 自动读取所有的翻译文件. 以及不直接读取所有语言的翻译文件而是在进行语言切换的时候按需读取. 这些内容后续再进行补充完善.
