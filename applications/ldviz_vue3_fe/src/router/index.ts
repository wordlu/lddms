import { createRouter, createWebHistory } from 'vue-router'
import mainlayout from '../layout/Component.vue'
import indexPage from '@/views/Index.vue'

const routes = [
  {
    path: '/ldvizfe',
    component: mainlayout,
    children: [{
      name: 'home',
      path: 'home',
      alias: '/home',
      component: indexPage,
    },],
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.VITE_PUBLIC_PATH),
  routes,
})

export default router
