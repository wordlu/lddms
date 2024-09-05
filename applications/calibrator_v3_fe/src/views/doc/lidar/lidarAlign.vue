<template>
  <Tutorial :data="sourceData" />
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import Tutorial from '@/components/doc/tutorial.vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()

const sourceData = ref({
  name: t('lidar.normalAlign'),
  videos: [
    {
      name: t('lidar.normalAlign'),
      url: '/statics/lidar_cali/lidarAlign.mov',
      files: [
        {
          name: `${t('lidar.normalAlign')}`,
          url: '/statics/lidar_cali/data/lidarAlign.zip',
          desc: `${t('lidar.normalAlign')}${t('lidar.sampleFiles')}`,
        },
      ],
    },
    {
      name: t('lidar.fastAlign'),
      url: '/statics/lidar_cali/quickAlign.mov',
      files: [
        {
          name: t('lidar.quickAlign'),
          url: '/statics/lidar_cali/data/fastAlign.zip',
          desc: `${t('lidar.quickAlign')}${t('lidar.sampleFiles')}`,
        },
      ],
    },
  ],
})
</script>
