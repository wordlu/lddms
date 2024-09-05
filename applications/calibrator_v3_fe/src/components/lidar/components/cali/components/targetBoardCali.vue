<template>
  <el-tabs v-model="alignStepTabNames" type="border-card">
    <!-- 设置源 -->
    <el-tab-pane :label="t('lidar.setSource')" name="source">
      <div class="mb-4">
        <el-button
          :disabled="lidarStore.currentTableItemNames.length === 0"
          @click="handleImportData"
          >{{ t('lidar.importCali') }}</el-button
        >
        <el-button type="danger" @click="handleDeletePcData">{{
          t('cameraCali.clearData')
        }}</el-button>
      </div>

      <el-select
        :model-value="sourceRef"
        size="default"
        placeholder="Select"
        @focus="getSourceOption"
        @change="handleChangeSourceOpt">
        <el-option
          v-for="item in sourceOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
          :disabled="item.disabled">
        </el-option>
      </el-select>
    </el-tab-pane>
    <!-- 设置地面点 -->
    <el-tab-pane :label="t('lidar.groundPoints')" :disabled="sourceRef === ''">
      <el-descriptions :column="1" border>
        <el-descriptions-item :label="t('lidar.source')">
          <!-- 设置地面点云 -->
          <el-button
            type="primary"
            plain
            :disabled="groundPointsState"
            @click="setGroundPoints(false)"
            >{{ t('lidar.setPoints') }}</el-button
          >
          <!-- 设置地面点云向下安装 -->
          <el-button
            type="primary"
            plain
            :disabled="groundPointsState"
            @click="setGroundPoints(true)"
            >{{ t('radar.setPointsDown') }}</el-button
          >
          <!-- 清除地面点点云 -->
          <el-button
            type="primary"
            plain
            :disabled="!groundPointsState"
            @click="resetGroundPointsClick"
            >{{ t('lidar.resetPoints') }}</el-button
          >
        </el-descriptions-item>
        <el-descriptions-item :label="t('lidar.groundErrMean')">
          {{ errMeanRef.toFixed(3) }}
        </el-descriptions-item>
        <el-descriptions-item :label="t('lidar.groundVisible')">
          <!-- 显示和隐藏地面 -->
          <el-button
            plain
            type="primary"
            :disabled="!groundPointsState"
            @click="togglePlaneVisible(true)"
            >{{ t('lidar.show') }}</el-button
          >
          <el-button
            plain
            type="primary"
            :disabled="!groundPointsState"
            @click="togglePlaneVisible(false)"
            >{{ t('lidar.hide') }}</el-button
          >
        </el-descriptions-item>
      </el-descriptions>
    </el-tab-pane>
    <!-- 设置目标 -->
    <el-tab-pane
      :label="t('lidar.targetDetection')"
      :disabled="destTabDisabled"
      :span-method="arraySpanMethod"
      border>
      <el-table :data="LidarAlignAndCaliStore.caliTargetTable" :span-method="arraySpanMethod">
        <el-table-column prop="name" :label="t('lidar.name')" />
        <el-table-column :label="t('lidar.position')" width="200">
          <template #default="scope">
            x:
            <el-input-number
              v-model="scope.row.x"
              controls-position="right"
              :step="0.1"
              @change="
                updatePosition($event, scope.$index, scope.row.name, scope.row.sideNum, 'x')
              " />
            <div class="slipt"></div>
            y:
            <el-input-number
              v-model="scope.row.y"
              controls-position="right"
              :step="0.1"
              @change="
                updatePosition($event, scope.$index, scope.row.name, scope.row.sideNum, 'y')
              " />
          </template>
        </el-table-column>
        <el-table-column prop="sideNum" :label="t('lidar.side')" width="60" />
        <el-table-column :label="t('lidar.points')" width="100">
          <template #default="scope">
            <el-button
              size="small"
              controls-position="right"
              :disabled="scope.row.pointsState === true"
              @click="targetPointsStatusChange(true, scope.row.name, scope.row.sideNum, true)"
              >{{ t('lidar.set') }}</el-button
            >
            <div class="slipt"></div>
            <el-button
              size="small"
              controls-position="right"
              :disabled="scope.row.pointsState === false || scope.row.visible === false"
              @click="targetPointsStatusChange(false, scope.row.name, scope.row.sideNum, false)"
              >{{ t('lidar.reset') }}</el-button
            >
          </template>
        </el-table-column>
        <el-table-column prop="visible" :label="t('lidar.visible')" width="80">
          <template #default="scope">
            <el-button
              circle
              @click="updateVisible(scope.row.name, scope.row.sideNum, scope.row.visible)">
              <Icon
                :icon="
                  scope.row.visible ? 'clarity:eye-show-line' : 'icon-park-outline:preview-close'
                "
            /></el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-descriptions :column="1" border>
        <el-descriptions-item :label="t('lidar.operation')">
          <!-- 计算 -->
          <el-button type="primary" @click="handleCalculate">{{ t('lidar.calculate') }} </el-button>
          <!-- 复位计算 -->
          <el-button plain @click="resetCalcClick">{{ t('lidar.resetCalculate') }}</el-button>
          <el-button type="primary" @click="handleExportAlignResult">{{
            t('lidar.exportResult')
          }}</el-button>
        </el-descriptions-item>
        <!-- <el-descriptions-item label="groundError">
          {{ groundErrorRef }}
        </el-descriptions-item> -->
        <el-descriptions-item label="target1ErrMean">
          {{ target1ErrorRef }}
        </el-descriptions-item>
        <el-descriptions-item label="target2ErrMean">
          {{ target2ErrorRef }}
        </el-descriptions-item>
      </el-descriptions>
    </el-tab-pane>
  </el-tabs>
  <uploadFileDialog
    ref="uploadFileDialogRef"
    :dialogVisible="uploadDialogVisible"
    :title="t('camera.upload')"
    accept-file-type=".json"
    :file-num-limit="1"
    @send-cancel="handleCloseDialog"
    @update-file-list="handleUploadFileList"></uploadFileDialog>
  <AlignSettingResult
    ref="alignSettingResultRef"
    fileName="fast_align_result"
    @update-download-value="handleDownLoadAlignResult"></AlignSettingResult>
