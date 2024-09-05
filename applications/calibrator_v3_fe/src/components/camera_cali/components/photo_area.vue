<template>
  <div v-if="cameraCaliStore.imgSrc === ''"></div>
  <img v-else :src="cameraCaliStore.imgSrc" alt="" class="img_class" />
</template>

<script setup lang="ts">
import { useCameraModuleStore } from '@/store/modules/camera_cali_module'
const cameraCaliStore = useCameraModuleStore()
</script>

<style scoped lang="scss">
.img_class {
  width: 100%;
}
</style>
