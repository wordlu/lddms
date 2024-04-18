<script setup lang="ts">
import { ref } from 'vue'
import { Search , Refresh , Plus , Delete , Right , Upload , ArrowLeftBold , DocumentCopy , FolderOpened , Tickets } from '@element-plus/icons-vue'
import { useRouter , useRoute } from 'vue-router'
import { ElTable } from 'element-plus'
import { findAll } from '../api/jsonApi'
import { openMessageBox } from '../components/common/messageBox'

const route = useRoute()

const objectId = ref(route.params.objectId)

const router = useRouter()
 
const input = ref()

const loading = ref(false)

interface User {
  date: string
  name: string
  address: string
  type?: string
  size?: number
}

const objects = ref()
const levelUpPath = ref(({} as any))
const activePath = ref('')
const activeLeve = ref(-1)

const multipleTableRef = ref<InstanceType<typeof ElTable>>()
const multipleSelection = ref<User[]>([])
const handleSelectionChange = (val: User[]) => {
  multipleSelection.value = val
}

//上传文件大小转换
function byteChange(byte:number) {
  if (!byte) return;
  let size = "";
  if (byte < 0.1 * 1024) {
    // 小于0.1KB 则转化成B
    size = byte.toFixed(2) + "B";
  } else if (byte < 0.1 * 1024 * 1024) {
    // 小于0.1MB 则转换成KB
    size = (byte / 1024).toFixed(2) + "KB";
  } else if (byte < 0.1 * 1024 * 1024 * 1024) {
    // 小于0.1GB 则转换成MB
    size = (byte / (1024 * 1024)).toFixed(2) + "MB";
  } else if (byte < 0.1 * 1024 * 1024 * 1024 * 1024) {
    // 小于0.1TB 则转换成GB
    size = (byte / (1024 * 1024 * 1024)).toFixed(2) + "GB";
  } else if (byte < 0.1 * 1024 * 1024 * 1024 * 1024 * 1024) {
    // 小于0.1PB 则转换成TB
    size = (byte / (1024 * 1024 * 1024 * 1024)).toFixed(2) + "TB";
  } else if (byte < 0.1 * 1024 * 1024 * 1024 * 1024 * 1024 * 1024) {
    // 小于0.1EB 则转换成PB
    size = (byte / (1024 * 1024 * 1024 * 1024 * 1024)).toFixed(2) + "PB";
  } else if (byte < 0.1 * 1024 * 1024 * 1024 * 1024 * 1024 * 1024 * 1024) {
    // 小于0.1ZB 则转换成EB
    size =
      (byte / (1024 * 1024 * 1024 * 1024 * 1024 * 1024)).toFixed(2) + "EB";
  } else if (
    byte <
    0.1 * 1024 * 1024 * 1024 * 1024 * 1024 * 1024 * 1024 * 1024
  ) {
    // 小于0.1YB 则转换成ZB
    size =
      (byte / (1024 * 1024 * 1024 * 1024 * 1024 * 1024 * 1024)).toFixed(2) +
      "ZB";
  }
  return size;
}

const getObjects= async ()=>{
  loading.value = true
  await findAll('objects',{endpoint:route.params.id,bucket:route.params.objectId,prefix:activePath.value}).then((res: any)=>{
    objects.value = res.data.data
    loading.value = false
  }).catch((err: any)=>{
    console.log(err,'err')
  })
}

getObjects()

const rowClick=(row:any)=>{
  if(row.attributes.prefix){
    activePath.value = row.attributes.prefix
    try{
      getObjects()
      activeLeve.value++
      levelUpPath.value[Object.keys(levelUpPath.value).length] = activePath.value
    }catch(error){
      activePath.value = levelUpPath.value
      console.error('error:',error)
    }
  }else{
    toTags(row.attributes.name)
  }
}

const backPath=()=>{
  if(!loading.value){
    activePath.value = levelUpPath.value[activeLeve.value-1]
    try{
      getObjects()
      delete levelUpPath.value[activeLeve.value]
      activeLeve.value--
    }catch(error){
      activePath.value = levelUpPath.value[activeLeve.value]
      console.error('error:',error)
    }
  }
}

const toTags=(name:string)=>{
  router.push({
    name:'tags',
    params:{
      id:route.params.id,
      objectId:route.params.objectId,
      name:name
    }
  })
}

function formatter(thistime:any, fmt:any) {
  if (!thistime) return '--'
  const isUTC = thistime.indexOf('Z') > -1 ? '' : ''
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
      fmt = fmt.replace(RegExp.$1, (RegExp.$1.length === 1) ? ((o as any)[k]) : (('00' + (o as any)[k]).substr(('' + (o as any)[k]).length)))
    }
  }
  return fmt
}

