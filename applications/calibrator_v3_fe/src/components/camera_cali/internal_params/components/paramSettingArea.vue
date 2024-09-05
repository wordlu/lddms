<template>
  <div class="setting_area">
    <!-- <el-divider content-position="center">{{ t('camera.chessboardParam') }}</el-divider> -->
    <el-collapse v-model="activeNames">
      <!-- 棋盘格参数设定 -->
      <el-collapse-item :title="t('cameraCali.chessboardParam')" name="1">
        <div class="pt-8">
          <CheckBoardArea
            ref="checkBoardRef"
            :incAddCaliBtnDisabled="incAddCaliBtnDisabledRef"></CheckBoardArea>
        </div>
        <div class="flex ml-14 mt-3">
          <BeatutifyContent :content="t('camera.cameraType')"></BeatutifyContent>
          <el-select v-model="cameraTypeRef" size="small" @change="handleCameraType">
            <el-option value="pinhole" :label="t('camera.pinhole')"></el-option>
            <el-option value="fisheye" :label="t('camera.fisheye')"></el-option>
          </el-select>
        </div>
        <div class="pt-4 pl-2">
          <el-button
            type="primary"
            :disabled="incAddCaliBtnDisabledRef"
            @click="handleSubmitCheckBoard"
            >{{ t('cameraCali.submit') }}</el-button
          >
          <el-button type="info" :disabled="!incAddCaliBtnDisabledRef" @click="handleCancel">{{
            t('cameraCali.cancel')
          }}</el-button>
        </div>
      </el-collapse-item>
      <!-- 内参 去除畸变 校验 -->
      <el-collapse-item title="去畸变校验" name="2">
        <distorArea></distorArea>
      </el-collapse-item>
    </el-collapse>
  </div>
</template>
<script lang="ts" setup>
import { ref } from 'vue'
import { sendChessBoard } from '@/api_v1/camera_source'
import { ElMessage } from 'element-plus'
import CheckBoardArea from '@/components/camera_cali/components/checkboard.vue'
import BeatutifyContent from '@/components/components/beatutifyContent.vue'
import distorArea from './distorArea.vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
// const lang = localStorage.getItem('lang') || 'zh-CN'

// const widthLimtComp = computed(() => {
//   return lang === 'zh-CN' ? 100 : 150
// })
const checkBoardRef = ref()
const incAddCaliBtnDisabledRef = ref<boolean>(false)
const activeNames = ref(['1'])
const cameraTypeRef = ref<string>('pinhole')
//
const emits = defineEmits<{
  (e: 'updateParamsStatus', value: boolean): void
  (e: 'updateCameraType', value: string): void
}>()

const handleCameraType = (type: string) => {
  emits('updateCameraType', type)
}
//
const handleSubmitCheckBoard = async () => {
  // 检测状态
  const cbRes = await checkBoardRef.value.getGridFormData()
  if (!cbRes || cbRes?.status !== 200) {
    // 如果检测棋盘格设置出现问题，则无法点击棋盘格
    ElMessage.error(t('cameraCali.checkBoardError'))
    emits('updateParamsStatus', false)
    incAddCaliBtnDisabledRef.value = false
    return
  } else {
    // 如果棋盘格设置没有问题，则可继续点击棋盘格
    const sendChessBoardRes = await sendChessBoard({
      ...cbRes.gridParam,
      cameraType: cameraTypeRef.value,
    })
    if ([201, 200].includes(sendChessBoardRes.status)) {
      ElMessage.success(t('cameraCali.checkBoardSetSuccess'))
      emits('updateParamsStatus', true)
      incAddCaliBtnDisabledRef.value = true
    }
  }
}
//
const setIncAddCaliBtnDisabledStatus = (val: boolean) => {
  incAddCaliBtnDisabledRef.value = val
}
const handleCancel = () => {
  setIncAddCaliBtnDisabledStatus(false)
  emits('updateParamsStatus', false)
}
//
defineExpose({ setIncAddCaliBtnDisabledStatus })
</script>
