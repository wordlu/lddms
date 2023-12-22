<template>
  <div class="panel-container">
    <div class="panel">
      <div class="title-panel">
        <div class="info">
          <div class="info-detail">
            <b>{{ $t(`Menu['角色']`) }}</b>
          </div>
          <div class="info-btn-group">
            <el-button type="primary" class="info-btn" @click="addUserRole">{{ $t(`userlist['添加角色']`) }}</el-button>
            <el-button type="info" plain class="info-btn" @click="delRoleSubmit"
              :disabled="isDeleteBtnDisabled">{{ $t(`common['删除']`) }}</el-button>
            <el-button type="info" plain class="info-btn" @click="refreshData">{{ $t(`common['刷新']`) }}</el-button>
          </div>
        </div>
      </div>
      <div class="mid-panel">
        <!-- <el-input v-model="search" class="search-bar">
                    <template #prepend>
                        <el-button :icon="Search" />
                    </template>
                </el-input> -->
                
                <!-- 增加搜索 -->
                <el-input v-model="search" class="search-bar" placeholder="搜索角色名称" @change="change" @input="change" :prefix-icon="Search"/>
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
        <el-table ref="multipleTableRef" :data="tableData" style="width: 100%" 
          @select="handlerSelect"
          @row-click="rowClickHandle"
          @selection-change="handleSelectionChange" highlight-current-row>
          <el-table-column type="selection" width="55" />
          <el-table-column property="name" :label="$t(`userlist['客户端名称']`)">
            <template #default="scope">
              <el-button link>{{ scope.row.clientId }}</el-button>
            </template>
          </el-table-column>
          <el-table-column property="name" :label="$t(`userlist['角色名']`)">
            <template #default="scope">
              <el-button link>{{ scope.row.name }}</el-button>
            </template>
          </el-table-column>
          <!-- <el-table-column label="创建时间">
            <template #default="scope">{{ scope.row.date }}</template>
          </el-table-column> -->
        </el-table>
      </div>
    </div>

    <el-dialog v-model="dialogTableVisible" class="add-role-dialog" :title="$t(`userlist['添加角色']`)" :before-close="dialogTableClose">
      <div class="search-policy">
        <el-input v-model="searchRole" class="search-bar" :placeholder="$t(`userlist['搜索角色或者客户端名称']`)" @input="rolechange" :prefix-icon="Search" />
      </div>
      <el-table ref="multipleAddRoleTableRef" :data="gridData" :height="400" style="width: 100%"
        @select="handlerAddRoleSelect"
        @selection-change="handleAddRoleSelectionChange">
        <el-table-column type="selection" width="55" />
        <el-table-column property="clientId" :label="$t(`userlist['客户端名称']`)">
          <template #default="scope">
            <el-button link>{{ scope.row.clientId }}</el-button>
          </template>
        </el-table-column>
        <el-table-column property="name" :label="$t(`userlist['角色名称']`)">
          <template #default="scope">
            <el-button link>{{ scope.row.name }}</el-button>
          </template>
        </el-table-column>
        <!-- <el-table-column label="创建时间">
          <template #default="scope">{{ scope.row.date }}</template>
        </el-table-column> -->
        <!-- <el-table-column label="操作">
          <template #default="scope">
            <el-button type="primary" @click="addRoleSubmit(scope.row)">
            添加
          </el-button>
          </template>
        </el-table-column> -->
      </el-table>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="primary" @click="addRoleSubmit" :disabled="isSubmitBtnDisabled">
            {{ $t(`common['确认']`) }}
          </el-button>
          <el-button @click="dialogTableClose">{{ $t(`common['取消']`) }}</el-button>
        </span>
      </template>
    </el-dialog>

  </div>
</template>

<script lang="ts" setup>
import { ref } from "vue"
import { ElTable, ElMessage } from 'element-plus'
// @ts-ignore 
import { ArrowRight, Search, ArrowRightBold, ArrowLeftBold } from "@element-plus/icons-vue" // eslint-disable-line
import { useRoute } from 'vue-router'
import axios from "axios"
import jsCookie from 'js-cookie'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
interface Role {
  id: string
  name: string
  date: string
  clientDataId: string
  clientId: string
}
const route = useRoute();

