<template>
  <div class="container">
    <div class="panel">
      <div class="title-panel">
        <div class="info">
          <div class="info-detail">
            <b>{{ $t(`userlist['策略']`) }}</b>
          </div>
          <div class="info-btn-group">
            <el-button type="info" plain class="info-btn" @click="addRolePolicy">{{ $t(`userlist['添加权限']`) }}</el-button>
            <el-button type="info" plain class="info-btn" :disabled="isDeleteBtnDisabled"
              @click="delPolicySubmit">{{ $t(`common['删除']`) }}</el-button>
            <el-button type="info" plain class="info-btn" @click="refreshData">{{ $t(`common['刷新']`) }}</el-button>
          </div>
        </div>
      </div>
      <div class="mid-panel">
        <el-input v-model="search" class="search-bar" :placeholder="$t(`userlist['搜索策略名称']`)" @change="change" @input="change"
          :prefix-icon="Search" />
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
        <el-table ref="multipleTableRef" :data="tableData" style="width: 100%" 
          @select="handlerSelect"
          @selection-change="handleSelectionChange">
          <el-table-column type="selection" width="55" />
          <el-table-column property="id" label="ID">
          </el-table-column>
          <el-table-column property="name" :label="$t(`userlist['策略名称']`)">
            <template #default="scope">
              <el-button link>{{ scope.row.name }}</el-button>
            </template>
          </el-table-column>
          <el-table-column :label="$t(`common['描述']`)">
            <template #default="scope">{{ scope.row.description }}</template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <el-dialog v-model="dialogTableVisible" class="add-role-dialog" :width="1200" :title="$t(`userlist['添加权限']`)" :before-close="dialogTableClose">
      <div class="search-policy">
        <el-input v-model="searchPolicy" class="search-bar" :placeholder="$t(`userlist['搜索策略名称']`)" @change="policychange"
          @input="policychange" :prefix-icon="Search" />
      </div>
      <el-table ref="multipleAddPolicyTableRef" :data="gridData" 
        :height="400" style="width: 100%"
        @selection-change="handleAddRoleSelectionChange"
        @select="handlerAddRoleSelect"
      >

        <el-table-column type="selection" width="55" />
        <el-table-column property="id" label="ID">
        </el-table-column>
        <el-table-column property="name" :label="$t(`userlist['策略名称']`)">
          <template #default="scope">
            <el-button link>{{ scope.row.name }}</el-button>
          </template>
        </el-table-column>
        <el-table-column :label="$t(`common['描述']`)">
          <template #default="scope">{{ scope.row.description }}</template>
        </el-table-column>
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
          <el-button @click="dialogTableClose">{{ $t(`common['取消']`) }}</el-button>
          <el-button type="primary" @click="addRoleSubmit" :disabled="isSubmitBtnDisabled">
            {{ $t(`common['确认']`) }}
          </el-button>
        </span>
      </template>
    </el-dialog>

  </div>
</template>

