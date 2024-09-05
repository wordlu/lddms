<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const props = defineProps<{
  lidar2gpsMat: Array<any>
  gps2lidarMat: Array<any>
  gpsOffset: any
  gpsScale: number
  gpsAltitudeMean: any
  lidarZMean: any
  lidarErr: any
  lidarErrMean: any
}>()
</script>
<template>
  <div class="content navBar">
    <el-descriptions :column="1" direction="vertical" border>
      <el-descriptions-item :label="t('gps.lidar2GpsMat')">
        {{ lidar2gpsMat }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('gps.gps2LidarMat')">
        {{ gps2lidarMat }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('gps.gpsOffset')"> {{ gpsOffset }}</el-descriptions-item>
      <el-descriptions-item :label="t('gps.gpsScale')">
        {{ gpsScale }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('gps.gpsAltitudeMean')">
        {{ gpsAltitudeMean }}</el-descriptions-item
      >
      <el-descriptions-item :label="t('gps.lidarZMean')"> {{ lidarZMean }}</el-descriptions-item>
      <el-descriptions-item :label="t('gps.lidarErr')"> {{ lidarErr }}</el-descriptions-item>
      <el-descriptions-item :label="t('gps.lidarErrMean')">
        {{ lidarErrMean }}
      </el-descriptions-item>
    </el-descriptions>
  </div>
</template>

<style lang="scss" scoped>
.content {
  width: 100%;
  height: 720px;
  overflow-y: auto;
}
</style>
