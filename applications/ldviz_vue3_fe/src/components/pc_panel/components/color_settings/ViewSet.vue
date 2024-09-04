<!-- 显示设置 -->
<template>
  <!-- 点云大小 -->
  <div class="item-wrap">
    <div class="mt-4">
      <span class="mr-2 ml-4">{{ t('setting.pointSize') }}</span>
      <el-input-number
        v-model="pointSize"
        size="small"
        :min="0.0001"
        :max="10"
        :step="0.01"
        @change="changePointSize" />
    </div>
    <!-- 观察指示器 -->
    <div class="mt-4">
      <span class="mr-2 ml-4">{{ t('setting.targetArrowSize') }}</span>
      <el-input-number
        v-model="targetArrowSize"
        size="small"
        :min="1"
        :max="100"
        :step="1"
        @change="changeTargetArrowSize" />
    </div>

    <!-- 观察指示器 -->
    <div class="mt-4">
      <span class="mr-2 ml-4">{{ t('setting.view') }}</span>
      <el-checkbox v-model="showGrid" label="网格" @change="handleGridShow" />
      <el-checkbox v-model="showAxes" label="坐标轴" @change="handleAxesShow" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, defineEmits, defineProps } from 'vue'
import { useI18n } from 'vue-i18n'
import { ParamType } from './type'

const { t } = useI18n()

const emits = defineEmits<{
  (e: 'change', params: { [key: string]: string | number | boolean }): void
  (e: 'view-change', params: { [key: string]: any }): void
}>()

const props = defineProps<{
  initVal: ParamType
}>()

const pointSize = ref<number>(props.initVal.pointSize || 0.005) // 点云大小
const targetArrowSize = ref<number>(props.initVal.targetArrowSize || 1) // 观察点大小
const showGrid = ref<boolean>(localStorage.getItem('gridShow') === '1') // 网格显示
const showAxes = ref<boolean>(localStorage.getItem('axisShow') === '1') // 坐标轴显示

// 改变点云大小
const changePointSize = (value: number) => {
  emits('change', { pointSize: value })
}

const changeTargetArrowSize = (value: number) => {
  emits('view-change', { targetArrowSize: value })
}

const handleGridShow = (value: boolean) => {
  emits('view-change', { gridShow: value })
}
const handleAxesShow = (value: boolean) => {
  emits('view-change', { axesShow: value })
}
</script>