</script>

<template>
  <div id="objects">
    <div class="objects-header">
      <span class="objects-header-title">
        {{objectId}}
      </span>
    </div>

    <div class="objects-search">
      <!-- <el-input
        v-model="input"
        class="w-50 m-2 objects-search-input"
        :placeholder="$t(`overview['搜索文件名称']`)"
        :prefix-icon="Search"
      /> -->
      <div>
        <el-button @click="getObjects" :icon="Refresh"></el-button>
        <!-- <el-button color="#EB4747" :icon="Delete" @click="openMessageBox($t(`common['系统提示']`),$t(`overview['暂不支持该功能']`))"></el-button>
        <el-button class="createBucket" :icon="Plus" color="#FF7900" @click="openMessageBox($t(`common['系统提示']`),$t(`overview['暂不支持该功能']`))">{{$t(`overview['创建文件夹']`)}}</el-button>
        <el-button type="primary">
          {{$t(`overview['上传']`)}}
          <el-icon class="el-icon--right"><Upload /></el-icon>
        </el-button> -->
      </div>
    </div>

    <div class="objects-container">
      <div class="path-container">
        <div class="back" @click="backPath">
          <el-icon><ArrowLeftBold /></el-icon>
        </div>
        <div class="pacth">
          /{{ activePath }}
        </div>
        <!-- <div class="copy">
          <el-icon><DocumentCopy /></el-icon>
        </div> -->
      </div>

      <div class="objects-list" style="margin-top: 10px;">
        <el-table
          ref="multipleTableRef"
          :data="objects"
          style="width: 100%;height: 69vh;"
          @row-click="rowClick"
          @selection-change="handleSelectionChange"
          v-loading="loading">
          <el-table-column type="selection" width="55" />
          <el-table-column width="50">
            <template #default="scope">
              <el-icon v-if="scope.row.attributes.prefix"><FolderOpened /></el-icon>
              <el-icon v-else><Tickets /></el-icon>
            </template>
          </el-table-column>
          <el-table-column property="attributes.name" :label="$t(`overview['名称']`)" width="400">
            <template #default="scope">
              {{ scope.row.attributes.name?scope.row.attributes.name.substring(activePath?activePath.length:''):scope.row.attributes.prefix.substring(activePath?activePath.length:'') }}
            </template>
          </el-table-column>
          <el-table-column :label="$t(`overview['大小']`)" width="200">
            <template #default="scope">
              {{ byteChange(scope.row.attributes.size) }}
            </template>
          </el-table-column>
          <el-table-column :label="$t(`common['修改时间']`)">
            <template #default="scope">{{ formatter(scope.row.attributes['last-modified'],"yyyy-MM-dd hh:mm:ss") }}</template>
          </el-table-column>
          <el-table-column property="address" :label="$t(`overview['用途描述']`)" show-overflow-tooltip />
        </el-table>
      </div>
    </div>
  </div>
</template>

<style lang="scss">
#objects{
  .el-divider--horizontal{
    margin: 7px 0px!important;
  }
  .objects-header{
    height: 72px;
    padding: 0px 24px;
    display: flex;
    align-items: center;
    &-title{
      color: var(--01-netural-n-700, #2D2F39);
      /* Header/text-3xl/CN-Medium */
      font-family: PingFang SC;
      font-size: 28px;
      font-style: normal;
      font-weight: 550;
      line-height: 40px; /* 142.857% */
    }
  }

  .objects-search{
    max-width: 1500px;
    padding: 4px 24px 24px;
    display: flex;
    justify-content: space-between;
    &-input{
      width: 400px;
    }
    .createBucket{
      color: #ffffff!important;
    }
  }

  .objects-container{
    padding: 0 24px;
    max-width: 1500px;
    .path-container{
      display: flex;
      border: #EAEDEE 1px solid;
      justify-content: space-between;
      align-items: center;
      .back{
        padding: 8px 15px;
        border-right:  #EAEDEE 2px solid;
        display: flex;
        align-items: center;
        cursor: pointer;
      }
      .pacth{
        padding: 8px 15px;
        color: #969FA8;
        font-size: 12px;
        font-weight: 600;
        flex: 1;
      }
      .copy{
        padding: 8px 15px;
        border-left:  #EAEDEE 2px solid;
        display: flex;
        align-items: center;
      }
    }
  }
}
</style>../components/common/messageBox