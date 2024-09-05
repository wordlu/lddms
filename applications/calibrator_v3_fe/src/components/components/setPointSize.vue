<script setup lang="ts">
import { useI18n } from 'vue-i18n'

import BeatutifyContent from './beatutifyContent.vue'
import { reactive, computed, onMounted } from 'vue'

const cellSizeOptions = [
  { value: 0.5, label: 0.5 },
  { value: 1, label: 1 },
  { value: 5, label: 5 },
  { value: 10, label: 10 },
  { value: 25, label: 25 },
  { value: 50, label: 50 },
  { value: 100, label: 100 },
]

const gridSizeOptions = [
  { value: 5, label: 5 },
  { value: 10, label: 10 },
  { value: 25, label: 25 },
  { value: 50, label: 50 },
  { value: 100, label: 100 },
  { value: 200, label: 200 },
  { value: 500, label: 500 },
]

const { t } = useI18n()
const lang = localStorage.getItem('lang') || 'zh-CN'

const widthLimtComp = computed(() => {
  return lang === 'zh-CN' ? 100 : 150
})

const emits = defineEmits<{
  (e: 'change-prop', key: string, value: any): void
  (e: 'init-props', params: any): void
}>()

// 获取localStorage保存的值
function getStorage() {
  let storage
  try {
    storage = JSON.parse(localStorage.getItem('display_settings') || '{}')
  } catch {
    storage = {}
  }
  // 设置默认值:固定颜色自动赋色
  if (storage.axisFontSize === undefined) storage.axisFontSize = 1
  if (storage.cellSize === undefined) storage.cellSize = 5
  if (storage.gridSize === undefined) storage.gridSize = 500
  if (storage.axisFontVisible === undefined) storage.axisFontVisible = true
  if (storage.gridVisible === undefined) storage.gridVisible = true
  if (storage.xyzAxisVible === undefined) storage.xyzAxisVible = true
  if (storage.pointSize === undefined) storage.pointSize = 0.055
  if (storage.indicatorSize === undefined) storage.indicatorSize = 1
  return storage
}
const storageVal = getStorage()

const displayParams = reactive({
  pointSize: storageVal.pointSize || 0.055, // 点云大小
  axisFontSize: storageVal.axisFontSize || 1, // 刻度字体
  cellSize: storageVal.cellSize || 5, // 单元格长度
  gridSize: storageVal.gridSize || 500, // 网格大小
  axisFontVisible: storageVal.axisFontVisible, // 坐标轴字体是否可见
  gridVisible: storageVal.gridVisible, // 网格单元格是否可见
  xyzAxisVible: storageVal.xyzAxisVible, // 辅助坐标轴是否可见
  configAreaVisible: true, // 配置区域是否可见: 不存储, 每次刷新默认为true
  xyzGridLableMethods: 1, // 坐标轴展示方式: 不存储, 每次刷刷新默认为1
  indicatorSize: storageVal.indicatorSize || 1, // 观察点指示器大小
})

onMounted(() => {
  emits('init-props', displayParams)
})

// 改变点云大小
const changePointSize = (value: number) => {
  handlePropChange('pointSize', value)
}

const setGridaxisFontSize = (value: number) => {
  handlePropChange('axisFontSize', value)
}

const changeAxisFontVisible = (value: boolean) => {
  handlePropChange('axisFontVisible', value)
}

const changeGridCellVisible = (value: boolean) => {
  handlePropChange('gridVisible', value)
}

const changeXYZaxisVible = (value: boolean) => {
  handlePropChange('xyzAxisVible', value)
}

const changeXYZGridLableMethods = (value: number) => {
  handlePropChange('xyzGridLableMethods', value)
}

const setGridAxisCellSize = (val: number) => {
  handlePropChange('cellSize', val)
}

const setGridAxisGridSize = (val: number) => {
  handlePropChange('gridSize', val)
}

const setConfigAreaVisible = (val: boolean) => {
  handlePropChange('configAreaVisible', val)
}

const setIndicatorSize = (val: number) => {
  handlePropChange('indicatorSize', val)
}

