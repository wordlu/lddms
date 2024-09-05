<template>
  <el-container class="wrapper">
    <el-container class="content">
      <!-- 点云展示区域 -->
      <el-main class="wrap">
        <div class="camera_photo_area">
          <PhotoArea></PhotoArea>
        </div>
        <ThreeScene></ThreeScene>
      </el-main>
      <!-- 点云操作区域 -->
      <el-aside
        v-show="indexStore.configAreaVisible"
        id="pannel-box"
        ref="asideRef"
        width="620px"
        class="disable-selector">
        <router-view v-slot="{ Component }" :key="$route.fullPath">
          <component :is="Component" />
        </router-view>
      </el-aside>
    </el-container>
  </el-container>
</template>
<script lang="ts" setup>
import { useRouter } from 'vue-router'
import ThreeScene from '@/components/components/threeScene.vue'
import { ElAside } from 'element-plus'
import PhotoArea from './components/photo_area_new.vue'
import { useCameraModuleStore } from '@/store/modules/camera_cali_module'
import { watch } from 'vue'
import { useIndexStore } from '@/store/modules'

const indexStore = useIndexStore()

const cameraCaliStore = useCameraModuleStore()
let router = useRouter()

watch(
  () => router.currentRoute.value,
  () => {
    cameraCaliStore.updateByRoutesChange()
  }
)
</script>

<style lang="scss" scoped>
.camera_photo_area {
  position: absolute;
  top: 0;
  right: 0;
  width: 500px;
  height: 300px;
  z-index: 999;
}
.camera_config_area {
  min-width: 600px;
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #18314b;
}

.wrap::-webkit-scrollbar {
  width: 0 !important;
}

.wrapper {
  height: 100%;
}
.el-header,
.el-main,
.el-aside {
  padding: 0;
  background-color: #18314b;
}
.el-aside::-webkit-scrollbar {
  display: none;
}
.control-line {
  height: 100%;
  cursor: w-resize;
  float: left;
  position: relative;
  width: 3px;
  background-color: #fff;
}
.control-line::after {
  content: '';
  position: absolute;
  width: 200%;
  height: 200%;
  top: 0;
  left: 0;
  transform-origin: 0 0;
  border-width: 1px;
  border-style: solid;
  transform: scale(0.5, 0.5);
  border-radius: 1px;
  box-sizing: border-box;
  background: #18314b;
  border-color: #18314b;
}
.content {
  height: 100%;
  .wrap {
    position: relative;
    z-index: 1;
  }
}
</style>
