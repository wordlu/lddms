<template>
  <div class="camera-distort">
    <div v-if="props.display === 'text'" class="row">
      <div v-for="(row, i) in cameraCaliStore.distortionMatrix" :key="i" class="item">
        <span class="key-name">{{ keyMap[i] }}</span>
        <el-input
          :key="i"
          v-model="cameraCaliStore.distortionMatrix[i]"
          size="small"
          :disabled="props.inputDisabled" />
      </div>
    </div>
    <div v-else class="row">
      <div v-for="(row, i) in cameraCaliStore.distortionMatrix" :key="i" class="item">
        <span class="key-name">{{ keyMap[i] }}</span>
        <el-input-number
          :key="i"
          v-model="cameraCaliStore.distortionMatrix[i]"
          controls-position="right"
          size="small"
          :disabled="props.inputDisabled" />
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
// import { reactive } from 'vue'
import { useCameraModuleStore } from '@/store/modules/camera_cali_module'
const cameraCaliStore = useCameraModuleStore()
// const inParamsData = reactive({
//   distortion: new Array(5).fill(0),
// })
const keyMap: any = { 0: 'k1', 1: 'k2', 2: 'p1', 3: 'p2', 4: 'k3', 5: 'k4', 6: 'k5', 7: 'k6' }

const props = defineProps({
  inputDisabled: {
    type: Boolean,
    default: true,
  },
  display: {
    type: String,
    default: 'text',
  },
})
</script>

<style lang="scss" scoped>
.row {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
  width: 100%;
  .item {
    width: 136px;
    margin-top: 4px;
    margin-left: 4px;
  }
  :deep(.el-input--small) {
    width: 120px;
  }
  .key-name {
    margin-right: 2px;
  }
}
</style>

<style lang="scss">
.camera-distort .el-input-number--small {
  width: 116px;
}
</style>
