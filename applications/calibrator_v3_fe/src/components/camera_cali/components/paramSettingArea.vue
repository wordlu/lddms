<template>
  <div class="setting_area">
    <!-- 按钮组 -->
    <div class="button_group pt-2 pb-4">
      <SetFiles
        :text="t('cameraCali.loadParamsConfig')"
        @select="selectParams"
        @upload-file="handleUploadFileList" />
      <el-button class="ml-4" type="primary" @click="handleShowExportFileDialog">
        {{ t('cameraCali.exportParamsConfig') }}
      </el-button>
    </div>

    <!-- 参数配置 -->
    <div class="camera_cali_params">
      <el-collapse v-model="activeNames">
        <el-collapse-item :title="t('cameraCali.advancedOpt')" name="1">
          <el-button @click="handleShowReadADVFileDialog">{{
            t('cameraCali.loadAdvancedOptConfig')
          }}</el-button>
          <el-button @click="handleShowExportadVFileDialog">{{
            t('cameraCali.exportAdvancedOptConfig')
          }}</el-button>
        </el-collapse-item>
        <el-collapse-item :title="t('cameraCali.intrinsic')" name="1">
          <IntrinsicArea :inputDisabled="inputDisabledRef" display="input_number"></IntrinsicArea>
        </el-collapse-item>
        <el-collapse-item :title="t('cameraCali.distortion')" name="2">
          <DisortionArea :inputDisabled="inputDisabledRef" display="input_number"></DisortionArea>
        </el-collapse-item>
        <el-collapse-item :title="t('cameraCali.extrinsicMatrix')" name="3">
          <ExtrinsicArea :inputDisabled="inputDisabledRef" display="input_number"></ExtrinsicArea>
        </el-collapse-item>
      </el-collapse>
    </div>
    <!-- 提交 -->
    <div class="submit pt-4">
      <el-button type="primary" :disabled="inputDisabledRef" @click="handleSubmit">
        {{ t('cameraCali.submit') }}</el-button
      >
      <el-button type="info" @click="handleCancel">{{ t('cameraCali.cancel') }}</el-button>
    </div>
  </div>

  <!-- 导出组件 -->
  <ExportFileDialog
    ref="exportDialogRef"
    file-name="camera_data_map_result"
    @update-download-value="handleExportData"></ExportFileDialog>

  <!-- <dataMapConfig ref="dataMapconfigRef"></dataMapConfig> -->
</template>
<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import IntrinsicArea from '@/components/camera_cali/components/intrinsicArea.vue'
import DisortionArea from '@/components/camera_cali/components/distortionArea.vue'
import ExtrinsicArea from '@/components/camera_cali/components/extrinsicMatrixArea.vue'
import ExportFileDialog from '@/components/camera_cali/components/exportFileDialog.vue'
import SetFiles from '@/components/camera_cali/components/setFiles.vue'
import { csvToCameraMatrixArray, downloadFile, readFileAsync } from '@/utils/index'
import { useI18n } from 'vue-i18n'
import { ExcuteJsonDataType } from '@/components/camera_cali/@types'
import { ElMessage, UploadFile, UploadRawFile } from 'element-plus'
import { useCameraModuleStore } from '@/store/modules/camera_cali_module'
import { cameraCaliMapSubmit, getDataMapAdvOpts } from '@/api_v1/camera_source'
import { setPath } from '@/api_v1/data_source'
// import dataMapConfig from './dataMapConfig.vue'

const cameraCaliStore = useCameraModuleStore()
const { t } = useI18n()
// import CameraConfigArea from './cameraConfigArea.vue'
const activeNames = ref<string[]>([])
const dataMapconfigRef = ref()
const exportDialogRef = ref()
const inputDisabledRef = ref<boolean>(false)
const emits = defineEmits<{
  (e: 'updateParamsStatus', value: boolean): void
}>()
//
const caliData = reactive({
  // 是否根据json生成矩阵
  hasCreatedByJson: false,
  // 是否根据csv生成了内参
  hasCreatedInsByCsv: false,
  // 是否根据csv生成了外参
  hasCreatedExsByCsv: false,
  // 是否根据csv生成了畸变参数
  hasCreatedDisByCsv: false,
  //
  optConfig: {} as any,
})

const handleShowReadADVFileDialog = () => {
  dataMapconfigRef.value.setDialogVisible(true)
}
const handleShowExportadVFileDialog = () => {
  downloadFile(
    JSON.stringify(cameraCaliStore.mappingDataOptConfig, null, 2),
    'dataMapConfig.json',
    'application/json'
  )
}

const excuteJsonData: (fileRaw: UploadRawFile | undefined) => Promise<ExcuteJsonDataType> = (
  fileRaw: UploadRawFile | undefined
) => {
  return new Promise((resolve) => {
    if (fileRaw === undefined) resolve({ status: 500 })
    else {
      const reader = new FileReader()
      reader.readAsText(fileRaw)
      reader.onload = (e: any) => {
        try {
          const opts = JSON.parse(e.target.result)
          // radarPreStore.setAdvancedOptsAction(opts)
          resolve({
            status: 200,
            data: opts,
          })
        } catch (err) {
          ElMessage.error(`Parse file failed! Please check the file.${err}`)
          // return true
          resolve({
            status: 500,
          })
        }
      }
    }
  })
}

