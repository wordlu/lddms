<template>
  <TabContents>
    <template #params_setting>
      <!-- <PcController ref="pcRef"></PcController> -->
      <ParamSettingArea @update-params-status="handleChangeParamsStatus"></ParamSettingArea>
    </template>
    <template #cali_data>
      <div class="tool">
        <PcController ref="pcRef"></PcController>
      </div>
      <CaliDataArea @set-path="setPath"></CaliDataArea>
    </template>
    <template #cali_result>
      <CaliResultArea
        :featurePath="feature_path"
        :resultPath="result_path"
        @export-feature="handleExportFeature"
        @calculate="handleCalculate"
        @delete-all="handleDeleteAll">
      </CaliResultArea>
    </template>
  </TabContents>
</template>
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { useCameraModuleStore } from '@/store/modules/camera_cali_module'
import { deletCameraCaliAllData, cameraCaliExtrinsicMat } from '@/api_v1/camera_source'
import { getServerStatic } from '@/api_v1/data_source'
import PcController from '@/components/pc_contorl/pcControllerNoTab.vue'
import TabContents from '@/components/camera_cali/components/TabContents.vue'
import ParamSettingArea from './components/paramSettingArea.vue'
import CaliDataArea from './components/caliDataArea.vue'
import CaliResultArea from './components/CaliResultArea.vue'
import { downloadFile } from '@/utils/index'

const { t } = useI18n()

const pcRef = ref()
const cameraCaliStore = useCameraModuleStore()

let featurePoints: any = null

const selectedPath = ref<string>('')
const feature_path = ref<string>('') // 参与计算的棋盘格特征点存储位置
const result_path = ref<string>('') // 计算结果存储路径

const handleChangeParamsStatus = (status: boolean) => {
  if (!status) {
    cameraCaliStore.setCaliDataTabDisabled(true)
    cameraCaliStore.setCaliResultTabDisabled(true)
  } else {
    cameraCaliStore.setCaliDataTabDisabled(false)
    cameraCaliStore.setCaliResultTabDisabled(true)
  }
}

onMounted(() => {
  cameraCaliStore.pageSign = 2
  // pcRef.value.selModeChange('move')
})

// 单机版选择文件路径事件
function setPath(path: string) {
  selectedPath.value = path
}

// 点击"计算"按钮,计算外参标定结果
async function handleCalculate() {
  const ids = cameraCaliStore.calculatingItems.map((item) => item.id)
  const res: any = await cameraCaliExtrinsicMat({ ids, path: selectedPath.value || null })
  if ([200, 201].includes(res.status)) {
    feature_path.value = res.data.feature_path || ''
    result_path.value = res.data.extrinsic_path || ''
    featurePoints = res.data.feature_points || null
    ElMessage.success(t('camera.getExtrinsicSucceed'))
    cameraCaliStore.updateExtrinsicResult(res.data)
  } else {
    ElMessage.error(t('camera.getExtrinsicFailed'))
  }
}

// 点击特征点"导出"按钮,导出特征点
function handleExportFeature() {
  if (featurePoints) {
    // 网络版
    downloadFile(JSON.stringify(featurePoints, null, 2), `features.json`, 'application/json')
  } else if (feature_path.value) {
    // 单机版
    getServerStatic(feature_path.value).then((res) => {
      downloadFile(
        JSON.stringify(res, null, 2),
        `camera_cali_extrinsic_result.json`,
        'application/json'
      )
    })
  }
}

// 删除所有数据
async function handleDeleteAll() {
  const res = await deletCameraCaliAllData()
  if ([200, 201].includes(res.status)) {
    ElMessage.success(t('camera.clearOk'))
    cameraCaliStore.removeExtrinsicData()
  } else {
    ElMessage.error(t('camera.clearErr'))
  }
  feature_path.value = ''
  result_path.value = ''
  featurePoints = ''
}
</script>
