<template>
    <div class="container">
        <el-breadcrumb :separator-icon="ArrowRight">
            <el-breadcrumb-item :to="{ path: '/dmsshell/userlist' }">系统管理</el-breadcrumb-item>
            <el-breadcrumb-item>用户</el-breadcrumb-item>
        </el-breadcrumb>
        <div class="panel">
            <div class="title-panel">
                <div class="info">
                    <div class="info-detail">
                        <b class="title">用户<span class="count">({{count}})</span></b>
                        <p class="desc">系统管理 用户是具有长期凭证的身份，用于与账户中的 亮道科技 进行交互。</p>
                    </div>
                    <div class="info-btn-group">
                        <el-button type="primary" class="info-btn" @click="create" :icon="Plus">创建用户</el-button>
                        <el-button type="info" plain class="info-btn" :disabled="isDeleteBtnDisabled" @click="remove" :icon="Delete">删除</el-button>
                        <el-button type="info" plain class="info-btn" @click="queryUserData(current)" :icon="Refresh">刷新</el-button>
                    </div>
                </div>
            </div>
            <!-- 修改 -->
            <div class="mid-panel">
                <el-input v-model="search" class="search-bar" placeholder="搜索用户名称" @change="change" @input="change" :prefix-icon="Search"/>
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
                    <el-table-column property="id" label="ID" width="300" />
                    <el-table-column property="username" label="用户名" width="300" >
                        <template #default="scope">
                            <el-button style="text-decoration: underline; color: #606266;" link type="primary" @click="rowClicked(scope.row)">{{ scope.row.username }}</el-button>
                        </template>
                    </el-table-column>
                    <el-table-column property="enabled" label="是否活跃" width="120" />
                    <el-table-column property="emailVerified" label="是否验证" width="120" />
                    <el-table-column label="注册时间" >
                        <template #default="scope">{{ formatter(scope.row.createdTimestamp,"yyyy-MM-dd hh:mm:ss") }}</template>
                    </el-table-column>
                </el-table>
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
import  { ArrowRight, Search, ArrowRightBold, ArrowLeftBold, Plus, Refresh, Delete } from "@element-plus/icons-vue"
import axios from "axios"
import  { ref, onMounted } from "vue"
import { ElTable } from 'element-plus'
import jsCookie from 'js-cookie'
// import http from '@/api/http';
import { ElMessage, ElMessageBox } from 'element-plus'

interface Row {
  id: string,
  username: string,
  createdTimestamp: number,
  enabled: boolean,
  emailVerified: boolean,
}
const count = ref(0)
const step = ref(10)
const search = ref('')
const current = ref(0)
const data = ref<Row[]>([])

const multipleTableRef = ref<InstanceType<typeof ElTable>>()
const multipleSelection = ref<Row[]>([])
const isDeleteBtnDisabled = ref<boolean>(true)

const nextPage = () => {
    queryUserData(current.value + 1)
}

const prevPage = () => {
    queryUserData(current.value - 1)
}

const handleSelectionChange = (val: Row[]) => {
    multipleSelection.value = val
    if (multipleSelection.value.length === 0) isDeleteBtnDisabled.value = true
    else isDeleteBtnDisabled.value = false
}

const rowClicked = (row: Row) => {
    window.history.pushState(null,'',`/dmsshell/userdetail/${row.id}`)
}

onMounted(() => {
    queryUserData(current.value)
})

const queryUserData = (page: number) => {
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
        axios.get(`http://${window.server.ssoPrefix}/api/access-policy/users`, {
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
  window.history.pushState(null,'',`/dmsshell/usercreation`)
}

const change = () => {
    queryUserData(0)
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
        axios.delete(`http://${window.server.ssoPrefix}/api/access-policy/users`, {
            params: {
                ids: ids.join(',')
            },
            headers: headers
        }).then((res) => {
            ElMessage({
                    message: '操作成功',
                    type: 'success',
                })
                console.log(res)
                queryUserData(current.value)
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


const formatter = (thistime:any, fmt:string) => {
  if (!thistime) return '--'
  // const isUTC = thistime.indexOf('Z') > -1 ? 'UTC' : ''
  const isUTC = ""
  let $this = new Date(thistime)
  let o = {
    'M+': $this[`get${isUTC}Month`]() + 1,
    'd+': $this[`get${isUTC}Date`](),
    'h+': $this[`get${isUTC}Hours`](),
    'm+': $this[`get${isUTC}Minutes`](),
    's+': $this[`get${isUTC}Seconds`](),
    'q+': Math.floor(($this[`get${isUTC}Month`]() + 3) / 3),
    'S': $this[`get${isUTC}Milliseconds`]()
  }
  if (/(y+)/.test(fmt)) {
    fmt = fmt.replace(RegExp.$1, ($this[`get${isUTC}FullYear`]() + '').substr(4 - RegExp.$1.length))
  }
  for (var k in o) {
    if (new RegExp('(' + k + ')').test(fmt)) {
      fmt = fmt.replace(RegExp.$1, (RegExp.$1.length === 1) ? (o[k]) : (('00' + o[k]).substr(('' + o[k]).length)))
    }
  }
  return fmt
}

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
            padding: 10px;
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