const dialogTableVisible = ref(false)
const searchRole = ref('')

const current = ref(1)
const search = ref('')
const tableData = ref<any>([])
const gridData = ref<any>([])
const multipleTableRef = ref<InstanceType<typeof ElTable>>()
const multipleAddRoleTableRef = ref<InstanceType<typeof ElTable>>()
const multipleSelection = ref<Role[]>([])
const multipleAddRoleSelection = ref<Role[]>([])
const isDeleteBtnDisabled = ref<boolean>(false)
const isSubmitBtnDisabled = ref<boolean>(true)

const dialogTableClose = () => {
  searchRole.value = ''
  dialogTableVisible.value = false
}

const addUserRole = () => {
  getAllRoles()
  dialogTableVisible.value = true
}

const handleSelectionChange = (val: Role[]) => {
  // if (val.length > 1) return;
  multipleSelection.value = val
  console.log(multipleSelection.value)
  if (multipleSelection.value.length >= 1) isDeleteBtnDisabled.value = false
  else isDeleteBtnDisabled.value = true
}

const handleAddRoleSelectionChange = (val: Role[]) => {
  console.log(val,'执行了一次')
  // if (val.length > 1) return;
  multipleAddRoleSelection.value = val
  if (multipleAddRoleSelection.value.length >= 1) isSubmitBtnDisabled.value = false
  else isSubmitBtnDisabled.value = true
}

const change = () => {
  getUserRoles()
}

// 表格某一行的单击事件
function rowClickHandle(row:any) {
  const selectData = multipleSelection.value
  multipleTableRef.value.clearSelection()
  if (selectData.length == 1) {
    const [item] = selectData;
    const shouldSelect = item !== row;
    multipleTableRef.value.toggleRowSelection(row, shouldSelect);
  } else {
    multipleTableRef.value.toggleRowSelection(row, true);
  }
}

// 当用户手动勾选数据行的 Checkbox 时触发的事件
const handlerSelect = (selection:any, row:any) => {
  // 清除 所有勾选项
  // multipleTableRef.value.clearSelection()
  // if(selection.length == 0) return
  // multipleTableRef.value.toggleRowSelection(row,true)
}

const handlerAddRoleSelect = (selection:any, row:any) => {
  // 清除 所有勾选项
  // multipleAddRoleTableRef.value.clearSelection()
  // if(selection.length == 0) return
  // multipleAddRoleTableRef.value.toggleRowSelection(row,true)
}

//刷新数据
const refreshData = () => {
  getUserRoles()
  getAllRoles()
  multipleTableRef.value && multipleTableRef.value.clearSelection()
  multipleAddRoleTableRef.value && multipleAddRoleTableRef.value.clearSelection()
}

//删除角色
const delRoleSubmit = () => {
  console.log('删除角色');
  
  // const url = `http://${window.server.ssoPrefix}/api/access-policy/users/${route.params.id}/role-mappings/clients/${multipleSelection.value[0].clientDataId}`
  const url = `http://${window.server.ssoPrefix}/api/access-policy/users/${route.params.id}/roles`
  // "role_id": `${multipleSelection.value[0].id}`,
  

  let roles = multipleSelection.value.map(obj => ({ role_id: obj.id,client_id: obj.clientDataId}));

  const params = {
    "roles":roles,
    "action": "unbond"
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
    getUserRoles()
    // dialogTableVisible.value = false
    dialogTableClose()
    multipleTableRef.value.clearSelection()
    ElMessage({
      message: t(`common['操作成功']`),
      type: 'success',
    })
  }).catch((err) => {
    ElMessage({
      message: t(`common['操作失败']`),
      type: 'error',
    })
  })
}

