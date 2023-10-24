import { createRouter, createWebHistory } from 'vue-router'
import Home from '../components/HomeComponent.vue'
import UserList from '../components/UserList/Component.vue'
import UserDetail from '../components/UserDetail/Component.vue'
import UserCreation from '../components/UserCreation/Component.vue'
import PolicyList from '../components/PolicyList/Component.vue'
import PolicyDetail from '../components/PolicyDetail/Component.vue'
import RoleList from '../components/RoleList/Component.vue'
import RoleDetail from '../components/RoleDetail/Component.vue'
import RoleCreation from '../components/RoleCreation/Component.vue'
import layout from '../layout/Component.vue'

const routerHistory = createWebHistory()

const routes = [
  {
    path: '/dmsshelliam',
    component: layout,
    children: [
      // {
      //     path:'/',
      //     // component:Login,
      //     component:Home,
      // },
      {
          path:'/userlist',
          name: 'UserList',
          component:UserList,
      },
      {
          path:'/usercreation',
          component:UserCreation,
      },
      {
          path:'/userdetail/:id',
          component:UserDetail,
      },
      {
          path:'/policies',
          component:PolicyList,
      },
      {
          path:'/policydetail/:id',
          component:PolicyDetail,
      },
      {
          path:'/roles',
          component:RoleList,
      },
      {
          path:'/roledetail/:id',
          component:RoleDetail,
      },
      {
          path:'/rolecreation',
          component:RoleCreation,
      },
    ]
  },
]

const router = createRouter({
  history: routerHistory,
  routes
})

export default router;