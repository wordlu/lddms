<template>
  <!-- 步骤条 -->
  <el-steps :active="normalAlignSetting.activeSetting">
    <el-step :title="t('lidar.data')" :status="normalAlignSetting.dataStatus" />
    <el-step :title="t('lidar.setSource')" :status="normalAlignSetting.sourceStatus" />
    <el-step :title="t('lidar.setDestination')" :status="normalAlignSetting.destStatus" />
    <el-step :title="t('lidar.result')" :status="normalAlignSetting.resultStatus" />
  </el-steps>
  <!-- tab -->
  <el-tabs
    :model-value="normalAlignSetting.alignActiveTab"
    type="border-card"
    @tab-change="handleTabsChange">
    <el-tab-pane name="data" :label="t('lidar.data')">
      <el-descriptions :column="1" border>
        <!-- 源 -->
        <el-descriptions-item :label="t('lidar.source')">
          <!-- 设置源雷达 -->
          <el-select
            :disabled="normalAlignSetting.uploadCsvStatus"
            :model-value="normalAlignSetting.sourceLidarName"
            size="default"
            placeholder="Select"
            @focus="sourceLidarOptions"
            @change="handleChangeSourceName">
            <el-option
              v-for="item in normalAlignSetting.sourceLidarOpts"
              :key="item.value"
              :label="item.label"
              :value="item.value"
              :disabled="item.disabled">
            </el-option>
          </el-select>
        </el-descriptions-item>
        <!-- 目标 -->
        <el-descriptions-item :label="t('lidar.destination')">
          <!-- 设置目标雷达 -->
          <el-select
            :disabled="normalAlignSetting.uploadCsvStatus"
            :model-value="normalAlignSetting.destLidarName"
            size="default"
            placeholder="Select"
            @focus="destLidarOptions"
            @change="handleChangeDestName">
            <el-option
              v-for="item in normalAlignSetting.destLidarOpts"
              :key="item.value"
              :label="item.label"
              :value="item.value"
              :disabled="item.disabled">
            </el-option>
          </el-select>
        </el-descriptions-item>
        <!-- 高级选项 -->
        <el-descriptions-item :label="t('lidar.advanced')">
          <!-- 打开高级选项弹窗 -->
          <el-button :disabled="submitBtnDisabled" @click="handleOpenAdvancedOption">
            {{ t('lidar.loadOptions') }}
          </el-button>
          <!-- 导出高级选项 -->
          <el-button :disabled="submitBtnDisabled" @click="handleExortAdvancedOption">
            {{ t('lidar.exportOptions') }}
          </el-button>
        </el-descriptions-item>
        <!-- 相向安装 -->
        <!-- <el-descriptions-item :label="t('lidar.oppositeDirection')">
          <el-button :disabled="submitBtnDisabled" type="primary" plain @click="exchangeHandle">{{
            t('lidar.exchange')
          }}</el-button>
        </el-descriptions-item> -->
        <!-- 提交数据 -->
        <el-descriptions-item :label="t('lidar.set')">
          <el-button type="primary" :disabled="submitBtnDisabled" @click="handleSubmitPcData">{{
            t('lidar.ok')
          }}</el-button>
          <el-button type="danger" @click="handleDeletePcData">{{
            t('cameraCali.clearData')
          }}</el-button>
        </el-descriptions-item>
        <!-- 确认 -->
      </el-descriptions>
    </el-tab-pane>
    <el-tab-pane
      name="source"
      :label="t('lidar.setSource')"
      :disabled="normalAlignSetting.sourceTabDisaled">
      <GroundArea
        ref="sourceGroundRef"
        :lidar-name="normalAlignSetting.sourceLidarName"
        lidar-type="source"
        @finish="handleSourceFinish" />
      <!-- <TargetTable /> -->
    </el-tab-pane>
    <el-tab-pane
      name="dest"
      :label="t('lidar.setDestination')"
      :disabled="normalAlignSetting.destTabDisabled">
      <GroundArea
        ref="destGroundRef"
        :lidar-name="normalAlignSetting.destLidarName"
        lidar-type="dest"
        @finish="handleDestFinish" />
    </el-tab-pane>
    <el-tab-pane
      name="result"
      :label="t('lidar.result')"
      :disabled="normalAlignSetting.resultTabDisabled">
      <el-button type="primary" @click="handleCalculate">{{ t('lidar.calculate') }}</el-button>
      <el-button @click="handleExportAlignResult">{{ t('lidar.exportResult') }}</el-button>

      <el-descriptions :column="1" border class="mt-4">
        <el-descriptions-item :label="t('lidar.source')">{{
          normalAlignSetting.sourceLidarName
        }}</el-descriptions-item>
        <el-descriptions-item :label="t('lidar.destination')">{{
          normalAlignSetting.destLidarName
        }}</el-descriptions-item>
        <el-descriptions-item label="error">
          {{ normalAlignSetting.error }}
        </el-descriptions-item>
        <el-descriptions-item label="matrix4">
          <matrix4Area :data="normalAlignSetting.resultMatrix4"></matrix4Area>
        </el-descriptions-item>
        <el-descriptions-item label="tf">
          <div class="pl-2">
            <span>x:{{ normalAlignSetting.resultTfParams.x.toFixed(3) }}</span>
            <span class="pl-10">y:{{ normalAlignSetting.resultTfParams.y.toFixed(3) }}</span
            ><span class="pl-10">z:{{ normalAlignSetting.resultTfParams.z.toFixed(3) }}</span>
          </div>
          <div class="pl-2 pt-2">
            <span>roll:{{ normalAlignSetting.resultTfParams.roll.toFixed(3) }}</span
            ><span class="pl-4">pitch:{{ normalAlignSetting.resultTfParams.pitch.toFixed(3) }}</span
            ><span class="pl-4">yaw:{{ normalAlignSetting.resultTfParams.yaw.toFixed(3) }}</span>
          </div>
        </el-descriptions-item>
      </el-descriptions>
    </el-tab-pane>
  </el-tabs>
  <ExportFileDialog
    ref="exportDialogRef"
    file-name="lidar_align_advced_opt"
    @update-download-value="handleExportData"></ExportFileDialog>
  <AdvancedOptions ref="normalAlignAdvOptRef" @update-opt-data="handleUpdateOptData">
  </AdvancedOptions>
  <AlignSettingResult
    ref="alignSettingResultRef"
    fileName="lidar_align_result"
    @update-download-value="handleDownLoadAlignResult"></AlignSettingResult>
