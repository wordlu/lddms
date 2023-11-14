<template>
    <div class="container">
        <el-breadcrumb :separator-icon="ArrowRight">
            <el-breadcrumb-item :to="{ path: '/dmsshell/userlist' }">系统管理</el-breadcrumb-item>
            <el-breadcrumb-item>权限</el-breadcrumb-item>
        </el-breadcrumb>
        <div class="panel">
            <div class="title-panel">
                <div class="info">
                    <div class="info-detail">
                       <b class="title">策略<span class="count">({{count}})</span></b>
                        <p class="desc">策略是可对权限进行定义的对象。</p>
                    </div>
                    <div class="info-btn-group">
                        <el-button type="primary" class="info-btn" @click="create"  :icon="Plus">创建策略</el-button>
                        <el-button type="info" plain class="info-btn" :disabled="isDeleteBtnDisabled" @click="remove" :icon="Delete">删除</el-button>
                        <el-button type="info" plain class="info-btn" @click="RefreshData" :icon="Refresh">刷新</el-button>
                    </div>
                </div>
            </div>
            <div class="mid-panel">
                <!-- <el-input v-model="search" class="search-bar">
                    <template #prepend>
                        <el-button :icon="Search" />
                    </template>
                </el-input> -->
                <el-input v-model="search" class="search-bar" placeholder="搜索权限名称" @change="change" @input="change" :prefix-icon="Search"/>
                <div class="mid-group">
                    <div class="ver-mid">
                        <el-button type="text" :disabled="current + 1 >= currentmax" :icon="ArrowRightBold" @click="nextPage" />
                    </div>
                    <el-text size="large">{{ current + 1 }}</el-text>
                    <div class="ver-mid">
                        <el-button type="text" :disabled="current === 0" :icon="ArrowLeftBold" @click="prevPage" />
                    </div>
                </div>
            </div>
        </div>
        <div class="list">
            <div class="list-panel">
                <el-table
                    ref="multipleTableRef"
                    :data="data"
                    style="width: 100%"
                    @selection-change="handleSelectionChange"
                >
                    <el-table-column type="selection" width="55" />
                    <el-table-column property="name" label="策略名">
                        <template #default="scope">
                            <el-button style="text-decoration: underline; color: #606266;" link @click="rowClicked(scope.row)">{{ scope.row.name }}</el-button>
                        </template>
                    </el-table-column>
                    <!-- <el-table-column label="注册时间" width="120">
                        <template #default="scope">{{ scope.row.date }}</template>
                    </el-table-column> -->
                    <el-table-column property="description" label="描述" />
                </el-table>
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
import  {  ArrowRight, Search, ArrowRightBold, ArrowLeftBold, Plus, Refresh, Delete } from "@element-plus/icons-vue"
import  { ref } from "vue"
import axios from "axios"
import jsCookie from 'js-cookie'
import { ElTable } from 'element-plus'
import { ElMessage, ElMessageBox } from 'element-plus'

interface Row {
  id: string
  name: string
  policyCount: number
  roleCount: number
  date: string
}

const count = ref(5)
const search = ref('')
const step = ref(10)
const current = ref(1)
const data = ref<Row[]>([])

const multipleTableRef = ref<InstanceType<typeof ElTable>>()
const multipleSelection = ref<Row[]>([])
const isDeleteBtnDisabled = ref<boolean>(true)

const nextPage = () => {
  queryPolicyData(current.value + 1)

}

const prevPage = () => {
  queryPolicyData(current.value - 1)

}

const handleSelectionChange = (val: Row[]) => {
    multipleSelection.value = val
    if (multipleSelection.value.length === 0) isDeleteBtnDisabled.value = true
    else isDeleteBtnDisabled.value = false
}

const rowClicked = (row: Row) => {
    window.history.pushState(null,'',`/dmsshell/policydetail/${row.id}`)

}

const queryPolicyData = (page: number) => {
    try {
        const params = {
            offset: step.value * page,
            limit: step.value,
            name: search.value
        }
        const headers = {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "Ld-Project": window.server.client_name,
          "Authorization": jsCookie.get('Token')
        }
        // 没有返回count
        axios.get(`http://${window.server.ssoPrefix}/api/access-policy/policies`, {
          params: params, 
          headers: headers
        }).then((res) => {
            if (res.data.length !== 0) {
                current.value = page
                count.value = res.data.length
                data.value = res.data
            } else {
                current.value = 1
                count.value = 0
                data.value = []
            }
            console.log(res)
        })
    } catch (error) {
        console.log(error)
    }
}

const create = () => {
  window.history.pushState(null,'',`/dmsshell/policycreation`)
}

const change = () => {
  queryPolicyData(0)
}

const RefreshData = () => {
  queryPolicyData(0)
}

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

            const ids = multipleSelection.value.map(x => x.id)
            console.log(ids)
            const headers = {
                "Content-Type": "application/json",
                "Accept": "application/json",
                "Ld-Project": window.server.client_name,
                "Authorization": jsCookie.get('Token')
            }
            try {
                axios.delete(`http://${window.server.ssoPrefix}/api/access-policy/policies`, {
                    params: {
                        ids: ids.join(',')
                    },
                    headers: headers
                }).then((res) => {
                    ElMessage({
                message:  '删除成功',
                type: 'success',
                })
                    console.log(res)
                    queryPolicyData(current.value)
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

queryPolicyData(0)

</script>

<style lang="scss" scoped>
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
        display:flex;
        flex-direction: row;
        
        .search-bar {
            max-width: 300px;
            padding: 10px
        }

        .mid-group {
            flex-grow: 1;
            width: 100px;
            display: flex;
            flex-direction: row-reverse;
            margin: 0 15px;

            .el-button--text {
              color: #FF7900;
            }

            button {
                margin: 0 15px
            }
        }
    }

    .title-panel {
        background-color: white;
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

                .title {
                  padding: 4px 0;
                }

                .count {
                  color: #687078;
                  margin-left: 4px;
                }

                .desc {
                  color: #545b64;
                  font-size: 12px;
                }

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

                .el-button--primary {
                  background: #FF7900;
                  border: none;
                }

                .info-btn {
                    margin: 5px;
                }
            }

        }
    }

    .list {
        // height: 100px;
        flex-grow: 1;
        // border: 1px solid gray;

        .list-panel {
            margin: 10px;
        }
    }
}

</style>