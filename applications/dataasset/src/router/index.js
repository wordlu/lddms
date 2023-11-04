import Vue from 'vue'
import VueRouter from 'vue-router'
import layout from '../layout'
import dataSetList from '../views/dataSet/list'
Vue.use(VueRouter)

const routes = [
  {
    path: '/',
    name: 'home',
    component: layout,
  },{
    path: '/project',
    component: layout,
    children:[
      {
        path: 'dataSetList/:id',
        name: 'dataSetList',
        component: dataSetList
      },
    ]
  },
]

const router = new VueRouter({
  mode: 'history',
  routes
})

export default router