</template>

<script setup lang="ts">
import { clearPlane, removeTarget } from '@/basic_data/scene_data'
import { reactive, computed, ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLidarModule } from '@/store/modules/lidar_module'
import GroundArea from './normal_align/ground_area.vue'
import AdvancedOptions from './normal_align/advanced_options.vue'
import {
  deletePoints,
  // getAdvancedOpts,
  getAlignSetResult,
  // postAdvancedOpts,
  postDataName,
  postPoints,
} from '@/api_v1/data_source'
import AlignSettingResult from '@/components/lidar/components/AlignSettingResult.vue'

import { ElMessage } from 'element-plus'
import { matrix4ToTf } from '@/utils/threeControl'
import { downloadFile } from '@/utils/download'
import ExportFileDialog from './exportFileDialog.vue'
import { useLidarAlignAndCaliStore } from '@/store/modules/lidar_align_and_cali_module'
import { downloadZip } from '@/utils'

const LidarAlignAndCaliStore = useLidarAlignAndCaliStore()
const { t } = useI18n()
const alignSettingResultRef = ref()
const sourceGroundRef = ref()
const destGroundRef = ref()
const normalAlignAdvOptRef = ref()
const exportDialogRef = ref()
const lidarStore = useLidarModule()
const submitBtnDisabled = computed(() => {
  return (
    normalAlignSetting.uploadCsvStatus ||
    !normalAlignSetting.sourceLidarName ||
    !normalAlignSetting.destLidarName ||
    normalAlignSetting.sourceLidarName === normalAlignSetting.destLidarName
  )
})

