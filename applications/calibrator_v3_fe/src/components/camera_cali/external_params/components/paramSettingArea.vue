<template>
  <div class="setting_area">
    <!-- 按钮组 -->
    <div class="button_group pt-2 pb-4">
      <el-button type="primary" @click="handleShowReadFileDialog">
        {{ t('cameraCali.loadParamsConfig') }}
      </el-button>
      <el-button type="primary" @click="handleShowExportFileDialog">{{
        t('cameraCali.exportParamsConfig')
      }}</el-button>
    </div>
    <!-- 参数配置 -->
    <div class="camera_cali_params">
      <el-collapse v-model="activeNames">
        <el-collapse-item :title="t('cameraCali.advancedOpt')" name="0">
          <div class="pt-2">
            <el-button @click="handleShowAdvancedDialog">{{
              t('cameraCali.loadAdvancedOptConfig')
            }}</el-button>
            <el-button @click="exportAdvancedOptConfig">{{
              t('cameraCali.exportAdvancedOptConfig')
            }}</el-button>
          </div>
        </el-collapse-item>
        <el-collapse-item :title="t('cameraCali.intrinsic')" name="1">
          <IntrinsicArea :inputDisabled="inputDisabledRef" display="input_number"></IntrinsicArea>
        </el-collapse-item>
        <el-collapse-item :title="t('cameraCali.distortion')" name="2">
          <DisortionArea :inputDisabled="inputDisabledRef" display="input_number"></DisortionArea>
        </el-collapse-item>
        <el-collapse-item :title="t('cameraCali.chessboardParam')" name="3">
          <CheckBoardArea
            ref="checkBoardRef"
            :inc-add-cali-btn-disabled="inputDisabledRef"></CheckBoardArea>
        </el-collapse-item>
      </el-collapse>
    </div>
    <!-- 提交 -->
    <div class="submit pt-4">
      <el-button type="primary" :disabled="inputDisabledRef" @click="handleSubmit">{{
        t('cameraCali.submit')
      }}</el-button>
      <el-button type="info" @click="handleCancel">{{ t('cameraCali.cancel') }}</el-button>
    </div>
  </div>
  <!-- 上传组件 -->
  <UploadFileDialog
    ref="uploadFileDialogRef"
    accept-file-type=".json"
    :file-num-limit="1"
    :dialogVisible="caliData.dialogVisible"
    :progressVal="caliData.progressVal"
    @send-cancel="handleCloseDialog"
    @update-file-list="handleUploadFileList"></UploadFileDialog>
  <!-- 导出组件 -->
  <ExportFileDialog
    ref="exportDialogRef"
    file-name="camera_cali_extrinsic_result"
    :csv-radio-visible="false"
    @update-download-value="handleExportData"></ExportFileDialog>
  <!-- 高级选项导出框 -->
  <CameraCaliAdvancedDialog ref="advancedOptRef"></CameraCaliAdvancedDialog>

  <!-- 选择文件组件 -->
  <SelectFile v-if="showSelectFile" @close="showSelectFile = false" @confirm="handleConfirmFile" />
</template>
<script setup lang="ts">
import { ref, reactive } from 'vue'
import IntrinsicArea from '@/components/camera_cali/components/intrinsicArea.vue'
import DisortionArea from '@/components/camera_cali/components/distortionArea.vue'
import CheckBoardArea from '@/components/camera_cali/components/checkboard.vue'
import UploadFileDialog from '@/components/camera_cali/components/uploadFileDialog.vue'
import ExportFileDialog from '@/components/camera_cali/components/exportFileDialog.vue'
import CameraCaliAdvancedDialog from '@/components/camera_cali/components/cameraCaliAdvancedDialog.vue'
import SelectFile from '@/components/common/SelectFile.vue'
import { csvToCameraMatrixArray, downloadFile, readFileAsync } from '@/utils/index'
import { useI18n } from 'vue-i18n'
import { ExcuteJsonDataType } from '@/components/camera_cali/@types'
import { ElMessage, UploadFile, UploadRawFile } from 'element-plus'
import { useCameraModuleStore } from '@/store/modules/camera_cali_module'
import { useIndexStore } from '@/store/modules'
import { submitCaliParams } from '@/api_v1/camera_source'
import { setPath } from '@/api_v1/data_source'

