<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ElMessage, ElMessageBox, type UploadFile } from 'element-plus'
import { useLidarModule } from '@/store/modules/lidar_module'
import uploadFileDialog from '@/components/lidar/components/uploadFileDialog.vue'
import uploadSourceItem from '@/components/lidar/components/uploadSourceItem.vue'
import { modelFormType } from '@/store/types/lidar_module_control'
import { useLidarAlignAndCaliStore } from '@/store/modules/lidar_align_and_cali_module'
import AlignSettingResult from '@/components/lidar/components/AlignSettingResult.vue'
import { csvToArray, findValue, readFileAsync } from '@/utils'
import { pcdLoadFunc } from '@/basic_data/scene_data'
import { matrix4ToTf } from '@/utils/threeControl'
import { downloadFile } from '@/utils/download'
const { t } = useI18n()
const LidarAlignAndCaliStore = useLidarAlignAndCaliStore()
const lidarStore = useLidarModule()
const alignSettingResultRef = ref()
const uploadFileDialogRef = ref()
const uploadSourceItemRef = ref()
const acceptFileTypeRef = ref<string>('.json,.csv,.pcd')
const acceptFileLenRef = ref<number>(60)
const dialogVisibleRef = ref<boolean>(false)
const uploadSourceItemVisibleRef = ref<boolean>(false)
// 清空表格
const handleDelAllData = () => {
  lidarStore.emptyTable()
}
// 添加表格数据
const handleAddData = () => {
  uploadSourceItemVisibleRef.value = true
}
// 导入标定结果
const handleImportResult = () => {
  dialogVisibleRef.value = true
  acceptFileTypeRef.value = '.json'
  acceptFileLenRef.value = 1
}

const analyzeJsonData = (data: any) => {
  const { calibrations } = data
  if (Array.isArray(calibrations) && calibrations.length) {
    for (let i = 0; i < calibrations.length; i++) {
      const findIndex = lidarStore.sourceTable.findIndex(
        (item) => item.name === calibrations[i]?.name
      )
      if (findIndex !== -1) {
        const { matrix4 } = calibrations[i]
        const tfParams = matrix4ToTf(matrix4)
        lidarStore.setTfParamAction(calibrations[i].name, findIndex, tfParams)
      }
    }
  } else {
    return
  }
}

// 处理导入的标定结果
const handleUploadFileList = async (fileList: UploadFile[]) => {
  if (!fileList.length) return
  if (fileList[0].name.includes('json')) {
    try {
      const fileContent = await readFileAsync(fileList[0])
      // console.log('fileContent', fileContent)
      const jsonData = JSON.parse(fileContent)
      analyzeJsonData(jsonData)
    } catch (error) {
      console.log('error', error)
    }
  }
  handleShutDownDialog()
}
// 取消
const handleCancelSourceItem = () => {
  uploadSourceItemVisibleRef.value = false
  uploadSourceItemRef.value.UpLoadCancel()
}
// 添加
const handleAddSourceItem = async (fileList: UploadFile[], prop: modelFormType) => {
  let curMatrix4 = []
  let findMatrix4 = false
  let points: any = []
  let itemLen = 0
  for (let i = 0; i < fileList.length; i++) {
    // 处理json
    if (fileList[i].name.includes('json')) {
      try {
        const fileContent = await readFileAsync(fileList[i])
        const mat4 = findValue(JSON.parse(fileContent), 'matrix4')
        if (mat4 !== undefined) {
          findMatrix4 = true
          curMatrix4 = mat4
        }
      } catch (error) {
        findMatrix4 = false
        curMatrix4 = []
        ElMessage.error('load data error. ' + error)
      }
    }
    // 处理 csv
    if (fileList[i].name.endsWith('.csv')) {
      const fileContent = await readFileAsync(fileList[i])
      const curPoints = await csvToArray(fileContent)
      if (curPoints.length) {
        itemLen++
      }
      points = points.concat(curPoints)
    }
    if (fileList[i].name.endsWith('.pcd')) {
      const res = await pcdLoadFunc(fileList[i])
      // @ts-ignore
      if (res?.status === 200 && res?.points) {
        // @ts-ignore
        if (res?.points.length) {
          itemLen++
        }
        // @ts-ignore
        points = points.concat(res?.points)
      }
    }
  }
  if (!findMatrix4) {
    curMatrix4 = [
      [1, 0, 0, 0],
      [0, 1, 0, 0],
      [0, 0, 1, 0],
      [0, 0, 0, 1],
    ]
  }
  const tf = matrix4ToTf(curMatrix4)
  // console.log('points', points)
  if (points.length) {
    const item = {
      name: prop.name,
      colorProp: prop.colorProp,
      id: lidarStore.currentTableItemNames.length,
      visible: true,
      tf,
      tfParent: '',
      color: prop.color,
      rawFileValue: itemLen === 1 ? fileList[0].raw : undefined,
    }
    lidarStore.updateSourceTableItem(item, points)
    handleCancelSourceItem()
  } else {
    ElMessage.error('no points was found')
    return
  }
}
const handleShutDownDialog = () => {
  setTimeout(() => {
    dialogVisibleRef.value = false
    uploadFileDialogRef.value.onErrorHandler()
  }, 500)
}
const exportAllPc = () => {
  // lidarStore.exportAllPc()
  ElMessageBox.prompt(t('common.inputFileName'), t('common.fileNameTip'), {
    confirmButtonText: t('common.confirm'),
    cancelButtonText: t('common.cancel'),
    inputValue: 'ponits',
    // inputPattern: /^\s*$/,
  })
    .then(({ value }) => {
      lidarStore.exportAllPc(value || 'points')
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: t('common.cancel'),
      })
    })
}