const normalAlignSetting = reactive({
  // 步骤条提示
  activeSetting: 1,
  dataStatus: 'process',
  sourceStatus: 'wait',
  destStatus: 'wait',
  resultStatus: 'wait',
  // 上传目标和源点云成功
  uploadCsvStatus: false,
  // tab页面
  alignActiveTab: 'data',
  // 高级选项
  advancedOptForm: {} as any,
  /**
   * 源雷达相关
   */
  // 源雷达名称
  sourceLidarName: '',
  // 源雷达选项
  sourceLidarOpts: [] as any[],
  // 源-地面板
  sourceGroundName: '',
  // 源-目标板子数组
  sourceTargetItems: [] as any[],

  /**
   * 目标雷达
   */
  // 目标雷达
  destLidarName: '',
  // 目标雷达-地面板
  destGroundName: '',
  // 目标雷达-目标板子数组
  destTargetItems: [] as any[],
  // 目标雷达选项
  destLidarOpts: [] as any[],
  // 结果展示
  resultMatrix4: [] as any,
  // 结果展示
  resultTfParams: {
    x: 0,
    y: 0,
    z: 0,
    roll: 0,
    pitch: 0,
    yaw: 0,
  },
  error: 0,

  sourceTabDisaled: true,
  destTabDisabled: true,
  resultTabDisabled: true,
})
// 进度条
const handleTabsChange = (tabName: string) => {
  normalAlignSetting.alignActiveTab = tabName
  removeTarget()
  clearPlane()
  const names = [] as string[]
  names.push(normalAlignSetting.destLidarName)
  names.push(normalAlignSetting.sourceLidarName)
  if (tabName === 'source') {
    normalAlignSetting.activeSetting = 2
    sourceGroundRef.value.setPcCloud()
    // sourceGroundRef.value.createTableTargets()
    // sourceGroundRef.value.togglePlaneVisible(true)
  } else if (tabName === 'dest') {
    normalAlignSetting.activeSetting = 3
    destGroundRef.value.setPcCloud()
    // destGroundRef.value.createTableTargets()
    // destGroundRef.value.togglePlaneVisible(true)
  } else if (tabName === 'data') {
    normalAlignSetting.activeSetting = 1
    lidarStore.setItemsVisible(names, true)
  } else if (tabName === 'result') {
    normalAlignSetting.activeSetting = 4
    lidarStore.setItemsVisible(names, true)
  }
}

// const exchangeHandle = () => {
//   const template = normalAlignSetting.destLidarName
//   normalAlignSetting.destLidarName = normalAlignSetting.sourceLidarName
//   normalAlignSetting.sourceLidarName = template
//   //可能不需要这么繁琐
//   const result = normalAlignSetting.destLidarOpts
//   normalAlignSetting.destLidarOpts = normalAlignSetting.sourceLidarOpts
//   normalAlignSetting.sourceLidarOpts = result
// }
// 生成雷达选项
const getOptions = (name: string | undefined) => {
  const result: Array<any> = []
  lidarStore.sourceTable.forEach((item: any) => {
    if (item.rawFileValue) {
      result.push({
        label: item.name,
        value: item.name,
        disabled: name ? item.name == name : false,
      })
    }
  })
  return result
}
// 生成源雷达选项
const sourceLidarOptions = () => {
  normalAlignSetting.sourceLidarOpts = getOptions(normalAlignSetting.sourceLidarName)
}

// 生成目标雷达选项
const destLidarOptions = () => {
  normalAlignSetting.destLidarOpts = getOptions(normalAlignSetting.destLidarName)
}
// 选择源
const handleChangeSourceName = (val: string) => {
  normalAlignSetting.sourceLidarName = val

  // lidarStore.setLidarNeedCali([val], true)
}
// 选择目标
const handleChangeDestName = (val: string) => {
  normalAlignSetting.destLidarName = val
}

const uploadPcData = async (pcName: string) => {
  const item = lidarStore.sourceTable.find((item) => item.name === pcName)
  if (!item || !item?.rawFileValue) return
  const myForm = new FormData()
  myForm.append('points', item?.rawFileValue)
  myForm.append('name', pcName)
  const res = await postPoints(myForm)
  if (![200, 201].includes(res.status)) {
    ElMessage.error(res.msg)
    return Promise.resolve(false)
  } else {
    return Promise.resolve(true)
  }
}
// 提交点云
const handleSubmitPcData = async () => {
  if (normalAlignSetting.destLidarName === normalAlignSetting.sourceLidarName) return
  const sourceRes = await uploadPcData(normalAlignSetting.sourceLidarName)
  const destRes = await uploadPcData(normalAlignSetting.destLidarName)
  const params = {
    sourceDataName: normalAlignSetting.sourceLidarName,
    destinationDataName: normalAlignSetting.destLidarName,
  }
  const res = await postDataName(params)
  if ([200, 201].includes(res.status)) {
    normalAlignSetting.uploadCsvStatus = Boolean(sourceRes) && Boolean(destRes)
    normalAlignSetting.sourceTabDisaled = false
    normalAlignSetting.dataStatus = 'success'
    lidarStore.setLidarNeedCali(
      [normalAlignSetting.sourceLidarName, normalAlignSetting.destLidarName],
      true
    )
  } else {
    normalAlignSetting.uploadCsvStatus = false
    normalAlignSetting.sourceTabDisaled = true
    normalAlignSetting.dataStatus = 'wait'
  }
}
// 删除点云
const handleDeletePcData = async () => {
  const res = await deletePoints('')
  if ([200, 201].includes(res.status)) {
    normalAlignSetting.uploadCsvStatus = false
    normalAlignSetting.sourceLidarName = ''
    normalAlignSetting.destLidarName = ''
    //
    normalAlignSetting.destTabDisabled = true
    normalAlignSetting.sourceTabDisaled = true
    normalAlignSetting.resultTabDisabled = true
    //
    normalAlignSetting.dataStatus = 'wait'
    normalAlignSetting.destStatus = 'wait'
    normalAlignSetting.resultStatus = 'wait'
    normalAlignSetting.sourceStatus = 'wait'
    //
    destGroundRef.value.resetAllData()
    sourceGroundRef.value.resetAllData()
    lidarStore.setLidarAllCaliNeed(false)
  }
}
//
const handleSourceFinish = (lidarType: string, lidarName: string) => {
  // console.log('handleFinish', lidarType, lidarName)
  if (lidarName === normalAlignSetting.sourceLidarName && lidarType === 'source') {
    normalAlignSetting.sourceStatus = 'success'
    normalAlignSetting.destTabDisabled = false
  }
}
const handleDestFinish = (lidarType: string, lidarName: string) => {
  if (lidarName === normalAlignSetting.destLidarName && lidarType === 'dest') {
    normalAlignSetting.destStatus = 'success'
    normalAlignSetting.resultTabDisabled = false
  }
}

