<template>
  <div class="cali_result_area">
    <!-- 按钮组 -->
    <div class="pb-2 pt-2">
      <el-button
        type="primary"
        :disabled="cameraCaliStore.calculatingItems.length === 0"
        @click="handleCalculate"
        >{{ t('cameraCali.calculate') }}</el-button
      >
      <el-button type="primary" @click="clearDistortion">{{
        t('cameraCali.clearDistortion')
      }}</el-button>
      <el-button type="primary" @click="handleShowExportModal">{{
        t('cameraCali.exportCaliResult')
      }}</el-button>

      <el-button type="danger" @click="handleRemoveAllCaliData">{{
        t('cameraCali.removeAll')
      }}</el-button>
    </div>
    <el-descriptions class="mt-4" :column="1" border>
      <!-- 参与计算的个数  -->
      <el-descriptions-item :label="t('cameraCali.usedDataNum')">
        {{ cameraCaliStore.calculatingItems.length }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('cameraCali.intrinsic')">
        <CameraIntrinsicArea></CameraIntrinsicArea>
      </el-descriptions-item>
      <el-descriptions-item :label="t('cameraCali.distortion')">
        <CameraDistortionArea></CameraDistortionArea>
      </el-descriptions-item>
    </el-descriptions>
  </div>
  <ExportFileDialog
    ref="exportDialogRef"
    :title="t('camera.export')"
    file-name="camera_cali_intrinsic_result"
    @update-download-value="handleExportData"></ExportFileDialog>
</template>
<script lang="ts" setup>
import { ref } from 'vue'
import { downloadFile, downloadZip } from '@/utils/index'
import ExportFileDialog from '@/components/camera_cali/components/exportFileDialog.vue'
import CameraIntrinsicArea from '@/components/camera_cali/components/intrinsicArea.vue'
import CameraDistortionArea from '@/components/camera_cali/components/distortionArea.vue'
import { useI18n } from 'vue-i18n'
import { useCameraModuleStore } from '@/store/modules/camera_cali_module'
import {
  calInstrinsicMat,
  getIntrinsicMatRes,
  delIntrinsicAllImg,
  ClearDistort,
  MediaBaseURL,
} from '@/api_v1/camera_source'
import type { IntrinsicMatResType } from '@/components/camera_cali/@types'
import { ElMessage, ElMessageBox } from 'element-plus'
// import * as echarts from 'echarts/core'
// import { GridComponent, GridComponentOption } from 'echarts/components'
// import { BarChart } from 'echarts/charts'
// import { CanvasRenderer } from 'echarts/renderers'
// echarts.use([GridComponent, BarChart, CanvasRenderer])

// type EChartsOption = echarts.ComposeOption<GridComponentOption>
const cameraCaliStore = useCameraModuleStore()
const { t } = useI18n()

const chartRef = ref()
// 计算
const handleCalculate = async () => {
  const ids = cameraCaliStore.calculatingItems.map((item) => item.id)
  const res = await calInstrinsicMat(ids)
  if ([200, 201].includes(res?.status)) {
    // 开始轮询处理结果
    const matResTimer = setInterval(async () => {
      const matRes = (await getIntrinsicMatRes()) as IntrinsicMatResType
      if (matRes?.msg === 'done') {
        clearInterval(matResTimer)
        cameraCaliStore.updateIntrinsicCalcResult(matRes.result)
        ElMessage.success(t('common.operationSuccess'))
        return
      }
    }, 1500)
  } else {
    ElMessage.error(t('common.operationFailed'))
  }
}
const exportDialogRef = ref()
// 打开导出文件对话框
const handleShowExportModal = () => {
  // exportModalVisRef.value = true
  exportDialogRef.value.setDialogVisible(true)
}
// 处理导出的数据
const handleExportData = (fileType: string, fileName: string) => {
  if (fileType == 'json') {
    downloadFile(
      JSON.stringify(cameraCaliStore.downloadResult, null, 2),
      `${fileName}.json`,
      'application/json'
    )
  } else if (fileType === 'csv') {
    const csvFiles: any[] = []
    const intrinsicFile = {} as any
    intrinsicFile.name = 'intrinsic.csv'
    const inLineArray = [] as any[]
    cameraCaliStore.downloadResult.intrinsic.forEach((item) => {
      inLineArray.push(item.join(','))
    })
    intrinsicFile.content = inLineArray.join('\n')
    csvFiles.push(intrinsicFile)
    const distFile = {} as any
    distFile.name = 'distortion.csv'
    distFile.content = cameraCaliStore.downloadResult.distortion.join(',')
    csvFiles.push(distFile)
    downloadZip(csvFiles, `${fileName}.zip`, 'text/plain')
  }
  exportDialogRef.value.setDialogVisible(false)
}
// 清除所有数据
const handleRemoveAllCaliData = () => {
  // const res = await delIntrinsicAllImg()
  // if ([200, 201].includes(res.status)) {
  //   ElMessage.success(t('camera.clearOk'))
  //   cameraCaliStore.setTableEmpty()
  // } else {
  //   ElMessage.error(t('camera.clearErr'))
  // }
  ElMessageBox.confirm(t('camera.newCaliInfo'), t('camera.hint'), {
    confirmButtonText: t('common.confirm'),
    cancelButtonText: t('common.cancel'),
    type: 'warning',
  })
    .then(async () => {
      const res = await delIntrinsicAllImg()
      if ([200, 201].includes(res.status)) {
        ElMessage.success(t('camera.clearOk'))
        cameraCaliStore.setTableEmpty()
      } else {
        ElMessage.error(t('camera.clearErr'))
      }
    })
    .catch((error) => {
      ElMessage.error(error)
      return
    })
}

// 去畸变操作
const clearDistortion = () => {
  const ids = cameraCaliStore.calculatingItems.map((i) => i.id)
  ClearDistort({ ids }).then((res) => {
    if (res.status === 200) {
      // 接口返回图片的去畸变访问链接
      let tempMap = (res.data || []).reduce((acc: any, item: any) => {
        acc[item.id] = item
        return acc
      }, {})
      cameraCaliStore.caliTable.forEach((item) => {
        if (tempMap[item.id]) {
          item.undistImgUrl = MediaBaseURL + tempMap[item.id].undistImgUrl
        }
      })
      tempMap = null
      return Promise.resolve(ElMessage.success(t('cameraCali.setUndistSuccess')))
    }
  })
}

// watch(
//   () => props.visible,
//   (newValue) => {
//     dialogVisible.value = newValue
//     if (!newValue) {
//       UpLoadCancel()
//     }
//   }
// )
</script>

<style scoped lang="scss">
#intrinsic_result {
  width: 500px;
  height: 400px;
}
</style>
