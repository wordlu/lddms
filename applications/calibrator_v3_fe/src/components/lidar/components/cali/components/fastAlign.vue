<template>
  <el-descriptions :column="1" border>
    <el-descriptions-item :label="t('lidar.source')">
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
    </el-descriptions-item>
    <el-descriptions-item :label="t('lidar.destination')">
      <el-select
        :model-value="destinationRef"
        size="default"
        placeholder="Select"
        @focus="getDestination"
        @change="handleChangeDestOpt">
        <el-option
          v-for="item in destinationOptions"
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
      <el-button @click="handleOpenAdvancedOption">
        {{ t('lidar.loadOptions') }}
      </el-button>
      <!-- 导出高级选项 -->
      <el-button @click="handleExortAdvancedOption">
        {{ t('lidar.exportOptions') }}
      </el-button>
    </el-descriptions-item>
    <!-- 计算 -->
    <el-descriptions-item :label="t('lidar.operation')">
      <el-button type="primary" plain @click="exchangeHandle">{{ t('lidar.exchange') }}</el-button>
      <el-button type="primary" @click="handleCalculate">{{ t('lidar.calculate') }}</el-button>
      <el-button type="primary" @click="handleExportFastAlignResult">{{
        t('lidar.exportResult')
      }}</el-button>
    </el-descriptions-item>
    <!-- 展示结果 -->
    <el-descriptions-item :label="t('common.data')">
      <el-descriptions :column="1" border class="mt-2">
        <el-descriptions-item label="error">
          {{ LidarAlignAndCaliStore.quickAlignResult.error }}
        </el-descriptions-item>
        <el-descriptions-item label="matrix4">
          <matrix4Area :data="LidarAlignAndCaliStore.quickAlignResult.matrix4"></matrix4Area>
        </el-descriptions-item>
        <el-descriptions-item label="tf">
          <div class="pl-2">
            <span>x:{{ LidarAlignAndCaliStore.quickAlignResult.tfResult.x.toFixed(3) }}</span>
            <span class="pl-10"
              >y:{{ LidarAlignAndCaliStore.quickAlignResult.tfResult.y.toFixed(3) }}</span
            ><span class="pl-10"
              >z:{{ LidarAlignAndCaliStore.quickAlignResult.tfResult.z.toFixed(3) }}</span
            >
          </div>
          <div class="pl-2 pt-2">
            <span>roll:{{ LidarAlignAndCaliStore.quickAlignResult.tfResult.roll.toFixed(3) }}</span
            ><span class="pl-4"
              >pitch:{{ LidarAlignAndCaliStore.quickAlignResult.tfResult.pitch.toFixed(3) }}</span
            ><span class="pl-4"
              >yaw:{{ LidarAlignAndCaliStore.quickAlignResult.tfResult.yaw.toFixed(3) }}</span
            >
          </div>
        </el-descriptions-item>
      </el-descriptions>
    </el-descriptions-item>
  </el-descriptions>
  <ExportFileDialog
    ref="exportDialogRef"
    file-name="fast_align_advced_opt"
    @update-download-value="handleExportData"></ExportFileDialog>
  <fastAlignAdvOpt ref="fastAlignAdvOptRef"></fastAlignAdvOpt>
  <AlignSettingResult
    ref="alignSettingResultRef"
    fileName="fast_align_result"
    @update-download-value="handleDownLoadAlignResult"></AlignSettingResult>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLidarModule } from '@/store/modules/lidar_module'
import { QuickAlignResType } from '@/store/types/lidar_align_and_cali_control'
import { matrix4ToTf } from '@/utils'
import ExportFileDialog from './exportFileDialog.vue'
import { useLidarAlignAndCaliStore } from '@/store/modules/lidar_align_and_cali_module'
import matrix4Area from '@/components/lidar/components/perHandle/matrix4Area.vue'
import { postFastAlign, getFastAlign } from '@/api_v1/data_source'
import { downloadFile } from '@/utils/download'
import fastAlignAdvOpt from './fastAlignAdvOpt.vue'
import AlignSettingResult from '@/components/lidar/components/AlignSettingResult.vue'
const fastAlignAdvOptRef = ref()
const exportDialogRef = ref()
const alignSettingResultRef = ref()
const { t } = useI18n()
const lidarStore = useLidarModule()
const LidarAlignAndCaliStore = useLidarAlignAndCaliStore()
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

