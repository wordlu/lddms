<template>
    <div class="container">
        <el-breadcrumb :separator-icon="ArrowRight">
            <el-breadcrumb-item :to="{ path: '/dmsshell/userlist' }">{{$t(`Menu['系统管理']`)}}</el-breadcrumb-item>
            <el-breadcrumb-item :to="{ path: '/dmsshell/userlist' }">{{$t(`Menu['用户']`)}}</el-breadcrumb-item>
            <el-breadcrumb-item>{{ userDetails ? userDetails.username : '' }}</el-breadcrumb-item>
       </el-breadcrumb>
        <div class="panel">
            <div class="title-panel">
                <div class="info">
                    <div class="info-detail">
                        <b>{{ userDetails ? userDetails.username : ''}}</b>
                    </div>
                    <div class="info-btn-group">
                        <el-button type="primary" class="info-btn" @click="remove">{{$t(`common['删除']`)}}</el-button>
                        <el-button type="info" plain class="info-btn" @click="resetPassword">{{$t(`userlist['重置密码']`)}}</el-button>
                    </div>
                </div>
            </div>
        </div>
        <div class="summary">
            <el-tabs v-model="activeName" class="user-tabs" @tab-click="handleClick">
                <el-tab-pane :label="$t(`userlist['角色']`)" name="roles"><UserRoles></UserRoles></el-tab-pane>
                <el-tab-pane :label="$t(`userlist['权限']`)" disabled name="policies"><UserPolicies></UserPolicies></el-tab-pane>
            </el-tabs>
        </div>
    </div>
</template>

<script lang="ts" setup>
import  { ArrowRight } from "@element-plus/icons-vue"
import  { ref } from "vue"
import axios from "axios"
import type { TabsPaneContext } from 'element-plus'
import { ElMessageBox, ElMessage } from 'element-plus'
import UserRoles from "./UserRoles.vue"
import UserPolicies from "./UserPolicies.vue"
import { useRoute } from 'vue-router'
import jsCookie from 'js-cookie'
import { useI18n } from 'vue-i18n'

interface User {
  name: string
  policies: string
  roles: string
  date: string
}
const route = useRoute();
const { t } = useI18n()

const activeName = ref<string>("roles")
const userDetails = ref<any>(null)

const handleClick = (tab: TabsPaneContext, event: Event) => {
    console.log(tab, event)
    activeName.value = tab.paneName 
}

const resetPasswordSubmit = (value:string) => {
  const url = `http://${window.server.ssoPrefix}/api/access-policy/users/${route.params.id}/password`
  const params = {
    "temporary": false,
    "password": value
  }
  const headers = {
    "Content-Type": "application/json",
    "Accept": "application/json",
    "Ld-Project": window.server.client_name,
    "Authorization": jsCookie.get('Token')
  }
  axios.put(`${url}`, params, {
      headers: headers
  }).then((res) => {
    ElMessage({
      message: t(`userlist['重置密码成功']`),
      type: 'success',
    })
  }).catch((err) => {
    ElMessage({
      message: t(`userlist['重置密码失败']`),
      type: 'error',
    })
  })
}

const resetPassword = () => {
  ElMessageBox.prompt(t(`userlist['请输入新密码']`), t(`userlist['重置密码']`), {
    confirmButtonText: t(`common['确定']`),
    cancelButtonText: t(`common['取消']`),
    inputErrorMessage: t(`userlist['请输入新密码']`),
    inputValidator: (value) => {
      if (!value) return false
      return true
    }
  }).then(({ value }) => {
    resetPasswordSubmit(value)
  })
  .catch((err) => {
    console.log(err)
  })
}

const remove = () => {


  ElMessageBox.confirm(
    t(`common['确认删除']`),
        'Warning',
        {
            confirmButtonText: t(`common['确认']`),
            cancelButtonText: t(`common['取消']`),
            type: 'warning',
        }
    )
        .then(() => {
            //  删除逻辑

            const headers = {
              "Content-Type": "application/json",
              "Accept": "application/json",
              "Ld-Project": window.server.client_name,
              "Authorization": jsCookie.get('Token')
            }
            try {
              axios.delete(`http://${window.server.ssoPrefix}/api/access-policy/users/${route.params.id}`, {
                headers: headers
              }).then((res) => {
                ElMessage({
                          message: t(`common['删除成功']`),
                          type: 'success',
                          })
                window.history.pushState(null,'',`/dmsshell/userlist`)
              }).catch(err => {
                          const {response: {data: {errorMessage}}} = err
                          ElMessage({
                              message: errorMessage ? errorMessage : t(`common['操作失败']`),
                              type: 'error',
                          })
                      })
            } catch (error) {
              console.log(error)
            }
            //删除逻辑结束
        })
        .catch(() => {
        })

}

const getUserDetail = () => {
  const headers = {
    "Content-Type": "application/json",
    "Accept": "application/json",
    "Ld-Project": window.server.client_name,
    "Authorization": jsCookie.get('Token')
  }
  axios.get(`http://${window.server.ssoPrefix}/api/access-policy/users/${route.params.id}`, {headers}).then((res) => {
    userDetails.value = res.data.user_info
    console.log(userDetails)
  })
}
getUserDetail()
</script>

<style lang="scss" scoped>
.user-tabs > .el-tabs__content {
  padding: 32px;
  color: #6b778c;
  font-size: 32px;
  font-weight: 600;
}

.el-button--primary {
  background: #FF7900;
  border: none;
}

.ver-mid {
    display: flex;
    flex-direction: column;
    justify-content: space-around;    
}

.container {
    display:flex;
    flex-direction: column;
    margin: 0 30px;

    .bread-font {
      font-weight: 700;
    }

    .panel {
        margin-top: 15px;
        flex-grow: 1;
        // border: 1px solid grey;
    }

    .mid-panel {
      display: flex;
      flex-direction: row;
    }

    .title-panel {
        // background-color: white;
        display: flex;
        flex-direction: row;

        .info {
            padding: 10px;
            width: 100%;
            display: flex;
            flex-direction: row;

            .info-detail {
                display: flex;
                flex-direction: column;

                b {
                    display: flex;
                }

                p {
                    font-weight: 400;
                    margin-top: 2px;
                }
            }

            .info-btn-group {
                flex-grow: 1;
                width: 100px;
                display: flex;
                flex-direction: row-reverse;

                .info-btn {
                    margin: 5px;
                }
            }
        }
    }

    .summary {
        margin-top: 15px;
        padding: 15px;
        // border: 1px solid gray;
        display: flex;
        flex-direction: column;
    }
}

</style>