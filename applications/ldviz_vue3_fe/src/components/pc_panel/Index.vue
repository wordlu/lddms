<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { usePcControlStore } from '@/store/modules/pc_control'
import Attribute from './components/Attribute.vue'
// import Statistics from './components/Statistics.vue'
import ColorSettings from './components/ColorSettings.vue'
import ConfigSetting from './components/ConfigSetting.vue'
import PcController from './components/PcController.vue'
import About from './components/About.vue'
import { defineEmits, ref } from 'vue'
const emits = defineEmits(['clearCanvas'])

const { t } = useI18n()

const pcControlStore = usePcControlStore()
const clearCanvasEmit = (flag: boolean) => {
  emits('clearCanvas', flag)
}
const about = ref()

function tabChange(name: string) {
  if (name === 'about') {
    about.value.getSoftVersion()
  }
}
</script>
<template>
  <div>
    <PcController />
    <el-tabs
      v-model="pcControlStore.curPanelTab"
      type="border-card"
      class="demo-tabs"
      @tab-change="tabChange">
      <!-- 配置 -->
      <el-tab-pane name="ConfigSetting" :label="t('common.config')">
        <ConfigSetting @clear-canvas="clearCanvasEmit" />
      </el-tab-pane>
      <!-- 属性查看 -->
      <el-tab-pane name="attribute" :label="t('common.selectedData')">
        <Attribute />
      </el-tab-pane>
      <!-- 系统设置 -->
      <el-tab-pane name="displaySettings" :label="t('common.displaySettings')">
        <ColorSettings />
      </el-tab-pane>
      <el-tab-pane name="about" :label="t('common.about')">
        <About ref="about" />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<style scoped>
#pane-attribute {
  height: 100%;
  display: flex;
  flex-direction: column;
}
</style>
<style lang="scss">
.el-tabs {
  height: calc(100% - 24px);
  display: flex;
  flex-direction: column;
}
.el-tabs--border-card {
  .el-tabs__content {
    padding: 0;
    flex: 1;
    flex-basis: 1;
    overflow: auto;
  }
}
</style>