</template>

<script setup lang="ts">
import { Icon } from '@iconify/vue'
import uploadFileDialog from './uploadFileDialog.vue'
import AlignSettingResult from '@/components/lidar/components/AlignSettingResult.vue'

import { ref, reactive, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLidarModule } from '@/store/modules/lidar_module'
const alignStepTabNames = ref<string>('source')
const { t } = useI18n()
const lidarStore = useLidarModule()
import { useLidarAlignAndCaliStore } from '@/store/modules/lidar_align_and_cali_module'
import { UploadFile } from 'element-plus'
import { downloadFile, downloadZip, matrix4ToTf, readFileAsync } from '@/utils'
const LidarAlignAndCaliStore = useLidarAlignAndCaliStore()
//
const sourceOptions = ref<Array<any>>([])
//
const sourceRef = ref<string>('')
//
const errMeanRef = ref<number>(0)
const caliData = reactive({
  sourceName: '',
})

//
const uploadFileDialogRef = ref()
const uploadDialogVisible = ref<boolean>(false)
// 生成选项
const getOptions = (name: string | undefined) => {
  const result: Array<any> = []
  lidarStore.sourceTable.forEach((item: any) => {
    result.push({
      label: item.name,
      value: item.name,
      disabled: name ? item.name == name : false,
    })
  })
  return result
}
// 目标
const destinationRef = ref<string>('')
const destTabDisabled = ref<boolean>(true)
// 地面点可见性
const groundPointsState = ref<boolean>(false)
// 获取数据源
const getSourceOption = () => {
  const result = getOptions(sourceRef.value)
  sourceOptions.value = result
}
//
const target1ErrorRef = ref<Array<any>>([])
const target2ErrorRef = ref<Array<any>>([])
const alignSettingResultRef = ref()
// 目标板
// const caliData = reactive({
//   targetTable: [] as any[],
// })

interface User {
  name: string
  sideNum: number
  pointsState: boolean
  pointsStateNeedUpdate: false
  visible: boolean
}
interface SpanMethodProps {
  row: User
  column: any
  rowIndex: number
  columnIndex: number
}
const arraySpanMethod = ({ row, column, rowIndex, columnIndex }: SpanMethodProps) => {
  if (columnIndex === 0 || columnIndex === 1) {
    if (rowIndex % 2 === 0) {
      return { rowspan: 2, colspan: 1 }
    } else {
      return { rowspan: 0, colspan: 0 }
    }
  }
}
// select回调
const handleChangeSourceOpt = (val: string) => {
  if (lidarStore.sourceTable.findIndex((item) => item.name === val) !== -1) {
    sourceRef.value = val
    LidarAlignAndCaliStore.targetBoardSourceName = val
    lidarStore.setLidarNeedCali([val], true)
    const otherNames = lidarStore.currentTableItemNames.filter((item) => item !== val)
    lidarStore.setLidarNeedCali(otherNames, false)
  } else {
    lidarStore.setLidarAllCaliNeed(false)
    sourceRef.value = ''
    LidarAlignAndCaliStore.targetBoardSourceName = ''
  }
}
// 设置地面点
const setGroundPoints = (isDown: boolean) => {
  const res = LidarAlignAndCaliStore.setTargetBoardCaliGroud(isDown)
  if (res?.status === 200 && res.errMean) {
    errMeanRef.value = Number(res.errMean)
    destTabDisabled.value = false
    groundPointsState.value = true
  } else {
    errMeanRef.value = 0
    destTabDisabled.value = true
    groundPointsState.value = false
  }
}

