import { createRouter, createWebHistory } from 'vue-router'
import DeviceRoutes from './devices'
export const Layout = () => import('@/views/Layout.vue')

const routes = [
  {
    name: 'root',
    path: '/',
    component: Layout,
    redirect: '/index',
    meta: {
      // title: t('common.title'),
    },
    children: [
      {
        name: 'index',
        path: '/index',
        component: () => import('@/views/Index.vue'),
      },
      {
        // 图像可视化页面
        name: 'visualization',
        path: '/visualization',
        component: () => import('@/views/Visualization.vue'),
      },
      {
        // 系统管理首页
        name: 'system_manage',
        path: '/system_manage',
        component: () => import('@/views/SystemManage.vue'),
      },
      {
        // 关于本机页面
        name: 'aboutnative',
        path: '/aboutnative',
        component: () => import('@/views/AboutNative.vue'),
      },
      ...DeviceRoutes,
      {
        // 标签配置页面
        name: 'tag_index',
        path: '/tag_index',
        component: () => import('@/views/TagIndex.vue'),
      },
      // {
      //   // 自动打标策略配置页面
      //   name: 'tag_auto',
      //   path: '/tag_auto',
      //   component: () => import('@/views/TagAutoConfig.vue'),
      // },
      {
        // 系统信息页面
        name: 'system_info',
        path: '/system_info',
        component: () => import('@/views/SystemInfo.vue'),
      },
    ],
  },
  {
    name: 'agreement',
    path: '/agreement',
    component: () => import('@/views/Agreement.vue'),
  },
  {
    // 设备注册页 - 配置模板预览页面
    path: '/template_preview',
    name: 'template_preview',
    component: () => import('@/views/devices/register/Preview.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.VITE_PUBLIC_PATH),
  routes,
})

router.beforeEach((to, from, next) => {
  if (to.meta.title) {
    document.title = String(to.meta.title)
  }
  next()
})

export default router
