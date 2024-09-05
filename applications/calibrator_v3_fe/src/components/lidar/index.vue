<template>
  <el-container class="wrapper">
    <el-container class="content">
      <!-- 点云展示区域 -->
      <el-main class="wrap">
        <ThreeScene></ThreeScene>
      </el-main>
      <!-- 点云操作区域 -->
      <el-aside
        v-show="indexStore.configAreaVisible"
        id="pannel-box"
        ref="asideRef"
        width="620px"
        class="disable-selector">
        <TabContents
          :params-tab-name="t('lidar.data')"
          :cali-tab-name="t('lidar.preprocess')"
          :cali-result-tab-name="t('lidar.calibration')">
          <template #params_setting>
            <div>
              <LidarTableArea></LidarTableArea>
            </div>
          </template>
          <template #cali_data>
            <div class="tools pl-0">
              <PcController ref="pcRef"></PcController>
            </div>
            <div class="pre_handle">
              <PreHandleArea></PreHandleArea>
            </div>
          </template>
          <template #cali_result>
            <div class="tools pl-0">
              <PcController></PcController>
            </div>
            <CaliArea></CaliArea>
          </template>
        </TabContents>
        <!-- <PcPanel /> -->
      </el-aside>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { onMounted, watch, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useLidarModule } from '@/store/modules/lidar_module'
import ThreeScene from '@/components/components/threeScene.vue'
import LidarTableArea from './components/source/lidarTable.vue'
import TabContents from '@/components/lidar/components/TabContents.vue'
import PcController from '@/components/pc_contorl/pcControllerNoTab.vue'
import PreHandleArea from './components/perHandle/index.vue'
import CaliArea from './components/cali/index.vue'
import { ElAside } from 'element-plus'
import { useIndexStore } from '@/store/modules'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const pcRef = ref()
const indexStore = useIndexStore()
const lidarStore = useLidarModule()
let router = useRouter()
watch(
  () => router.currentRoute.value,
  () => {
    lidarStore.emptyTable()
  }
)

onMounted(() => {
  // pcRef.value.selModeChange('move')
})
</script>

<style lang="scss" scoped>
.lidar_container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: row;
}
.lidar_visualization_area {
  flex: 1;
  height: 100%;
  position: relative;
  .lidar_photo_area {
    position: absolute;
    top: 0;
    right: 0;
    width: 500px;
    height: 300px;
    z-index: 999;
  }
}
.lidar_config_area {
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
  }
}
</style>
