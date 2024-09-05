<template>
  <div v-if="props.display === 'text'">
    <div v-for="(row, i) in matrix4Ref" :key="i" class="row">
      <el-input
        v-for="(cell, j) in row"
        :key="j"
        v-model="matrix4Ref[i][j]"
        class="item"
        size="small"
        :disabled="props.inputDisabled" />
    </div>
  </div>
  <div v-else>
    <div v-for="(row, i) in matrix4Ref" :key="i" class="row">
      <el-input-number
        v-for="(cell, j) in row"
        :key="j"
        v-model="matrix4Ref[i][j]"
        class="item"
        size="small"
        controls-position="right"
        :disabled="props.inputDisabled" />
    </div>
  </div>
</template>
<script lang="ts" setup>
import { ref, watch } from 'vue'

const props = defineProps({
  inputDisabled: {
    type: Boolean,
    default: true,
  },
  data: {
    type: Array<Array<number>>,
    default: [
      new Array(4).fill(0),
      new Array(4).fill(0),
      new Array(4).fill(0),
      new Array(4).fill(0),
    ],
  },
  display: {
    type: String,
    default: 'text',
  },
})

const matrix4Ref = ref<Array<Array<number>>>(props.data)

// const updateIntrinsic = (val: number, i: number, j: number) => {
//   // console.log('change', val, i, j)
//   inParamsData.intrinsic[i][j] = val
// }

watch(
  () => props.data,
  () => {
    matrix4Ref.value = props.data
  }
)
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
    width: 60px;
  }
}
</style>
