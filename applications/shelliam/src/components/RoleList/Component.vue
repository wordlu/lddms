<template>
    <div class="container">
        <el-breadcrumb :separator-icon="ArrowRight">
            <el-breadcrumb-item :to="{ path: '/dmsshell/userlist' }">{{$t(`Menu['系统管理']`)}}</el-breadcrumb-item>
            <el-breadcrumb-item>{{$t(`Menu['用户']`)}}</el-breadcrumb-item>
        </el-breadcrumb>
        <div class="panel">
            <div class="title-panel">
                <div class="info">
                    <div class="info-detail">
                        <b class="title">{{$t(`Menu['角色']`)}}<span class="count">({{count}})</span></b>
                        <p class="desc">{{$t(`userlist['系统管理 角色是您可以创建的身份，该身份具有特定权限，凭证在短期内有效。角色可以由您信任的实体承担']`)}}</p>
                    </div>
                    <div class="info-btn-group">
                        <el-button type="primary" class="info-btn" @click="create"  :icon="Plus">{{$t(`userlist['创建角色']`)}}</el-button>
                        <el-button type="info" plain class="info-btn" :disabled="isDeleteBtnDisabled" @click="remove" :icon="Delete">{{$t(`common['删除']`)}}</el-button>
                        <el-button type="info" plain class="info-btn" @click="RefreshData" :icon="Refresh">{{$t(`common['刷新']`)}}</el-button>
                    </div>
                </div>
            </div>
            <div class="mid-panel">
                <!-- <el-input v-model="search" class="search-bar">
                    <template #prepend>
                        <el-button :icon="Search" />
                    </template>
                </el-input> -->
                <el-select v-model="select" class="m-2" placeholder="Select" size="small" @change="selectChange" style="width: 280px;">
                    <el-option
                        v-for="item in options"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value"
                    />
                </el-select>
                <!-- <div class="mid-group">
                    <div class="ver-mid">
                        <el-button type="primary" :icon="ArrowRightBold"  @click="nextPage"/>
                    </div>
                    <el-text size="large">{{ current }}</el-text>
                    <div class="ver-mid">
                        <el-button type="primary" :icon="ArrowLeftBold"  @click="prevPage"/>
                    </div>
                </div> -->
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
                    <el-table-column property="name" :label="$t(`userlist['角色名']`)" width="300" >
                        <template #default="scope">
                            <el-button style="text-decoration: underline; color: #606266;" link @click="rowClicked(scope.row)">{{ scope.row.name }}</el-button>
                        </template>
                    </el-table-column>
                    <el-table-column :label="$t(`userlist['是否用户角色']`)"  width="120" >
                        <template #default="scope">
                            <el-text v-if="scope.row.clientRole">是</el-text>
                            <el-text v-if="!scope.row.clientRole">否</el-text>
                        </template>
                    </el-table-column>
                    <el-table-column property="description" :label="$t(`common['描述']`)" />
                </el-table>
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
import axios from "axios"
import  { ArrowRight, Plus, Refresh, Delete} from "@element-plus/icons-vue"
import jsCookie from 'js-cookie'
import  { ref, onMounted } from "vue"
import { ElTable ,ElMessage, ElMessageBox} from 'element-plus'

interface Option {
    id: String,
    value: String,
    label: String
}

interface Row {
    id: string,
    name: string
    clientRole: number
    date: string
}

const count = ref(0)
// const step = ref(15)
// const search = ref('')
// const current = ref(1)
const select = ref('')
const options = ref<Option[]>([])
const data = ref<Row[]>([])

const multipleTableRef = ref<InstanceType<typeof ElTable>>()
const multipleSelection = ref<Row[]>([])
const isDeleteBtnDisabled = ref<boolean>(true)

// const nextPage = () => {
//     queryRoleData(current.value + 1)
// }

// const prevPage = () => {
//     queryRoleData(current.value - 1)
// }

const handleSelectionChange = (val: Row[]) => {
    multipleSelection.value = val
    if (multipleSelection.value.length === 0) isDeleteBtnDisabled.value = true
    else isDeleteBtnDisabled.value = false
}

const rowClicked = (row: Row) => {
    console.log(row)
    const find = options.value.find(x => x.value == select.value)
    window.history.pushState(null,'',`/dmsshell/roledetail/${row.name}?clientId=${ find.id}&roleId=${row.id}`)

}

const queryRoleData = (id: string) => {
    try {
        const headers = {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "Ld-Project": window.server.client_name,
          "Authorization": jsCookie.get('Token')
        }
        axios.get(`http://${window.server.ssoPrefix}/api/access-policy/clients/` + id + "/roles" , {
          headers: headers
        }).then((res) => {
          data.value = res.data
          count.value = res.data.length
        })
    } catch (error) {
        console.log(error)
    }
}

onMounted(() => {
    try {
      RefreshData()
    } catch (error) {
        console.log(error)
    }
})

const selectChange = () => {
    const find = options.value.find(x => x.value == select.value)
    queryRoleData(find.id)
}

const RefreshData = () => {
  const headers = {
    "Content-Type": "application/json",
    "Accept": "application/json",
    "Ld-Project": window.server.client_name,
    "Authorization": jsCookie.get('Token')
  }
  axios.get(`http://${window.server.ssoPrefix}/api/access-policy/clients`, {
    headers: headers
  }).then((res) => {
      options.value = res.data.map((x) => { return { id: x.id, value: x.clientId, label: x.clientId}})
      select.value = options.value[0].value
      queryRoleData(options.value[0].id)
  })
}

const create = () => {
    // window.location = "/rolecreation"
    window.history.pushState(null,'',`/dmsshell/rolecreation`)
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

            const headers = {
                "Content-Type": "application/json",
                "Accept": "application/json",
                "Ld-Project": window.server.client_name,
                "Authorization": jsCookie.get('Token')
            }
            const ids = multipleSelection.value.map(x => x.id)
            const find = options.value.find(x => x.value == select.value)
            try {
                axios.delete(`http://${window.server.ssoPrefix}/api/access-policy/clients/${find.id}/roles`, {
                    params: {
                        ids: ids.join(',')
                    },
                    headers: headers
                }).then((res) => {
                    ElMessage({
                message:  '删除成功',
                type: 'success',
                })
                    queryRoleData(find.id)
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