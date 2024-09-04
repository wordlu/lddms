<script setup lang="ts">
import { setWsClient } from '@/basic_data/web_socket'
import Header from '@/components/layout/Header.vue'
import PcCanvas from '@/components/pc_canvas/Index.vue'
import PcPanel from '@/components/pc_panel/Index.vue'
import { setBaseUrl } from '@/utils/http'
import { usePcControlStore } from '@/store/modules/pc_control'
import { reactive, ref, nextTick } from 'vue'
import { getStorage } from '@/utils/storage'
// let storage: any = {}
// try {
//   storage = JSON.parse(localStorage.getItem('system_settings') || '{}')
// } catch {
//   storage = {}
// }
const storage = getStorage('system_settings')
const pcControlStore = usePcControlStore()
const ip = storage.ip || location.hostname || 'localhost'
const port = storage.port || location.port || 21811
pcControlStore.ip = ip
pcControlStore.port = port
// 建立socket连接
setWsClient(`ws://${ip}:${port}/ws`)

// 设置请求路径,默认为本机
setBaseUrl(`http://${ip}:${port}`)

interface Data {
  // 是否折叠侧边栏
  isCollapse: boolean
  // 选择的侧边栏
  activePath: string
}

const data = reactive<Data>({
  isCollapse: false,
  activePath: '',
})
const canvasShow = ref()

const canvasHandle = (flag: boolean) => {
  flag ? canvasShow.value.sceneClear() : ''
}
const changExtend = () => {
  data.isCollapse = !data.isCollapse
  pcControlStore.pictureShow = false
  nextTick(() => {
    pcControlStore.pictureShow = true
  })
}
</script>

<template>
  <el-container class="wrapper">
    <el-header class="disable-selector">
      <!-- 顶部区域 -->
      <Header title="LD Viz" />
    </el-header>
    <el-container class="content">
      <!-- 点云展示区域 -->
      <el-main class="wrap">
        <PcCanvas ref="canvasShow" />
      </el-main>
      <!-- 点云操作区域 -->
      <el-aside :width="data.isCollapse ? '64px' : '600px'" class="disable-selector">
        <div class="toggle-button" @click="changExtend">|||</div>
        <PcPanel v-show="!data.isCollapse" @clear-canvas="canvasHandle" />
      </el-aside>
    </el-container>
  </el-container>
</template>
<style scoped lang="scss">
.wrapper {
  height: 100%;
}

.el-header,
.el-main,
.el-aside {
  padding: 0;
}

.content {
  height: calc(100% - 60px);
  .wrap {
    position: relative;
    overflow: hidden;
  }
}
.toggle-button {
  // background-color: $bg-color3;
  font-size: 10px;
  line-height: 24px;
  // color: $text-color1;
  text-align: center;
  letter-spacing: 0.2em;
  cursor: pointer;
}
</style>
<style>
.el-dialog__body {
  min-height: 300px;
}
</style>
