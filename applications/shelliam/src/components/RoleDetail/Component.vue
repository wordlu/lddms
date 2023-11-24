<template>
    <div class="container">
        <el-breadcrumb :separator-icon="ArrowRight">
            <el-breadcrumb-item :to="{ path: '/dmsshell/userlist' }">{{$t(`Menu['系统管理']`)}}</el-breadcrumb-item>
            <el-breadcrumb-item :to="{ path: '/dmsshell/rolelist' }">{{$t(`Menu['角色']`)}}</el-breadcrumb-item>
            <el-breadcrumb-item>{{ $route.params.id }}</el-breadcrumb-item>
       </el-breadcrumb>
        <div class="panel">
            <div class="title-panel">
                <div class="info">
                    <div class="info-detail">
                        <b>{{ $route.params.id }}</b>
                    </div>
                    <div class="info-btn-group">
                        <el-button type="primary" class="info-btn"  @click="remove">{{$t(`common['删除']`)}}</el-button>
                        <!-- <el-button type="info" plain class="info-btn" >重制密码</el-button> -->
                    </div>
                </div>
            </div>
        </div>
        <div class="summary">
            <el-tabs v-model="activeName" class="user-tabs" >
                <!-- <el-tab-pane label="角色" name="roles"><UserRoles></UserRoles></el-tab-pane> -->
                <el-tab-pane :label="$t(`userlist['权限']`)" name="policies"><RolePolicy></RolePolicy></el-tab-pane>
            </el-tabs>
        </div>
    </div>
</template>

<script lang="ts" setup>
import  { ArrowRight } from "@element-plus/icons-vue"
import jsCookie from 'js-cookie'
import { useRouter } from 'vue-router'
import axios from "axios"
import  { ref, reactive } from "vue"
// import type { TabsPaneContext } from 'element-plus'
import RolePolicy from "./RolePolicy.vue"
import { ElMessage, ElMessageBox } from 'element-plus'

// interface User {
//   name: string
//   policies: string
//   roles: string
//   date: string
// }

const activeName = ref<string>("policies")
const router = useRouter()
const query = reactive(router.currentRoute.value.query)

const remove = () => {
    ElMessageBox.confirm(
        '确认删除?',
        'Warning',
        {
            confirmButtonText: '删除',
            cancelButtonText: '取消',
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
                axios.delete(`http://${window.server.ssoPrefix}/api/access-policy/clients/${query.clientId}/roles`, {
                    params: {
                        ids: query.roleId
                    },
                    headers: headers
                }).then((res) => {
                    ElMessage({
                message:  '删除成功',
                type: 'success',
                })
                    window.history.pushState(null, '', `/dmsshell/rolelist`)
                }).catch(err => {
                const {response: {data: {errorMessage}}} = err
                ElMessage({
                    message: errorMessage ? errorMessage : '操作失败',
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