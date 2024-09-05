<template>
  <Tutorial :data="sourceData" />
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import Tutorial from '@/components/doc/tutorial.vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()

const sourceData = ref({
  name: t('camera.intrinsic'),
  videos: [
    {
      name: t('camera.intrinsic'),
      url: '/statics/camera/intrinsic.mp4',
      files: [
        {
          name: t('camera.pinhole'),
          url: '/statics/camera/data/pinhole_8_11_3.zip',
          desc: t('camera.pinholeIntroduce'),
        },
        {
          name: t('camera.fisheye'),
          url: '/statics/camera/data/fisheye_8_6_10.7.zip',
          desc: t('camera.fisheyeIntroduce'),
        },
      ],
    },
  ],
})
</script>