function handlePropChange(key: string, value: any) {
  emits('change-prop', key, value)
  storageVal[key] = value
  if (storageVal) {
    localStorage.setItem('display_settings', JSON.stringify(storageVal))
  }
}
</script>
<template>
  <!-- 修改点云大小 -->
  <div class="flex mt-3 ml-4 disable-selector config_area_header">
    <BeatutifyContent
      :content="t('common.pointSize')"
      :width-limit="widthLimtComp"></BeatutifyContent>
    <el-input-number
      v-model="displayParams.pointSize"
      :max="1"
      :min="0.001"
      :step="0.01"
      autocomplete="off"
      size="small"
      controls-position="right"
      @keydown.stop
      @change="changePointSize" />
  </div>

  <div class="flex mt-3 ml-4">
    <BeatutifyContent
      :content="t('common.axisFontSize')"
      :width-limit="widthLimtComp"
      :more-class="'mr-2'"></BeatutifyContent>
    <el-input-number
      v-model="displayParams.axisFontSize"
      :min="0.1"
      :max="10"
      :step="0.1"
      autocomplete="off"
      size="small"
      controls-position="right"
      @keydown.stop
      @change="setGridaxisFontSize" />
  </div>

  <div class="item-wrap flex mt-2 ml-4">
    <BeatutifyContent
      :content="t('common.axisCellSize')"
      :width-limit="widthLimtComp"
      :more-class="'mr-2 mt-1 '"></BeatutifyContent>
    <el-select v-model="displayParams.cellSize" size="small" @change="setGridAxisCellSize">
      <el-option
        v-for="(color, Cindex) in cellSizeOptions"
        :key="Cindex"
        :label="color.label"
        :value="color.value" />
    </el-select>
  </div>
  <div class="item-wrap flex mt-2 ml-4">
    <BeatutifyContent
      :content="t('common.gridSize')"
      :width-limit="widthLimtComp"
      :more-class="'mr-2 mt-1 '"></BeatutifyContent>
    <el-select v-model="displayParams.gridSize" size="small" @change="setGridAxisGridSize">
      <el-option
        v-for="(color, Cindex) in gridSizeOptions"
        :key="Cindex"
        :label="color.label"
        :value="color.value" />
    </el-select>
  </div>

  <div class="item-wrap flex mt-2 ml-4">
    <BeatutifyContent
      :content="t('common.axisFontVisible')"
      :width-limit="widthLimtComp"
      :more-class="'mr-2 mt-1'"></BeatutifyContent>
    <el-switch v-model="displayParams.axisFontVisible" @change="changeAxisFontVisible" />
  </div>
  <div class="item-wrap flex mt-2 ml-4">
    <BeatutifyContent
      :content="t('common.gridCellVisible')"
      :width-limit="widthLimtComp"
      :more-class="'mr-2 mt-1'"></BeatutifyContent>
    <el-switch v-model="displayParams.gridVisible" @change="changeGridCellVisible" />
  </div>
  <div class="item-wrap flex mt-2 ml-4">
    <BeatutifyContent
      :content="t('common.xyzAxisVible')"
      :width-limit="widthLimtComp"
      :more-class="'mr-2 mt-1'"></BeatutifyContent>
    <el-switch v-model="displayParams.xyzAxisVible" @change="changeXYZaxisVible" />
  </div>
  <div class="item-wrap flex mt-2 ml-4">
    <BeatutifyContent
      :content="t('common.configAreaVisible')"
      :width-limit="widthLimtComp"
      :more-class="'mr-2 mt-1'"></BeatutifyContent>
    <el-switch v-model="displayParams.configAreaVisible" @change="setConfigAreaVisible" />
  </div>
  <div class="item-wrap flex mt-2 ml-4">
    <BeatutifyContent
      :content="t('common.xyzGridLableMethods')"
      :width-limit="widthLimtComp"
      :more-class="' mt-1'"></BeatutifyContent>
    <el-radio-group
      v-model="displayParams.xyzGridLableMethods"
      class="ml-1"
      @change="changeXYZGridLableMethods">
      <el-radio :label="1">XY</el-radio>
      <el-radio :label="2">YZ</el-radio>
      <el-radio :label="3">XZ</el-radio>
    </el-radio-group>
  </div>
  <div class="item-wrap flex mt-2 ml-4">
    <BeatutifyContent
      :content="t('common.indicatorSize')"
      :width-limit="widthLimtComp"
      :more-class="' mt-1'"></BeatutifyContent>
    <el-input-number
      v-model="displayParams.indicatorSize"
      :min="1"
      :max="100"
      :step="1"
      autocomplete="off"
      size="small"
      controls-position="right"
      @keydown.stop
      @change="(val: number)=>setIndicatorSize(val)" />
  </div>
</template>
<style scoped lang="scss">
:deep(.el-radio) {
  margin-right: 4px;
}
</style>
