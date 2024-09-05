<template>
  <Tutorial :data="sourceData" />
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import Tutorial from '@/components/doc/tutorial.vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
const sourceData = ref({
  name: t('lidar.lidarPre'),
  videos: [
    {
      name: t('lidar.lidarPreVideoIntroduce'),
      url: '/statics/lidar_pre/lidarPreData.mp4',
      files: [
        {
          name: t('lidar.dataSource'),
          url: '/statics/lidar_pre/data/source.zip',
          desc: t('lidar.lidarPreSampleFiles'),
        },
      ],
    },
    {
      name: t('lidar.lidarPreExtendsVideoIntroduce'),
      url: '/statics/lidar_pre/lidarPreDataOperate.mp4',
      files: [
        {
          name: t('lidar.lidarSampling'),
          url: '/statics/lidar_pre/data/downsample.zip',
          desc: t('lidar.lidarSamplingSampleFiles'),
        },
        {
          name: t('lidar.planeClipping'),
          url: '/statics/lidar_pre/data/cutshape.zip',
          desc: t('lidar.planeClippingSampleFiles'),
        },
      ],
    },
  ],
})
</script>