<script lang="ts" setup>
import { ref, reactive } from "vue"
import { ElTable, ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
// @ts-ignore 
import axios from "axios"
import jsCookie from 'js-cookie'
import { ArrowRight, Search, ArrowRightBold, ArrowLeftBold } from "@element-plus/icons-vue" // eslint-disable-line
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
interface Role {
  id: string
  name: string
  date: string
}
const router = useRouter()
const query = reactive(router.currentRoute.value.query)

const dialogTableVisible = ref(false)

const current = ref(0)
const step = ref(10)
const search = ref('')
const searchPolicy = ref('')
const tableData = ref<any>([])
const gridData = ref<any>([])
const multipleAddPolicyTableRef = ref<InstanceType<typeof ElTable>>()
const multipleTableRef = ref<InstanceType<typeof ElTable>>()
const multipleSelection = ref<Role[]>([])
const multipleAddPolicySelection = ref<Role[]>([])
const isDeleteBtnDisabled = ref<boolean>(true)
const isSubmitBtnDisabled = ref<boolean>(true)
const handleSelectionChange = (val: Role[]) => {
  // if (val.length > 1) return;
  multipleSelection.value = val
  if (multipleSelection.value.length >= 1) isDeleteBtnDisabled.value = false
  else isDeleteBtnDisabled.value = true
}

const dialogTableClose = () => { 
  searchPolicy.value = '' 
  dialogTableVisible.value = false 
} 

const addRolePolicy = () => { 
  getAllPolicy(0)
  dialogTableVisible.value = true 
}
const handleAddRoleSelectionChange = (val: Role[]) => {
  // if (val.length > 1) return;
  multipleAddPolicySelection.value = val
  if (multipleAddPolicySelection.value.length >= 1) isSubmitBtnDisabled.value = false
  else isSubmitBtnDisabled.value = true

  // if (multipleAddPolicySelection.value.length === 1&&val.length == 1) {

  //   console.log(multipleAddPolicySelection,'multipleAddPolicySelection',val,isSubmitBtnDisabled);
  //   addRoleSubmit()
  // }
}

// 当用户手动勾选数据行的 Checkbox 时触发的事件
const handlerAddRoleSelect = (selection:any, row:any) => {
  // 清除 所有勾选项
  // multipleAddPolicyTableRef.value.clearSelection()
  // if(selection.length == 0) return
  // multipleAddPolicyTableRef.value.toggleRowSelection(row,true)
}

const handlerSelect = (selection:any, row:any) => {
  // 清除 所有勾选项
  // multipleTableRef.value.clearSelection()
  // if(selection.length == 0) return
  // multipleTableRef.value.toggleRowSelection(row,true)
}
const nextPage = () => {
  getRolesPolicy(current.value + 1)
}

const prevPage = () => {
  getRolesPolicy(current.value - 1)
}

const refreshData = () => {
  getRolesPolicy(0)
  getAllPolicy(0)
}
const change = () => {
  getRolesPolicy(0)
}

const policychange = () => {
  getAllPolicy(0)
}

//删除权限
const delPolicySubmit = () => {
  
  let policies = multipleSelection.value.map(obj => (obj.id));
  // console.log(multipleSelection.value,policies);
  // return
  
  // let roles = multipleSelection.value.map(obj => ({ role_id: obj.id,client_id: obj.clientDataId}));
  // const url = `http://${window.server.ssoPrefix}/api/access-policy/policies/${multipleSelection.value[0].id}/role-mappings/clients/${query.clientId}`
  const url = `http://${window.server.ssoPrefix}/api/access-policy/clients/${query.clientId}/roles/${query.roleId}/policies`
  const params = {
    // "role_id": query.roleId,
    "action": "unbond",
    'policies':policies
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
    getRolesPolicy(0)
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

//添加权限
const addRoleSubmit = (row) => {

  // const url = `http://${window.server.ssoPrefix}/api/access-policy/policies/${row.id}/role-mappings/clients/${query.clientId}`
  // const params = {
  //   "role_id": query.roleId,
  //   "action": "bond"
  // }

  let policies = multipleAddPolicySelection.value.map(obj => (obj.id));
  // console.log(multipleSelection.value,policies);
  // return
  
  // let roles = multipleSelection.value.map(obj => ({ role_id: obj.id,client_id: obj.clientDataId}));
  // const url = `http://${window.server.ssoPrefix}/api/access-policy/policies/${multipleSelection.value[0].id}/role-mappings/clients/${query.clientId}`
  const url = `http://${window.server.ssoPrefix}/api/access-policy/clients/${query.clientId}/roles/${query.roleId}/policies`
  const params = {
    // "role_id": query.roleId,
    "action": "bond",
    'policies':policies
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
    getRolesPolicy(0)
    // dialogTableVisible.value = false
    dialogTableClose()
    multipleAddPolicyTableRef.value.clearSelection()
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


//查询角色绑定的策略  
const getRolesPolicy = (page: number) => {
  const headers = {
    "Content-Type": "application/json",
    "Accept": "application/json",
    "Ld-Project": window.server.client_name,
    "Authorization": jsCookie.get('Token')
  }
  const params = {
    offset: step.value * page,
    limit: step.value,
    name: search.value
  }
  const url = `http://${window.server.ssoPrefix}/api/access-policy/clients/${query.clientId}/roles/${query.roleId}/policies`
  axios.get(url, {
    params: params,
    headers: headers
  }).then((res) => {
    tableData.value = res.data
  })
}

//查询所有策略
const getAllPolicy = (page: number) => {
  const headers = {
    "Content-Type": "application/json",
    "Accept": "application/json",
    "Ld-Project": window.server.client_name,
    "Authorization": jsCookie.get('Token')
  }
  const params = {
    // offset: step.value * page,
    // limit: step.value,
    name: searchPolicy.value,
    limit: 999,
  }
  axios.get(`http://${window.server.ssoPrefix}/api/access-policy/policies`, {
    headers: headers,
    params: params
  }).then((res) => {
    gridData.value = res.data
  })
}

getRolesPolicy(0)
// getAllPolicy(0)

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

.container {
  display: flex;
  flex-direction: column;
  margin: 0 30px;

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
    // border: 1px soild gray;
    display: flex;
    flex-direction: column;
  }

  .list {
    // border-top: 1px solid gray;
    margin-top: 10px;
  }
}
</style>