// 选项
const sourceOptions = ref<Array<any>>([])
const destinationOptions = ref<Array<any>>([])
// select选中值
const sourceRef = ref<string>('')
const destinationRef = ref<string>('')
// 生成选项
const getDestination = () => {
  let result = getOptions(sourceRef.value)
  destinationOptions.value = result
}
const getSourceOption = () => {
  const result = getOptions(destinationRef.value)
  sourceOptions.value = result
}
/**
 * 交换
 */
const exchangeHandle = () => {
  const template = destinationRef.value
  destinationRef.value = sourceRef.value
  sourceRef.value = template
  //可能不需要这么繁琐
  const result = sourceOptions.value
  sourceOptions.value = destinationOptions.value
  destinationOptions.value = result
}
// select回调
const handleChangeSourceOpt = (val: string) => {
  if (lidarStore.sourceTable.findIndex((item) => item.name === val) !== -1) {
    sourceRef.value = val
    LidarAlignAndCaliStore.quickAlignSourceName = val
  } else {
    sourceRef.value = ''
    LidarAlignAndCaliStore.quickAlignSourceName = ''
  }
}
//
const handleChangeDestOpt = (val: string) => {
  if (lidarStore.sourceTable.findIndex((item) => item.name === val) !== -1) {
    destinationRef.value = val
    LidarAlignAndCaliStore.quickAlignTargetName = val
  } else {
    destinationRef.value = ''
    LidarAlignAndCaliStore.quickAlignTargetName = ''
  }
}
//
const getAlignSetResult = async (params: any) => {
  const alignRes = await postFastAlign(params)
  if ([200, 201].includes(alignRes?.status)) {
    const matResTimer = setInterval(async () => {
      const matRes: QuickAlignResType = await getFastAlign()
      if ([200, 201].includes(matRes?.status) && !matRes?.msg) {
        clearInterval(matResTimer)
        const { error, matrix4, name: childName } = matRes.data
        LidarAlignAndCaliStore.quickAlignResult.error = error
        LidarAlignAndCaliStore.quickAlignResult.matrix4 = matrix4
        LidarAlignAndCaliStore.quickAlignResult.tfResult = matrix4ToTf(matrix4)
        lidarStore.sourceTable.forEach((item) => {
          if (item.name === childName) {
            // item.tfParent = destinationRef.value
            //
            lidarStore.getCurPointIndex(childName)
            lidarStore.changePcProps('tf', matrix4ToTf(matrix4))
            item.tf = LidarAlignAndCaliStore.quickAlignResult.tfResult
          }
        })
      }
    }, 1500)
  }
}
// 计算
const handleCalculate = async () => {
  const params = await LidarAlignAndCaliStore.quickAlignCalulateParams()
  await getAlignSetResult(params)
}
// 加载选项
const handleOpenAdvancedOption = () => {
  fastAlignAdvOptRef.value.setDialogVisible(true)
}
// 导出选项
const handleExortAdvancedOption = () => {
  exportDialogRef.value.setDialogVisible(true)
}
// 导出数据
const handleExportData = (fileType: string, fileName: string) => {
  if (fileType == 'json') {
    downloadFile(
      JSON.stringify(LidarAlignAndCaliStore.advancedOpts, null, 2),
      `${fileName}.json`,
      'application/json'
    )
  }
  exportDialogRef.value.setDialogVisible(false)
}
// 导出快速配准的算法结果
const handleExportFastAlignResult = () => {
  alignSettingResultRef.value.setDialogVisible(true)
}
//
const handleDownLoadAlignResult = (fileType: string, tfType: string, fileName: string) => {
  if (!fileName || !tfType || !fileType) return
  LidarAlignAndCaliStore.exportFastAlignResult(fileType, tfType, fileName)
  alignSettingResultRef.value.setDialogVisible(false)
}
</script>
