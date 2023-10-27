import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'

const routes: Array<RouteRecordRaw> = [
  // {
  //   path: '/',
  //   redirect:'/datastore/storage'
  // },
  {
    path:'/datastore',
    name:'datastore',
    children:[
      {
        path: 'storage',
        name: 'storage',
        component: () => import('../views/storage.vue')
      },
      {
        path: 'storage/buckets/:id',
        name: 'buckets',
        component: () => import('../views/buckets.vue')
      },
      {
        path: 'storage/buckets/:id/:objectId',
        name: 'objects',
        component: () => import('../views/objects.vue')
      },
      {
        path: 'storage/buckets/:id/:objectId/:name',
        name: 'tags',
        component: () => import('../views/tags.vue')
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