const handleExportCali = () => {
  alignSettingResultRef.value.setDialogVisible(true)
}

const handleDownLoadAlignResult = (fileType: string, tfType: string, fileName: string) => {
  if (!fileName || !tfType || !fileType) return

  if (fileType === 'json') {
    const alResults = LidarAlignAndCaliStore.alignResult(tfType)
    const date = new Date()
    const downloadData = {
      calibrations: [...alResults.tfs],
      angularUnit: tfType,
      utcDate: date.toUTCString(),
      localDate: date.toLocaleString(),
    }
    downloadFile(JSON.stringify(downloadData, null, 2), `${fileName}.json`, 'text/plain')
  } else if (fileType === 'csv') {
    LidarAlignAndCaliStore.exportAllTableCsv(fileName, tfType)
  }
  alignSettingResultRef.value.setDialogVisible(false)
}
</script>

<template>
  <el-button type="primary" size="small" @click="handleAddData">{{ t('lidar.addData') }}</el-button>
  <el-button
    type="primary"
    size="small"
    :disabled="lidarStore.sourceTable.length == 0"
    @click="handleImportResult"
    >{{ t('lidar.importCali') }}</el-button
  >
  <el-button
    type="primary"
    size="small"
    :disabled="lidarStore.sourceTable.length == 0"
    @click="handleExportCali"
    >{{ t('lidar.exportCali') }}</el-button
  >
  <el-button
    type="primary"
    size="small"
    :disabled="lidarStore.sourceTable.length == 0"
    @click="exportAllPc"
    >{{ t('lidar.exportAllData') }}</el-button
  >
  <el-button
    type="danger"
    size="small"
    :disabled="lidarStore.sourceTable.length == 0"
    @click="handleDelAllData"
    >{{ t('lidar.delAllData') }}</el-button
  >
  <uploadFileDialog
    ref="uploadFileDialogRef"
    :dialog-visible="dialogVisibleRef"
    :accept-file-type="acceptFileTypeRef"
    :file-num-limit="acceptFileLenRef"
    @send-cancel="handleShutDownDialog"
    @update-file-list="handleUploadFileList"></uploadFileDialog>
  <uploadSourceItem
    ref="uploadSourceItemRef"
    :visible="uploadSourceItemVisibleRef"
    :tableDataNames="lidarStore.currentTableItemNames"
    @cancel="handleCancelSourceItem"
    @confirm-form="handleAddSourceItem"></uploadSourceItem>
  <AlignSettingResult
    ref="alignSettingResultRef"
    fileName="lidar_align_result"
    @update-download-value="handleDownLoadAlignResult"></AlignSettingResult>
</template>
