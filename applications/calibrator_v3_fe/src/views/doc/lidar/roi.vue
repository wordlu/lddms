<template>
  <Tutorial :data="sourceData" />
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import Tutorial from '@/components/doc/tutorial.vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()

const sourceData = ref({
  name: 'ROI',
  videos: [
    {
      name: `ROI${t('lidar.videoIntroduce')}`,
      url: '/statics/lidar/roi.mov',
      files: [
        {
          name: 'ROI',
          url: '/statics/lidar/data/ROI.zip',
          desc: `ROI${t('lidar.sampleFiles')}`,
        },
      ],
    },
  ],
})
</script>
