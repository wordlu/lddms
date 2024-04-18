<script setup lang="ts">
import { ref } from 'vue'
import { Search , Refresh , Plus , Delete , Right , Upload , ArrowLeftBold , DocumentCopy , FolderOpened , Tickets } from '@element-plus/icons-vue'
import { useRouter , useRoute } from 'vue-router'
import { findAll } from '../api/jsonApi'
import { openMessageBox } from '../components/common/messageBox'


const route = useRoute()

const tags = ref()
const name = ref(route.params.name)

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

const gettags= async ()=>{
  await findAll('tags',{endpoint:route.params.id,bucket:route.params.objectId,name:name.value}).then((res: any)=>{
    tags.value = res.data.data
  }).catch((err: any)=>{
    console.log(err,'err')
  })
}

gettags()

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
  <div id="tags">
    <div class="tags-header">
      <span class="tags-header-title">
        {{ name }}
      </span>
    </div>

    <div class="tags-search">
      <div></div>
      <div>
        <el-button @click="gettags" :icon="Refresh"></el-button>
        <!-- <el-button color="#EB4747" :icon="Delete" @click="openMessageBox($t(`common['系统提示']`),$t(`overview['暂不支持该功能']`))"></el-button>
        <el-button class="createBucket" :icon="Plus" color="#FF7900" @click="openMessageBox($t(`common['系统提示']`),$t(`overview['暂不支持该功能']`))">{{$t(`overview['创建文件夹']`)}}</el-button>
        <el-button type="primary" @click="openMessageBox($t(`common['系统提示']`),$t(`overview['暂不支持该功能']`))">
          {{$t(`overview['上传']`)}}
          <el-icon class="el-icon--right"><Upload /></el-icon>
        </el-button> -->
      </div>
    </div>

    <div class="tags-container">
      <div class="attr">
        <el-card class="box-card">
          <template #header>
            <div class="card-header">
              <span>{{$t(`common['属性']`)}}</span>
            </div>
          </template>
          <div style="height: 200px;"></div>
        </el-card>
      </div>

      <div class="tags" style="margin-top: 10px;">
        <el-card class="box-card">
          <template #header>
            <div class="card-header">
              <span>{{$t(`common['标签']`)}}</span>
            </div>
          </template>
          <div style="height: 200px;"></div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<style lang="scss">
#tags{
  .el-divider--horizontal{
    margin: 7px 0px!important;
  }
  .tags-header{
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

  .tags-search{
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

  .tags-container{
    padding: 0 24px;
    max-width: 1500px;
  }
}
</style>../components/common/messageBox