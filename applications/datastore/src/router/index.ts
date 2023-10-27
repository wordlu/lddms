import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import storage from '../views/storage.vue'
import objects from '../views/objects.vue'
import buckets from '../views/buckets.vue'
import tags from '../views/tags.vue'

const routes: Array<RouteRecordRaw> = [
  {
    path:'/datastore',
    name:'datastore',
    children:[
      {
        path: 'storage',
        name: 'storage',
        component:storage
      },
      {
        path: 'storage/buckets/:id',
        name: 'buckets',
        component: buckets
      },
      {
        path: 'storage/buckets/:id/:objectId',
        name: 'objects',
        component: objects
      },
      {
        path: 'storage/buckets/:id/:objectId/:name',
        name: 'tags',
        component: tags
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
