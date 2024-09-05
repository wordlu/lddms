<template>
  <Tutorial :data="sourceData" />
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import Tutorial from '@/components/doc/tutorial.vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()

const sourceData = ref({
  name: t('camera.dataMap'),
  videos: [
    {
      name: `${t('camera.dataMap')}${t('lidar.videoIntroduce')}`,
      url: '/statics/camera/datamap.mp4',
      files: [
        {
          name: t('camera.dataMap'),
          url: '/statics/camera/data/datamap.zip',
          desc: `${t('camera.dataMap')}${t('lidar.sampleFiles')}`,
        },
      ],
    },
  ],
})
</script>