const cameraCaliStore = useCameraModuleStore()
const indexStore = useIndexStore()
const { t } = useI18n()
// import CameraConfigArea from './cameraConfigArea.vue'
const activeNames = ref<string[]>([])
const exportDialogRef = ref()
const advancedOptRef = ref()
const uploadFileDialogRef = ref()
const checkBoardRef = ref()
const inputDisabledRef = ref<boolean>(false)

const showSelectFile = ref<boolean>(false) // 控制选择服务器文件弹窗

const emits = defineEmits<{
  (e: 'updateParamsStatus', value: boolean): void
}>()
//
const caliData = reactive({
  // 上传组件展示状态
  dialogVisible: false,
  // 上传进度
  progressVal: 0,
  // 是否根据json生成矩阵
  hasCreatedByJson: false,
  // 是否根据csv生成了内参
  hasCreatedInsByCsv: false,
  // 是否根据csv生成了外参
  hasCreatedExsByCsv: false,
  // 是否根据csv生成了畸变参数
  hasCreatedDisByCsv: false,
})
//
const handleShowReadFileDialog = () => {
  if (indexStore.isSingle) {
    showSelectFile.value = true
  } else {
    caliData.dialogVisible = true
    caliData.progressVal = 0
    uploadFileDialogRef.value.onErrorHandler()
  }
}
// 关闭上传文件对话框
const handleCloseDialog = () => {
  caliData.dialogVisible = false
  caliData.progressVal = 0
  uploadFileDialogRef.value.onErrorHandler()
}
//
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
      setParams(res)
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
      }
    }
  }
  handleCloseDialog()
  uploadFileDialogRef.value.onErrorHandler()
  activeNames.value = ['1', '2', '3']
}
//
const handleShowExportFileDialog = () => {
  exportDialogRef.value.setDialogVisible(true)
}
// 导出参数
const handleExportData = (fileType: string, fileName: string) => {
  if (fileType == 'json') {
    downloadFile(
      JSON.stringify(cameraCaliStore.downloadExtrinsicParams, null, 2),
      `${fileName}.json`,
      'application/json'
    )
    exportDialogRef.value.setDialogVisible(false)
  }
}
//
const handleShowAdvancedDialog = () => {
  advancedOptRef.value.setDialogVisible(true)
}
//
const exportAdvancedOptConfig = () => {
  advancedOptRef.value.exportAdvancedForm()
}
//
const handleSubmit = async () => {
  const cbRes = await checkBoardRef.value.getGridFormData()
  if (!cbRes || cbRes?.status !== 200) {
    // 如果检测棋盘格设置出现问题，则无法点击棋盘格
    ElMessage.error(t('cameraCali.checkBoardError'))
    emits('updateParamsStatus', false)
    inputDisabledRef.value = false
    return
  } else {
    const sendParamsRes = await submitCaliParams(cameraCaliStore.getExtrinsicParams)
    if ([200, 201].includes(sendParamsRes.status)) {
      ElMessage.success(t('camera.uploadSuccess'))
      emits('updateParamsStatus', true)
      activeNames.value = ['1', '2', '3']
      inputDisabledRef.value = true
    } else {
      ElMessage.error(t('camera.uploadFailed'))
      emits('updateParamsStatus', false)
    }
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

// 选择服务端文件,确认选择事件
function handleConfirmFile(path: string) {
  setPath({ path, type: 'params' }).then((res) => {
    showSelectFile.value = false
    setParams(res)
    activeNames.value = ['1', '2', '3']
  })
}

function setParams(res: any) {
  if (res.status === 200 && res.data) {
    cameraCaliStore.intrinsicMatrix = res.data.intrinsic
    cameraCaliStore.distortionMatrix = res.data.distortion
    if (res.data.gridParam) {
      cameraCaliStore.gridParam = res.data.gridParam
    }
    caliData.hasCreatedByJson = true
  }
}
</script>