//添加角色
const addRoleSubmit = (row) => {
  
  const url = `http://${window.server.ssoPrefix}/api/access-policy/users/${route.params.id}/roles`
  // "role_id": `${multipleSelection.value[0].id}`,
  

  let roles = multipleAddRoleSelection.value.map(obj => ({ role_id: obj.id,client_id: obj.clientDataId}));

  const params = {
    "roles":roles,
    "action": "bond"
  }

  // const url = `http://${window.server.ssoPrefix}/api/access-policy/users/${route.params.id}/role-mappings/clients/${row.clientDataId}`
  // const url = `http://${window.server.ssoPrefix}/api/access-policy/users/${route.params.id}/role-mappings/clients/${row.clientDataId}`
  // const params = {
  //   "role_id": `${row.id}`,
  //   "action": "bond"
  // }
  const headers = {
    "Content-Type": "application/json",
    "Accept": "application/json",
    "Ld-Project": window.server.client_name,
    "Authorization": jsCookie.get('Token')
  }
  axios.put(`${url}`, params, {
    headers: headers
  }).then((res) => {
    getUserRoles()
    // dialogTableVisible.value = false
    dialogTableClose()
    // multipleAddRoleTableRef.value.clearSelection()
    ElMessage({
      message: t(`common['操作成功']`),
      type: 'success',
    })
  }).catch((err) => {
    ElMessage({
      message: t(`common['操作失败']`),
      type: 'error',
    })
  })
}

//查询用户绑定的角色
const getUserRoles = () => {
  const headers = {
    "Content-Type": "application/json",
    "Accept": "application/json",
    "Ld-Project": window.server.client_name,
    "Authorization": jsCookie.get('Token')
  }
  const params = {
    name: search.value
  }
  axios.get(`http://${window.server.ssoPrefix}/api/access-policy/users/${route.params.id}/roles`, {
    params: params,
    headers: headers
  }).then((res) => {
    const rolesArr = res.data.filter((it: any) => it.roles && it.roles.length > 0)
    const roles = rolesArr.map((it: any) => {
      const rolesdata = it.roles.map((item: any) => {
        item.clientId = it.clientId
        item.clientDataId = it.id
        return item
      })
      return rolesdata
    })
    tableData.value = roles.flat()
  })
}

const rolechange = () => {
  getAllRoles()
}

//查询所有角色
const getAllRoles = () => {
  const headers = {
    "Content-Type": "application/json",
    "Accept": "application/json",
    "Ld-Project": window.server.client_name,
    "Authorization": jsCookie.get('Token')
  }
  const params = {
    name: searchRole.value,
    limit: 999,
  }
  axios.get(`http://${window.server.ssoPrefix}/api/access-policy/roles`, {
    headers: headers,
    params: params
  }).then((res) => {
    const rolesArr = res.data.filter((it: any) => it.roles && it.roles.length > 0)
    const roles = rolesArr.map((it: any) => {
      const rolesdata = it.roles.map((item: any) => {
        item.clientId = it.clientId
        item.clientDataId = it.id
        return item
      })
      return rolesdata
    })
    gridData.value = roles.flat()
  })
}

getUserRoles()
// getAllRoles()

</script>

<style lang="scss" scoped>
.el-button--primary {
  background: #FF7900;
  border: none;
}

.user-tabs>.el-tabs__content {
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

.panel-container {
  display: flex;
  flex-direction: column;
  margin: 0;

  ::v-deep .el-table th.el-table__cell:nth-child(1) .cell {
    visibility: hidden;
  }


  .bread-font {
    font-weight: 700;
  }

  .search-policy {
    text-align: left;
  }

  .panel {
    margin-top: 15px;
    flex-grow: 1;
    // border: 1px solid grey;
  }

  .search-bar {
    max-width: 300px;
    padding: 10px
  }

  .mid-panel {
    display: flex;
    flex-direction: row;

    

    .mid-group {
      flex-grow: 1;
      width: 100px;
      display: flex;
      flex-direction: row-reverse;
      margin: 0 15px;

      button {
        margin: 0 15px
      }
    }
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
    border: 1px soild gray;
    display: flex;
    flex-direction: column;
  }

  .list {
    // border-top: 1px solid gray;
    margin-top: 10px;
  }
}
</style>