// 上传文件组件
const handleUploadFileList = async (fileList: UploadFile[]) => {
  if (!fileList.length) return
  for (let i = 0; i < fileList.length; i++) {
    // 处理json
    if (fileList[i].name.includes('json')) {
      const res = await excuteJsonData(fileList[i].raw)
      if (res.status === 200 && res.data) {
        cameraCaliStore.intrinsicMatrix = res.data.intrinsic
        cameraCaliStore.distortionMatrix = res.data.distortion
        if (res.data.gridParam) {
          cameraCaliStore.gridParam = res.data.gridParam
        }
        if (res.data.extrinsic) {
          cameraCaliStore.extrinsicMatrix = res.data.extrinsic
        }
        caliData.hasCreatedByJson = true
      }
    } else if (fileList[i].name.includes('csv')) {
      const fileContent = await readFileAsync(fileList[i])
      const matrixArr = await csvToCameraMatrixArray(fileContent)
      // console.log('matrixArr', matrixArr)
      if (matrixArr.length === 3 && !caliData.hasCreatedInsByCsv) {
        cameraCaliStore.intrinsicMatrix = matrixArr
        caliData.hasCreatedInsByCsv = true
      } else if (matrixArr.length === 5 && !caliData.hasCreatedDisByCsv) {
        cameraCaliStore.distortionMatrix = matrixArr
        caliData.hasCreatedDisByCsv = true
      } else if (matrixArr.length === 4 && !caliData.hasCreatedExsByCsv) {
        cameraCaliStore.extrinsicMatrix = matrixArr
        caliData.hasCreatedExsByCsv = true
      }
    }
  }
  activeNames.value = ['1', '2', '3']
}

const handleShowExportFileDialog = () => {
  exportDialogRef.value.setDialogVisible(true)
}

// 导出参数
const handleExportData = (fileType: string, fileName: string) => {
  if (fileType == 'json') {
    downloadFile(
      JSON.stringify(cameraCaliStore.getDataMapParams, null, 2),
      `${fileName}.json`,
      'application/json'
    )
    exportDialogRef.value.setDialogVisible(false)
  }
}

//
const handleSubmit = async () => {
  const sendParamsRes = await cameraCaliMapSubmit(cameraCaliStore.getDataMapParams)
  if ([200, 201].includes(sendParamsRes.status)) {
    emits('updateParamsStatus', true)
    inputDisabledRef.value = true
    ElMessage.success(t('camera.uploadSuccess'))
  } else {
    ElMessage.error(t('camera.uploadFailed'))
  }
}
//
const handleCancel = () => {
  inputDisabledRef.value = false
  caliData.hasCreatedByJson = false
  caliData.hasCreatedDisByCsv = false
  caliData.hasCreatedExsByCsv = false
  caliData.hasCreatedInsByCsv = false
  emits('updateParamsStatus', false)
}
onMounted(async () => {
  const optRes = await getDataMapAdvOpts()
  if ([200, 201].includes(optRes.status)) {
    cameraCaliStore.mappingDataOptConfig = optRes.data
    // dataMapconfigRef.value.setData(optRes.data)
  }
})

// 单机版,选择服务器的文件
function selectParams(path: string) {
  setPath({ path, type: 'params' }).then(async (res) => {
    const file_type = path.substring(path.lastIndexOf('.'))
    // json文件
    if (file_type === '.json') {
      cameraCaliStore.intrinsicMatrix = res.data.intrinsic
      cameraCaliStore.distortionMatrix = res.data.distortion
      if (res.data.gridParam) {
        cameraCaliStore.gridParam = res.data.gridParam
      }
      if (res.data.extrinsic) {
        cameraCaliStore.extrinsicMatrix = res.data.extrinsic
      }
      caliData.hasCreatedByJson = true
    } else if (file_type === '.csv') {
      // csv格式文件
      const matrixArr = await csvToCameraMatrixArray(res.data)
      if (matrixArr.length === 3 && !caliData.hasCreatedInsByCsv) {
        cameraCaliStore.intrinsicMatrix = matrixArr
        caliData.hasCreatedInsByCsv = true
      } else if (matrixArr.length === 5 && !caliData.hasCreatedDisByCsv) {
        cameraCaliStore.distortionMatrix = matrixArr
        caliData.hasCreatedDisByCsv = true
      } else if (matrixArr.length === 4 && !caliData.hasCreatedExsByCsv) {
        cameraCaliStore.extrinsicMatrix = matrixArr
        caliData.hasCreatedExsByCsv = true
      }
    }
    activeNames.value = ['1', '2', '3']
  })
}
</script>
