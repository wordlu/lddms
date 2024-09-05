<template>
  <Tutorial :data="sourceData" />
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import Tutorial from '@/components/doc/tutorial.vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()

const sourceData = ref({
  name: t('gps.lidar2Gps2'),
  videos: [
    {
      name: `${t('gps.lidar2Gps2')}${t('lidar.videoIntroduce')}`,
      url: '/statics/lidar/lidar2gps.mp4',
      files: [
        {
          name: t('gps.lidar2Gps2'),
          url: '/statics/lidar/data/lidarGPS.zip',
          desc: `${t('gps.lidar2Gps2')}${t('lidar.sampleFiles')}`,
        },
      ],
    },
  ],
})
</script>
