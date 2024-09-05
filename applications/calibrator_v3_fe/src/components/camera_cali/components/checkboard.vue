<template>
  <el-form
    ref="gridFormRef"
    :model="cameraCaliStore.gridParam"
    :rules="gridRules"
    label-width="120px"
    :inline="props.inlineSet">
    <el-form-item :label="t('camera.rowNum')" prop="rowNum" :rules="gridRules.rowNum">
      <el-input-number
        v-model="cameraCaliStore.gridParam.rowNum"
        controls-position="right"
        :min="1"
        :max="100"
        size="small"
        :disabled="props.incAddCaliBtnDisabled"></el-input-number>
    </el-form-item>
    <el-form-item :label="t('camera.colNum')" prop="colNum" :rules="gridRules.colNum">
      <el-input-number
        v-model="cameraCaliStore.gridParam.colNum"
        controls-position="right"
        :min="1"
        :max="100"
        size="small"
        :disabled="props.incAddCaliBtnDisabled"></el-input-number>
    </el-form-item>
    <el-form-item :label="t('camera.gridLength')" prop="gridLength" :rules="gridRules.gridLength">
      <el-input-number
        v-model="cameraCaliStore.gridParam.gridLength"
        controls-position="right"
        :min="1"
        :max="1000"
        size="small"
        :disabled="props.incAddCaliBtnDisabled"></el-input-number>
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { FormInstance } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { useCameraModuleStore } from '@/store/modules/camera_cali_module'
const cameraCaliStore = useCameraModuleStore()
const { t } = useI18n()

const props = defineProps({
  incAddCaliBtnDisabled: {
    type: Boolean,
    defaut: false,
  },
  inlineSet: {
    type: Boolean,
    defaut: false,
  },
})

const gridFormRef = ref<FormInstance>()

// 检测行数
const checkRow = (rule: any, value: number, callback: any) => {
  if (value === cameraCaliStore.gridParam.colNum) {
    callback(new Error(t('camera.rowColErr')))
  }
  callback()
}
// 检测列数
const checkCol = (rule: any, value: number, callback: any) => {
  if (value === cameraCaliStore.gridParam.rowNum) {
    callback(new Error(t('camera.rowColErr')))
  }
  callback()
}
// 定义棋盘参数校验规则
const gridRules = {
  rowNum: [
    { required: true, message: t('camera.requiredField') },
    { validator: checkRow, trigger: 'blur' },
  ],
  colNum: [
    { required: true, message: t('camera.requiredField') },
    { validator: checkCol, trigger: 'blur' },
  ],
  gridLength: [{ required: true, message: t('camera.requiredField') }],
}
// 棋盘参数校验
const getGridFormData = async () => {
  if (!gridFormRef.value) return
  const res = await gridFormRef.value.validate((valid: boolean) => {
    if (valid) {
      return 1
    } else {
      return 0
    }
  })
  return res ? { status: 200, gridParam: cameraCaliStore.gridParam } : { status: 400 }
}

const setGridFormData = (grid: any) => {
  cameraCaliStore.gridParam.colNum = grid.colNum
  cameraCaliStore.gridParam.rowNum = grid.rowNum
  cameraCaliStore.gridParam.gridLength = grid.gridLength
}

defineExpose({ getGridFormData, setGridFormData })
</script>
