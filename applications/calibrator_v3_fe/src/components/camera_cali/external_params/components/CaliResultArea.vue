<template>
  <div class="button_group">
    <!-- 计算 -->
    <el-button type="primary" @click="handleCalculate">{{ t('cameraCali.calculate') }}</el-button>
    <!-- 导出数据 -->
    <el-button type="primary" @click="handleShowExportModal">{{
      t('cameraCali.exportCaliResult')
    }}</el-button>
    <!-- 删除所有数据 -->
    <el-button type="danger" @click="handleRemoveAllData">{{
      t('cameraCali.removeAll')
    }}</el-button>
  </div>

  <el-descriptions class="mt-4" :column="1" border>
    <!-- 参与计算的个数  -->
    <el-descriptions-item :label="t('cameraCali.usedDataNum')">
      {{ cameraCaliStore.calculatingItems.length }}
    </el-descriptions-item>
    <el-descriptions-item :label="t('cameraCali.imgErrMean')">
      <CaliResultText :err-value="cameraCaliStore.getExtrinsicImgErrMean"></CaliResultText>
    </el-descriptions-item>
    <el-descriptions-item :label="t('cameraCali.pcErrMean')">
      <CaliResultText :err-value="cameraCaliStore.getExtrinsicPCErrMean"></CaliResultText>
    </el-descriptions-item>
    <el-descriptions-item :label="t('cameraCali.extrinsicCalError')">
      <CaliResultText :err-value="cameraCaliStore.extrinsicCalError"></CaliResultText>
    </el-descriptions-item>
    <el-descriptions-item :label="t('cameraCali.extrinsicMatrix')">
      <ExtrinsicMatrixArea></ExtrinsicMatrixArea>
    </el-descriptions-item>
    <template v-if="indexStore.isSingle">
      <el-descriptions-item
        :label="`${t('cameraCali.featurePoint') + t('cameraCali.storagePath')}`">
        <span>{{ props.featurePath }}</span>
        <el-button type="primary" size="small" class="ml-4" @click="emits('export-feature')">
          {{ t('cameraCali.export') }}
        </el-button>
      </el-descriptions-item>
      <el-descriptions-item :label="`${t('cameraCali.caliResult') + t('cameraCali.storagePath')}`">
        <span>{{ props.resultPath }}</span>
      </el-descriptions-item>
    </template>
    <template v-else>
      <el-descriptions-item :label="`${t('cameraCali.featurePoint')}`">
        <el-button type="primary" size="small" class="ml-4" @click="emits('export-feature')">
          {{ t('cameraCali.export') }}
        </el-button>
      </el-descriptions-item>
    </template>
  </el-descriptions>
  <ExportFileDialog
    ref="exportDialogRef"
    :title="t('cameraCali.exportCaliResult')"
    file-name="camera_cali_extrinsic_result"
    @update-download-value="handleExportData"></ExportFileDialog>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { downloadFile, downloadZip } from '@/utils/index'
import ExportFileDialog from '@/components/camera_cali/components/exportFileDialog.vue'
import CaliResultText from '@/components/camera_cali/components/cali_result_text.vue'
import ExtrinsicMatrixArea from '@/components/camera_cali/components/extrinsicMatrixArea.vue'
import { useCameraModuleStore } from '@/store/modules/camera_cali_module'
import { useIndexStore } from '@/store/modules'

const cameraCaliStore = useCameraModuleStore()
const indexStore = useIndexStore()

const { t } = useI18n()
const exportDialogRef = ref()

const emits = defineEmits<{
  (e: 'calculate'): void
  (e: 'delete-all'): void
  (e: 'export-feature'): void
}>()
const props = defineProps<{
  featurePath: string
  resultPath: string
}>()

// 打开导出文件对话框
const handleShowExportModal = () => {
  // exportModalVisRef.value = true
  exportDialogRef.value.setDialogVisible(true)
}
// 计算
const handleCalculate = async () => {
  emits('calculate')
}
// 导出数据
const handleExportData = (fileType: string, fileName: string) => {
  if (fileType == 'json') {
    downloadFile(
      JSON.stringify(cameraCaliStore.downloadExtrinsicResult, null, 2),
      `${fileName}.json`,
      'application/json'
    )
  } else if (fileType === 'csv') {
    const csvFiles: any[] = []
    const intrinsicFile = {} as any
    intrinsicFile.name = 'intrinsic.csv'
    const inLineArray = [] as any[]
    cameraCaliStore.downloadExtrinsicResult.intrinsic.forEach((item) => {
      inLineArray.push(item.join(','))
    })
    intrinsicFile.content = inLineArray.join('\n')
    csvFiles.push(intrinsicFile)
    const distFile = {} as any
    // 畸变参数
    distFile.name = 'distortion.csv'
    distFile.content = cameraCaliStore.downloadResult.distortion.join(',')
    csvFiles.push(distFile)
    // 外参矩阵
    const extrinsicFile = {} as any
    extrinsicFile.name = 'extrinsic.csv'
    const outLineArray = [] as any[]
    cameraCaliStore.downloadExtrinsicResult.extrinsic.forEach((item) => {
      outLineArray.push(item.join(','))
    })
    extrinsicFile.content = outLineArray.join('\n')
    csvFiles.push(extrinsicFile)
    downloadZip(csvFiles, `${fileName}.zip`, 'text/plain')
  }
  exportDialogRef.value.setDialogVisible(false)
}

// 删除
const handleRemoveAllData = () => {
  ElMessageBox.confirm(t('camera.newCaliInfo'), t('camera.hint'), {
    confirmButtonText: t('common.confirm'),
    cancelButtonText: t('common.cancel'),
    type: 'warning',
  })
    .then(() => {
      emits('delete-all')
    })
    .catch((error) => {
      ElMessage.error(error)
      return
    })
}
</script>
