import Vue from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import layout from '../layout'
import tagLibList from '@/views/tagLibrary/taglist'

const routerHistory = createWebHistory()

const routes = [
  {
    path: '/tagLibrary',
    component: layout,
    children:[
      {
        path: 'tagLibList',
        name: 'tagLibList',
        component: tagLibList
      }
    ]
  },
]

const router = new createRouter({
  history: routerHistory,
  routes
})

export default router
