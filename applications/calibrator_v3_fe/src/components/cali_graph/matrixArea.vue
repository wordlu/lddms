<template>
  <div class="matrix_container">
    <p
      v-for="(item, index) in matrixArr"
      :key="index"
      :index="index"
      class="matrix_container_content">
      <el-input-number
        :model-value="matrix[index]"
        :min="-9999"
        :max="9999"
        controls-position="right"
        size="small"
        @change="(val:number)=>handleChange(val, index)">
      </el-input-number>
    </p>
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue'
const props = defineProps<{
  matrix: any
}>()

const matrixArr = ref<Array<number>>(new Array(16).fill(0))
const getMatrixArr = () => {
  return matrixArr.value
}
const setMatrixArr = (val: Array<number>) => {
  if (!val || val.length !== 16) {
    return
  }
  matrixArr.value = val
}
const resetMatrixArr = () => {
  matrixArr.value = new Array(16).fill(0)
}

const emits = defineEmits<{
  (e: 'updateMatrix', value: number, id: number): void
}>()
const handleChange = (val: number, idx: number) => {
  emits('updateMatrix', val, idx)
}

defineExpose({ getMatrixArr, setMatrixArr, resetMatrixArr })
</script>
<style scoped lang="scss">
.matrix_container {
  width: 620px;
  display: flex;
  flex-wrap: wrap;
  .matrix_container_content {
    margin-right: 5px;
    margin-bottom: 4px;
  }
}
</style>
