<template>
  <Tutorial :data="sourceData" />
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import Tutorial from '@/components/doc/tutorial.vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()

const sourceData = ref({
  name: t('lidar.targetBoardCali'),
  videos: [
    {
      name: `${t('lidar.targetBoardCali')}${t('lidar.videoIntroduce')}`,
      url: '/statics/lidar_cali/lidar2ground.mp4',
      files: [
        {
          name: t('lidar.targetBoardCali'),
          url: '/statics/lidar_cali/data/toGround.zip',
          desc: `${t('lidar.targetBoardCali')}${t('lidar.sampleFiles')}`,
        },
      ],
    },
  ],
})
</script>
