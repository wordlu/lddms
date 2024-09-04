<!-- 统计分析面板 -->
<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import BasicInfo from './statistics/BasicInfo.vue'
import StatisInfo from './statistics/StatisInfo.vue'
import CalcResult from './statistics/CalcResult.vue'
import { useRegionStatStore } from '@/store/modules/region_stat'

const { t } = useI18n()
const regionStatStore = useRegionStatStore()

const activeNames = ref<string>('basicInfo')

// 响应基础信息的变化
const handleBasicChange = (prop: string, value: number) => {
  ;(regionStatStore[prop as keyof typeof regionStatStore] as any) = value
  sessionStorage.setItem('statParams', JSON.stringify(regionStatStore))
}
</script>

<template>
  <el-collapse v-model="activeNames">
    <!-- 基础信息 -->
    <el-collapse-item name="basicInfo" :title="t('setting.basicInfo')">
      <BasicInfo :params="regionStatStore" @change="handleBasicChange" />
    </el-collapse-item>
    <!-- 统计信息 -->
    <el-collapse-item name="statisInfo" :title="t('setting.statisInfo')">
      <StatisInfo
        :statResult="regionStatStore.statResult"
        @start-stat="regionStatStore.startStat"
        @stop-stat="regionStatStore.stopStat" />
    </el-collapse-item>
    <!-- 计算结果 -->
    <el-collapse-item name="calcResult" :title="t('setting.calcResult')">
      <CalcResult :statResult="regionStatStore.statResult" :statParams="regionStatStore" />
    </el-collapse-item>
  </el-collapse>
</template>

<style scoped lang="scss">
.el-collapse-item__header:deep {
  background: #f8f8f9;
  padding-left: 16px;
}
.el-collapse-item__content:deep {
  padding-top: 12px;
}
</style>

<style>
.el-divider--horizontal {
  margin: 12px 0;
}
.el-collapse-item__header {
  background: #f8f8f9;
  padding-left: 16px;
}
.el-collapse-item__content {
  padding-top: 12px;
}
</style>