// 清除地面点
const resetGroundPointsClick = () => {
  errMeanRef.value = 0
  destTabDisabled.value = true
  groundPointsState.value = false
  LidarAlignAndCaliStore.clearTargetBoardCaliGroud()
}

const togglePlaneVisible = (vis: boolean) => {
  LidarAlignAndCaliStore.toggleTargetCaliPlaneVisible(vis)
}

//位置更新
const updatePosition = (value: any, $index: any, name: string, sideNum: number, label: string) => {
  if (label === 'x') {
    LidarAlignAndCaliStore.caliTargetTable[$index].x = value
  } else if (label === 'y') {
    LidarAlignAndCaliStore.caliTargetTable[$index].y = value
  }
}
//设置/复位
const targetPointsStatusChange = (
  value: boolean,
  name: string,
  sideNum: number,
  upload: boolean
) => {
  LidarAlignAndCaliStore.setCaliTargetTable(name, sideNum, 'pointsState', value, upload)
}

const handleDeletePcData = () => {
  resetCalcClick()
  resetGroundPointsClick()
  lidarStore.setLidarAllCaliNeed(false)
  errMeanRef.value = 0
  destTabDisabled.value = true
  groundPointsState.value = false
  sourceRef.value = ''
  LidarAlignAndCaliStore.targetBoardSourceName = ''
}

//可见性
const updateVisible = (name: string, sideNum: number, visible: boolean) => {
  LidarAlignAndCaliStore.setCaliTargetTable(name, sideNum, 'visible', !visible, false)
}
// 计算标定
const handleCalculate = () => {
  const res = LidarAlignAndCaliStore.targetBoardCaliCalculate()
  if (res.status === 200 && res?.data) {
    const { target1Error, target2Error } = res.data
    target1ErrorRef.value = target1Error
    target2ErrorRef.value = target2Error
    // groundErrorRef.value = groundError
  }
}
//
//复位计算
const resetCalcClick = () => {
  target1ErrorRef.value = []
  target2ErrorRef.value = []
  LidarAlignAndCaliStore.resetTargetBoardCaliCurPcError()
}

const handleImportData = () => {
  uploadDialogVisible.value = true
}

const handleCloseDialog = () => {
  uploadDialogVisible.value = false
  uploadFileDialogRef.value.onErrorHandler()
}

const analyzeJsonData = (data: any) => {
  const { calibrations } = data
  if (Array.isArray(calibrations) && calibrations.length) {
    for (let i = 0; i < calibrations.length; i++) {
      const findIndex = lidarStore.sourceTable.findIndex(
        (item) => item.name === calibrations[i]?.name
      )
      if (findIndex !== -1) {
        LidarAlignAndCaliStore.targetBoardSourceName = calibrations[i].name
        sourceRef.value = calibrations[i].name
        const { target1Error = [], target2Error = [], groundError = 0, matrix4 } = calibrations[i]
        target1ErrorRef.value = target1Error
        target2ErrorRef.value = target2Error
        errMeanRef.value = groundError
        destTabDisabled.value = false
        groundPointsState.value = false
        const tfParams = matrix4ToTf(matrix4)
        lidarStore.setTfParamAction(calibrations[i].name, findIndex, tfParams)

        break
      }
    }
  } else {
    return
  }
}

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
  handleCloseDialog()
}

const handleExportAlignResult = () => {
  alignSettingResultRef.value.setDialogVisible(true)
}

const handleDownLoadAlignResult = (fileType: string, tfType: string, fileName: string) => {
  if (!fileName || !tfType || !fileType) return
  const alResults = LidarAlignAndCaliStore.alignResult(tfType)
  alResults.tfs = alResults.tfs.filter((item) => item.name === sourceRef.value)
  if (fileType === 'json') {
    const calibrations = alResults.tfs.map((item) => {
      const date = new Date()
      return {
        ...item,
        angularUnit: tfType,
        groundError: errMeanRef.value,
        target1Error: target1ErrorRef.value,
        target2Error: target2ErrorRef.value,
        utcDate: date.toUTCString(),
        localDate: date.toLocaleString(),
      }
    })
    const downloadData = {
      calibrations,
    }
    downloadFile(JSON.stringify(downloadData, null, 2), `${fileName}.json`, 'text/plain')
  } else if (fileType === 'csv') {
    const csvFiles: any = []
    alResults.tfs.forEach((item: any) => {
      const file = {
        name: '',
        content: '',
      }
      file.name = item.name + '.csv'
      const lineArray: any = []
      item.matrix4.forEach((item1: any) => {
        lineArray.push(item1.join(','))
      })
      file.content = lineArray.join('\n')
      csvFiles.push(file)
    })

    downloadZip(csvFiles, `${fileName}.zip`, 'text/plain')
  }
  alignSettingResultRef.value.setDialogVisible(false)
}

onMounted(() => {
  lidarStore.setLidarAllCaliNeed(false)
})
</script>

<style lang="scss" scoped>
.slipt {
  height: 4px;
}
</style>
