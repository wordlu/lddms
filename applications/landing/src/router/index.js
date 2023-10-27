import { createRouter, createWebHistory } from 'vue-router'
import layout from '../layout'
import projectList from '../views/project/projectlist'
import projectInfo from '../views/projectInfo/info'
import projectFlow from '../views/flow/index'
import projectFlowHistory from '../views/flow/history'
import UserList from '../components/UserList/Component.vue'

const routerHistory = createWebHistory()

const routes = [
  {
    path: '/dmsshell',
    component: layout,
    children:[
      {
        path: 'landing',
        name: 'projectList',
        component: projectList
      },
      {
        path:'/userlist',
        name: 'UserList',
        component:UserList,
      },
      {
        path: 'projectInfo/:id',
        name: 'projectInfo',
        component: projectInfo
      },
      {
        path: 'projectFlow/:id',
        name: 'projectFlow',
        component: projectFlow
      },
      {
        path: 'projectFlowHistory/:id',
        name: 'projectFlowHistory',
        component: projectFlowHistory
      }
    ]
  },
]

const router = new createRouter({
  history: routerHistory,
  routes
})

export default router;
