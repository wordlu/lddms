<!-- 基础信息 -->
<script setup lang="ts">
import { ref } from 'vue'
import { RegionStatType } from '@/store/types/region_stat'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()

const emits = defineEmits<{
  (e: 'change', prop: string, value: number): void
}>()

const props = defineProps<{
  params: RegionStatType
}>()

const width = ref<number>(props.params.width || 0)
const height = ref<number>(props.params.height || 0)
const distance = ref<number>(props.params.distance || 0)
const hResolution = ref<number>(props.params.hResolution || 0)
const vResolution = ref<number>(props.params.vResolution || 0)
const thresholdPct = ref<number>(props.params.thresholdPct || 0)

const changeWidth = (value: number) => {
  emits('change', 'width', value)
}
const changeHeight = (value: number) => {
  emits('change', 'height', value)
}
const changeDistance = (value: number) => {
  emits('change', 'height', value)
}
const changeHResolution = (value: number) => {
  emits('change', 'hResolution', value)
}
const changeVResolution = (value: number) => {
  emits('change', 'vResolution', value)
}
const changeThresholdPct = (value: number) => {
  emits('change', 'thresholdPct', value)
}
</script>
<template>
  <el-descriptions :title="t('setting.targetBoard')">
    <!-- 宽 -->
    <el-descriptions-item :label="t('common.width')">
      <el-input-number v-model="width" size="small" :min="1" :max="9999" @change="changeWidth" />
      <span class="ml-1">m</span>
    </el-descriptions-item>
    <!-- 高 -->
    <el-descriptions-item :label="t('common.height')">
      <el-input-number v-model="height" size="small" :min="1" :max="9999" @change="changeHeight" />
      <span class="ml-1">m</span>
    </el-descriptions-item>
    <!-- 距离 -->
    <el-descriptions-item :label="t('common.distance')">
      <el-input-number
        v-model="distance"
        size="small"
        :min="1"
        :max="9999"
        @change="changeDistance" />
      <span class="ml-1">m</span>
    </el-descriptions-item>
  </el-descriptions>
  <el-divider />
  <el-descriptions :title="t('setting.radarAttr')">
    <!-- 水平分辨率 -->
    <el-descriptions-item :label="t('setting.hResolution')">
      <el-input-number
        v-model="hResolution"
        size="small"
        :min="0"
        :max="100"
        @change="changeHResolution" />
    </el-descriptions-item>
    <!-- 垂直分辨率 -->
    <el-descriptions-item :label="t('setting.hResolution')">
      <el-input-number
        v-model="vResolution"
        size="small"
        :min="0"
        :max="100"
        @change="changeVResolution" />
    </el-descriptions-item>
  </el-descriptions>
  <el-divider />
  <el-descriptions :title="t('setting.effectiveCal')">
    <!-- 阈值百分比 -->
    <el-descriptions-item :label="t('setting.thresholdPer')">
      <el-input-number
        v-model="thresholdPct"
        size="small"
        :min="0"
        :max="100"
        @change="changeThresholdPct" />
    </el-descriptions-item>
  </el-descriptions>
</template>

<style scoped lang="scss">
.el-collapse-item__header {
  background: #e2e2e2;
}

.el-descriptions {
  padding: 0 16px;
}
</style>
