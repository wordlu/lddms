<template>
  <div v-if="props.display === 'text'">
    <div v-for="(row, i) in cameraCaliStore.intrinsicMatrix" :key="i" class="row">
      <el-input
        v-for="(cell, j) in row"
        :key="j"
        v-model="cameraCaliStore.intrinsicMatrix[i][j]"
        class="item"
        size="small"
        :disabled="props.inputDisabled" />
    </div>
  </div>
  <div v-else>
    <div v-for="(row, i) in cameraCaliStore.intrinsicMatrix" :key="i" class="row">
      <el-input-number
        v-for="(cell, j) in row"
        :key="j"
        v-model="cameraCaliStore.intrinsicMatrix[i][j]"
        class="item"
        size="small"
        controls-position="right"
        :disabled="props.inputDisabled" />
    </div>
  </div>
</template>
<script lang="ts" setup>
// import { reactive } from 'vue'
import { useCameraModuleStore } from '@/store/modules/camera_cali_module'

const cameraCaliStore = useCameraModuleStore()
// const inParamsData = reactive({
//   intrinsic: [new Array(3).fill(0), new Array(3).fill(0), new Array(3).fill(0)],
// })

const props = defineProps({
  inputDisabled: {
    type: Boolean,
    default: true,
  },
  intrinsic: {
    type: Array<Array<number>>,
    default: [new Array(3).fill(0), new Array(3).fill(0), new Array(3).fill(0)],
  },
  display: {
    type: String,
    default: 'text',
  },
})

// const updateIntrinsic = (val: number, i: number, j: number) => {
//   // console.log('change', val, i, j)
//   inParamsData.intrinsic[i][j] = val
// }
</script>

<style lang="scss" scoped>
.row {
  display: flex;
  width: 100%;
  flex-wrap: wrap;
  .item {
    margin-top: 4px;
    margin-left: 4px;
  }
  :deep(.el-input--small) {
    width: 120px;
  }
}
</style>
