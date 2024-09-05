<template>
  <div v-if="props.display === 'text'">
    <div v-for="(row, i) in extrinsicVal" :key="i" class="row">
      <el-input
        v-for="(cell, j) in row"
        :key="j"
        v-model="extrinsicVal[i][j]"
        class="item"
        size="small"
        :disabled="props.inputDisabled" />
    </div>
  </div>
  <div v-else>
    <div v-for="(row, i) in extrinsicVal" :key="i" class="row">
      <el-input-number
        v-for="(cell, j) in row"
        :key="j"
        v-model="extrinsicVal[i][j]"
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
  extrinsic: {
    type: Array<Array<number>>,
    default: [
      [1, 0, 0, 0],
      [0, 1, 0, 0],
      [0, 0, 1, 0],
      [0, 0, 0, 1],
    ],
  },
  display: {
    type: String,
    default: 'text',
  },
})

const extrinsicVal = ref<Array<number[]>>(props.extrinsic)

watch(
  () => props.extrinsic,
  (newVal) => {
    extrinsicVal.value = newVal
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
    width: 120px;
  }
}
</style>
