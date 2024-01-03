<template>
  <div class="container">
    <div class="panel">
      <div class="mid-panel">
        <!-- <el-input v-model="search" class="search-bar">
                    <template #prepend>
                        <el-button :icon="Search" />
                    </template>
                </el-input> -->
        <el-input v-model="search" class="search-bar" placeholder="搜索环境名称" @change="change" @input="change"
          :prefix-icon="Search" />
          <div class="mid-group">
            <div class="ver-mid">
              <el-button type="text" :disabled="current + 1 >= currentmax" :icon="ArrowRightBold" @click="nextPage" />
            </div>
            <el-text size="large">{{ current + 1 }}</el-text>
            <div class="ver-mid">
              <el-button type="text" :disabled="current === 0" :icon="ArrowLeftBold" @click="prevPage" />
            </div>
            <div class="ver-mid">
            <el-button type="info" class="info-btn" plain :disabled="isDeleteBtnDisabled" @click="remove" :icon="Delete">删除</el-button>
          </div>
          </div>
        <!-- <div class="mid-group">
          <div class="ver-mid">
            <el-button type="primary" :icon="ArrowRightBold" @click="nextPage" />
          </div>
          <el-text size="large">{{ current }}</el-text>
          <div class="ver-mid">
            <el-button type="primary" :icon="ArrowLeftBold" @click="prevPage" />
          </div>
          <div class="ver-mid">
            <el-button type="info" plain :disabled="isDeleteBtnDisabled" @click="remove">删除</el-button>
          </div>
          <div class="ver-mid">
            <el-button type="primary" @click="create">创建版本</el-button>
          </div>
        </div> -->
      </div>
    </div>
    <div class="list">
      <div class="list-panel">
        <el-table ref="multipleTableRef" :data="tableData" style="width: 100%" @selection-change="handleSelectionChange">
          <el-table-column type="selection" width="55" />
          <el-table-column property="version" label="版本号" width="300">
            <template #default="scope">
              <el-button link @click="rowClicked(scope.row)">{{ scope.row.version }}</el-button>
            </template>
          </el-table-column>
          <el-table-column label="版本名称" width="300">
            <template #default="scope">{{ scope.row.name }}</template>
          </el-table-column>
          <el-table-column label="版本描述" property="description">
          </el-table-column>
          <el-table-column label="创建时间">
            <template #default="scope">{{ formatter(scope.row.created, "yyyy-MM-dd hh:mm:ss") }}</template>
          </el-table-column>
        </el-table>
      </div>
    </div>

  </div>
</template>

<script lang="ts" setup>
import { ref } from "vue"
import { ElTable } from 'element-plus'
// @ts-ignore 
import { ArrowRight, Search, ArrowRightBold, ArrowLeftBold, Delete } from "@element-plus/icons-vue" // eslint-disable-line

const props = defineProps({
  algorithem: String,
  tableData: Array,
})

interface Row {
  version: number
  name: string
  date: string
}

const current = ref(0)
const currentmax = ref(0)
const search = ref('')
const multipleTableRef = ref<InstanceType<typeof ElTable>>()
const multipleSelection = ref<Row[]>([])
const isDeleteBtnDisabled = ref<boolean>(true)

const handleSelectionChange = (val: Row[]) => {
  multipleSelection.value = val
  if (multipleSelection.value.length === 0) isDeleteBtnDisabled.value = true
  else isDeleteBtnDisabled.value = false
}

const nextPage = () => {

}

const prevPage = () => {

}

const remove = () => {

}

const change = () => {
}

const create = () => {
  window.location = "/dmsshell/algorithem/" + props.algorithem + "/version/creation"
}

const rowClicked = (row: Row) => {
  window.location = "/dmsshell/algorithem/" + props.algorithem + "/version/" + row.name
}

const formatter = (thistime: any, fmt: string) => {
  if (!thistime) return '--'
  const isUTC = thistime.indexOf('Z') > -1 ? 'UTC' : ''
  // const isUTC = ""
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

// const tableData = [
//     {
//         version: 1,
//         name: "abcde",
//         date: "2023-1-19"
//     }
// ]

</script>

<style lang="scss" scoped>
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

  .bread-font {
    font-weight: 700;
  }

  .panel {
    margin-top: 15px;
    flex-grow: 1;
    // border: 1px solid transparent;
  }

  .mid-panel {
    display: flex;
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
      // margin: 0 15px;

      .el-button--text {
        color: #FF7900;
      }

      .el-button--text.is-disabled {
        color: rgba(255, 121, 0, 0.4);
      }

      button {
        margin: 0 15px
      }
    }
  }

  .list {
    border-top: 1px solid transparent;
    margin-top: 10px;
  }
}
</style>