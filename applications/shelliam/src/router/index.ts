import { createRouter, createWebHistory } from 'vue-router'
import Home from '../components/HomeComponent.vue'
import UserList from '../components/UserList/Component.vue'
import UserDetail from '../components/UserDetail/Component.vue'
import UserCreation from '../components/UserCreation/Component.vue'
import PolicyList from '../components/PolicyList/Component.vue'
import PolicyCreation from '../components/PolicyCreation/Component.vue'
import PolicyDetail from '../components/PolicyDetail/Component.vue'
import RoleList from '../components/RoleList/Component.vue'
import RoleDetail from '../components/RoleDetail/Component.vue'
import RoleCreation from '../components/RoleCreation/Component.vue'
import layout from '../layout/Component.vue'
import policy from './../../../landing/src/components/d3BaseChartFilter/render-policy/policy';

const router = createRouter({
    history:createWebHistory(),
    routes:[
      {
        path: '/dmsshell',
        component: layout,
        children:[
          {
              path:'userlist',
              name:'userlist',
              component:UserList,
          },
          {
              path:'usercreation',
              component:UserCreation,
          },
          {
              path:'userdetail/:id',
              component:UserDetail,
          },
          {
              path:'policies',
              component:PolicyList,
          },
          {
              path:'policydetail/:id',
              component:PolicyDetail,
          },
          {
            path:'policycreation',
            component:PolicyCreation,
          },
          {
              path:'rolelist',
              component:RoleList,
          },
          {
              path:'roledetail/:id',
              component:RoleDetail,
          },
          {
              path:'rolecreation',
              component:RoleCreation,
          },
        ]
      }
        
    ]
})
export default router