// 计算结果
const handleCalculate = async () => {
  const res = await getAlignSetResult()
  if ([200, 201].includes(res?.status)) {
    // 更新参数
    const matrix4 = res.data.matrix4
    normalAlignSetting.resultMatrix4 = matrix4
    normalAlignSetting.error = res.data.error
    normalAlignSetting.resultTfParams = matrix4ToTf(matrix4)
    lidarStore.setShowAxes(normalAlignSetting.sourceLidarName, true)
    lidarStore.updateAlignResultAction(
      matrix4,
      normalAlignSetting.sourceLidarName,
      normalAlignSetting.destLidarName
    )
    normalAlignSetting.resultStatus = 'success'
  }
}

const handleOpenAdvancedOption = () => {
  normalAlignAdvOptRef.value.setDialogVisible(true)
}

const handleExortAdvancedOption = () => {
  exportDialogRef.value.setDialogVisible(true)
}

// 导出数据
const handleExportData = (fileType: string, fileName: string) => {
  if (fileType == 'json') {
    downloadFile(
      JSON.stringify(normalAlignSetting.advancedOptForm, null, 2),
      `${fileName}.json`,
      'application/json'
    )
  }
  exportDialogRef.value.setDialogVisible(false)
}

const handleUpdateOptData = (data: any) => {
  normalAlignSetting.advancedOptForm = { ...data }
}
const handleExportAlignResult = () => {
  alignSettingResultRef.value.setDialogVisible(true)
}

const handleDownLoadAlignResult = (fileType: string, tfType: string, fileName: string) => {
  if (!fileName || !tfType || !fileType) return
  const alResults = LidarAlignAndCaliStore.alignResult(tfType)
  alResults.tfs = alResults.tfs.filter(
    (item) =>
      item.name === normalAlignSetting.sourceLidarName ||
      item.name === normalAlignSetting.destLidarName
  )
  if (fileType === 'json') {
    const calibrations = alResults.tfs.map((item) => {
      return {
        ...item,
        tfParent: normalAlignSetting.destLidarName,
      }
    })
    const date = new Date()
    const downloadData = {
      calibrations,
      angularUnit: tfType,
      utcDate: date.toUTCString(),
      localDate: date.toLocaleString(),
    }
    downloadFile(JSON.stringify(downloadData, null, 2), `${fileName}.json`, 'text/plain')
  } else if (fileType === 'csv') {
    const destStr = LidarAlignAndCaliStore.getPcCsvStr(normalAlignSetting.destLidarName)
    const sourceStr = LidarAlignAndCaliStore.getPcCsvStr(normalAlignSetting.sourceLidarName)
    const csvFiles: any = []
    const destFile = {
      name: `${normalAlignSetting.destLidarName}.csv`,
      content: destStr,
    }
    csvFiles.push(destFile)
    const sourceFile = {
      name: `${normalAlignSetting.sourceLidarName}.csv`,
      content: sourceStr,
    }
    csvFiles.push(sourceFile)
    downloadZip(csvFiles, `${fileName}.zip`, 'text/plain')
  }

  alignSettingResultRef.value.setDialogVisible(false)
}

onMounted(async () => {
  await handleDeletePcData()
  clearPlane()
  removeTarget()
})
</script>
