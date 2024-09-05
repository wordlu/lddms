<template>
  <Tutorial :data="sourceData" />
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import Tutorial from '@/components/doc/tutorial.vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()

const sourceData = ref({
  name: t('camera.extrinsicParam'),
  videos: [
    {
      name: '相机外参标定视频介绍',
      url: '/statics/camera/extrinsic.mp4',
      files: [
        {
          name: t('camera.extrinsicParam'),
          url: '/statics/camera/data/extrinsic.zip',
          desc: `${t('camera.extrinsicParam')}${t('lidar.sampleFiles')}`,
        },
      ],
    },
  ],
})
</script>
