<template>
  <Tutorial :data="sourceData" />
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import Tutorial from '@/components/doc/tutorial.vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()

const sourceData = ref({
  name: t('common.displaySettings'),
  videos: [
    {
      name: t('common.displaySettings'),
      url: '/statics/lidar/display.mov',
    },
  ],
})
</script>
