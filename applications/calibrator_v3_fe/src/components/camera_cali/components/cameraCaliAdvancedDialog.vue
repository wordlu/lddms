<template>
  <el-dialog
    v-model="dialogVisible"
    :title="props.title || t('cameraCali.advancedOpt')"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :show-close="false"
    :destroy-on-close="true">
    <!-- <el-divider content-position="center">
        {{ t('common.fileName') }}
      </el-divider>
      <el-input v-model="fileNameRef" />
      <el-divider content-position="center">
        {{ t('common.fileType') }}
      </el-divider>
      <el-radio-group v-model="downloadResultFileType" class="downloadFile">
        <el-radio-button label="json"></el-radio-button>
        <el-radio-button label="csv"></el-radio-button>
      </el-radio-group> -->
    <div class="pb-4">
      <el-button type="primary" @click="handleImportData">{{ t('cameraCali.readFile') }}</el-button>
    </div>
    <el-form :model="advancedForm" label-position="left">
      <el-form-item :label="t('cameraCali.checkerboardIsPlacedInVertical')">
        <el-switch v-model="advancedForm.checkerboard_is_placed_in_vertical" />
      </el-form-item>
      <el-form-item :label="t('cameraCali.downsamplingSize')">
        <el-input-number
          v-model="advancedForm.downsampling_size"
          size="small"
          controls-position="right"
          :min="1"
          :max="100"></el-input-number>
      </el-form-item>
      <el-form-item :label="t('cameraCali.withIntensityCalculate')">
        <el-switch v-model="advancedForm.with_intensity_calculate" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="setDialogVisible(false)">{{ t('common.cancel') }}</el-button>
      <el-button type="primary" @click="handleSubmitData">{{ t('camera.upload') }}</el-button>
    </template>
  </el-dialog>
  <UploadFileDialog
    ref="uploadFileDialogRef"
    :title="t('cameraCali.advancedOpt')"
    accept-file-type=".json"
    :file-num-limit="1"
    :dialogVisible="caliData.dialogVisible"
    :progressVal="caliData.progressVal"
    @send-cancel="handleCloseDialog"
    @update-file-list="handleUploadFileList"></UploadFileDialog>
</template>
<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import {
  FindPcChessboardDataType,
  CameraCaliAdvancedOptionsResType,
} from '@/components/camera_cali/@types'
import UploadFileDialog from '@/components/camera_cali/components/uploadFileDialog.vue'
import { useI18n } from 'vue-i18n'
import { getCameraCaliAdvOpt, submitCameraCaliAdvOpt } from '@/api_v1/camera_source'
import { downloadFile } from '@/utils'
import { ElMessage, UploadFile, UploadRawFile } from 'element-plus'

const { t } = useI18n()
//
const uploadFileDialogRef = ref()

const advancedForm = reactive<FindPcChessboardDataType>({
  checkerboard_is_placed_in_vertical: false,
  downsampling_size: 2,
  with_intensity_calculate: false,
})

const caliData = reactive({
  // 上传组件展示状态
  dialogVisible: false,
  // 上传进度
  progressVal: 0,
})

const props = defineProps({
  title: {
    type: String,
    default: '',
  },
  fileName: {
    type: String,
    default: '',
  },
})

//
const dialogVisible = ref<boolean>(false)
//
const setDialogVisible = (visAble: boolean) => {
  dialogVisible.value = visAble
}
//
const handleSubmitData = async () => {
  const res = await submitCameraCaliAdvOpt({
    find_img_chessboard: {},
    get_extrinsic_mat: {},
    find_pc_chessboard: { ...advancedForm },
  })
  if (res.status === 200) {
    setDialogVisible(false)
    uploadFileDialogRef.value.onErrorHandler()
    ElMessage.success(t('common.operationSuccess'))
  } else {
    ElMessage.error(`${t('common.operationFailed')}${res?.msg || ''}`)
  }
}

const exportAdvancedForm = () => {
  downloadFile(
    JSON.stringify(
      {
        find_img_chessboard: {},
        get_extrinsic_mat: {},
        find_pc_chessboard: { ...advancedForm },
      },
      null,
      2
    ),
    'camera_cali_advanced_option',
    'application/json'
  )
}

const handleImportData = () => {
  caliData.dialogVisible = true
  caliData.progressVal = 0
  uploadFileDialogRef.value.onErrorHandler()
}

const excuteJsonData: (fileRaw: UploadRawFile) => Promise<CameraCaliAdvancedOptionsResType> = (
  fileRaw: UploadRawFile
) => {
  return new Promise((resolve) => {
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
  })
}

// 上传文件组件
const handleUploadFileList = async (fileList: UploadFile[]) => {
  if (!fileList.length || !fileList[0].raw) return
  const res = await excuteJsonData(fileList[0].raw)

  if (res.status === 200 && res?.data) {
    advancedForm.checkerboard_is_placed_in_vertical =
      res.data.find_pc_chessboard.checkerboard_is_placed_in_vertical
    advancedForm.downsampling_size = res.data.find_pc_chessboard.downsampling_size
    advancedForm.with_intensity_calculate = res.data.find_pc_chessboard.with_intensity_calculate
    handleCloseDialog()
  }
}

const handleCloseDialog = () => {
  caliData.dialogVisible = false
  caliData.progressVal = 0
  uploadFileDialogRef.value.onErrorHandler()
}

onMounted(async () => {
  const advancedRes: CameraCaliAdvancedOptionsResType = await getCameraCaliAdvOpt()
  if (advancedRes.status === 200 && advancedRes.data) {
    const { data } = advancedRes
    advancedForm.checkerboard_is_placed_in_vertical =
      data.find_pc_chessboard.checkerboard_is_placed_in_vertical
    advancedForm.downsampling_size = data.find_pc_chessboard.downsampling_size
    advancedForm.with_intensity_calculate = data.find_pc_chessboard.with_intensity_calculate
  }
})

// 传递
defineExpose({ setDialogVisible, exportAdvancedForm })
</script>

<style scoped lang="scss">
.downloadFile {
  position: relative;
  left: 50%;
  transform: translateX(-50%);
}
</style>
