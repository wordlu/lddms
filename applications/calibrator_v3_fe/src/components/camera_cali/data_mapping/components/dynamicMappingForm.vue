<template>
  <el-button class="ml-2 mt-2" type="primary" @click="handleExportData">{{
    t('camera.exportCali')
  }}</el-button>
  <el-form ref="dynamicMappingFormRef" :model="dynamicMappingForm" class="mt-2 ml-2">
    <el-form-item label="x" prop="x">
      <el-input-number v-model="dynamicMappingForm.x" controls-position="right" size="small" />
    </el-form-item>
    <el-form-item label="y" prop="y">
      <el-input-number v-model="dynamicMappingForm.y" controls-position="right" size="small" />
    </el-form-item>
    <el-form-item label="z" prop="z">
      <el-input-number v-model="dynamicMappingForm.z" controls-position="right" size="small" />
    </el-form-item>
    <el-form-item label="roll" prop="roll">
      <el-input-number v-model="dynamicMappingForm.roll" controls-position="right" size="small" />
    </el-form-item>
    <el-form-item label="pitch" prop="pitch">
      <el-input-number v-model="dynamicMappingForm.pitch" controls-position="right" size="small" />
    </el-form-item>
    <el-form-item label="yaw" prop="yaw">
      <el-input-number v-model="dynamicMappingForm.yaw" controls-position="right" size="small" />
    </el-form-item>
  </el-form>
  <el-button class="ml-2" type="primary" :loading="loadingRef" @click="handleSubmit">
    {{ t('cameraCali.submit') }}
  </el-button>
</template>
<script setup lang="ts">
import { reactive, onMounted, ref } from 'vue'
import { FormInstance } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { useCameraModuleStore } from '@/store/modules/camera_cali_module'
import { matrix4ToTf } from '@/utils/threeControl'
import {
  MediaBaseURL,
  StaticURL,
  cameraCaliMapSubmit,
  handleSubmitMapData,
} from '@/api_v1/camera_source'
import { downloadFile, tfToMatrix4 } from '@/utils'
import { useIndexStore } from '@/store/modules'
const cameraCaliStore = useCameraModuleStore()
const { t } = useI18n()
const dynamicMappingFormRef = ref<FormInstance>()
const dynamicMappingForm = reactive({
  x: 0,
  y: 0,
  z: 0,
  roll: 0,
  pitch: 0,
  yaw: 0,
})
const loadingRef = ref<boolean>(false)

const indexStore = useIndexStore()

onMounted(() => {
  const tfParams = matrix4ToTf(cameraCaliStore.extrinsicMatrix)
  dynamicMappingForm.x = tfParams.x
  dynamicMappingForm.y = tfParams.x
  dynamicMappingForm.z = tfParams.x
  dynamicMappingForm.roll = tfParams.roll
  dynamicMappingForm.yaw = tfParams.yaw
  dynamicMappingForm.pitch = tfParams.pitch
})
//
const handleSubmit = async () => {
  loadingRef.value = true
  const extrinsicMatrix = tfToMatrix4(dynamicMappingForm)
  // 提交内外参畸变参数
  const submitParamsRes = await cameraCaliMapSubmit({
    ...cameraCaliStore.getDynamicMapParams,
    extrinsic: extrinsicMatrix,
  })
  if ([200, 201].includes(submitParamsRes.status)) {
    const res = await handleSubmitMapData(cameraCaliStore.pointPixel)
    if ([200, 201].includes(res.status)) {
      const timeStamp = new Date().getTime()
      const img_url =
        (indexStore.isSingle ? `${StaticURL}${res.mappedImg}` : `${MediaBaseURL}${res.mappedImg}`) +
        `?${timeStamp}`

      cameraCaliStore.updateMappedData(img_url, res.pcColor)
    }
  }

  loadingRef.value = false
}

//
const handleExportData = () => {
  const exportData = {
    // ...dynamicMappingForm,
    ...cameraCaliStore.getDataMapParams,
    extrinsic: tfToMatrix4(dynamicMappingForm),
  }
  downloadFile(JSON.stringify(exportData, null, 2), `dynamicMappingForm.json`, 'application/json')
}
</script>
