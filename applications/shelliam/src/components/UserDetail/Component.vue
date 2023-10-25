<template>
    <div class="container">
        <el-breadcrumb :separator-icon="ArrowRight">
            <el-breadcrumb-item :to="{ path: '/dmsshell/userlist' }">IAM</el-breadcrumb-item>
            <el-breadcrumb-item :to="{ path: '/dmsshell/userlist' }">用户</el-breadcrumb-item>
            <el-breadcrumb-item>{{ $route.params.id }}</el-breadcrumb-item>
       </el-breadcrumb>
        <div class="panel">
            <div class="title-panel">
                <div class="info">
                    <div class="info-detail">
                        <b>{{ $route.params.id }}</b>
                    </div>
                    <div class="info-btn-group">
                        <el-button type="primary" class="info-btn" >删除</el-button>
                        <el-button type="info" plain class="info-btn" >重制密码</el-button>
                    </div>
                </div>
            </div>
        </div>
        <div class="summary">
            <el-tabs v-model="activeName" class="user-tabs" @tab-click="handleClick">
                <el-tab-pane label="角色" name="roles"><UserRoles></UserRoles></el-tab-pane>
                <el-tab-pane label="权限" name="policies"><UserPolicies></UserPolicies></el-tab-pane>
            </el-tabs>
        </div>
    </div>
</template>

<script lang="ts" setup>
import  { ArrowRight } from "@element-plus/icons-vue"
import  { ref } from "vue"
import type { TabsPaneContext } from 'element-plus'
import UserRoles from "./UserRoles.vue"
import UserPolicies from "./UserPolicies.vue"

// interface User {
//   name: string
//   policies: string
//   roles: string
//   date: string
// }

const activeName = ref<string>("roles")

const handleClick = (tab: TabsPaneContext, event: Event) => {
    console.log(tab, event)
    activeName.value = tab.paneName 
}

</script>

<style lang="scss" scoped>
.user-tabs > .el-tabs__content {
  padding: 32px;
  color: #6b778c;
  font-size: 32px;
  font-weight: 600;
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
        border: 1px solid gray;
        display: flex;
        flex-direction: column;
    }
}

</style>