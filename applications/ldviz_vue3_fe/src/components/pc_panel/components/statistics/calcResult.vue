<script setup lang="ts">
import { StatResultType, RegionStatType } from '@/store/types/region_stat'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const props = defineProps<{
  statResult: StatResultType
  statParams: RegionStatType
}>()
</script>

<template>
  <!-- :title="t('setting.calcResults')" -->
  <el-descriptions class="result" :column="2" size="small" border>
    <el-descriptions-item :label="t('setting.theoreticalVal')">
      {{ props.statParams.theoreticalVal }}
    </el-descriptions-item>

    <el-descriptions-item :label="t('setting.threshold')">
      {{ props.statParams.threshold }}
    </el-descriptions-item>

    <el-descriptions-item :label="t('setting.curFrameNum')">
      {{ props.statResult.curFrameNum }}
    </el-descriptions-item>

    <el-descriptions-item :label="t('setting.validFrameNum')">
      {{ statResult.validFrameNum }}
    </el-descriptions-item>

    <el-descriptions-item :label="t('setting.pointsNumMean')">
      {{ statResult.pointsNumMean.toFixed(3) }}
    </el-descriptions-item>

    <el-descriptions-item :label="t('setting.distMean')">
      ({{ statResult.distXMean.toFixed(3) }}, {{ statResult.distYMean.toFixed(3) }},{{
        statResult.distZMean.toFixed(3)
      }}, {{ statResult.distIMean.toFixed(3) }})
    </el-descriptions-item>

    <el-descriptions-item :label="t('setting.stdev')">
      {{ statResult.stdevX.toFixed(3) }}
    </el-descriptions-item>

    <el-descriptions-item :label="'x' + t('setting.stdev') + t('setting.amongFrame')">
      {{ statResult.stdevXFrame.toFixed(3) }}
    </el-descriptions-item>

    <el-descriptions-item :label="'x' + t('setting.accuracy')">
      {{ statResult.accuracy.toFixed(3) }}
    </el-descriptions-item>

    <el-descriptions-item :label="'x' + t('setting.precision') + t('setting.amongFrame')">
      {{ statResult.precisionFrame.toFixed(3) }}
    </el-descriptions-item>
  </el-descriptions>
</template>

<style lang="scss" scoped>
.result {
  padding: 0 16px;
}
</style>
