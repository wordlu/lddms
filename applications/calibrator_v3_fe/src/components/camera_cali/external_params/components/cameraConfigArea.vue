<template>
  <div>
    <el-button>{{ t('cameraCali.loadAdvancedOption') }}</el-button>
    <el-button>{{ t('cameraCali.exportAdvancedOption') }}</el-button>
  </div>
  <div class="config_area">
    <!-- <el-button>提交配置</el-button> -->
    <!-- 注意这块的逻辑要考虑首次调用加载的API后，存储到localstorage中，之后每次首先读取开关 -->
    <el-form :model="findPcChessboardData">
      <!-- 棋盘格是否正向摆放 -->
      <el-form-item :label="t('cameraCali.checkerboardIsPlacedInVertical')">
        <el-switch
          v-model="findPcChessboardData.checkerboard_is_placed_in_vertical"
          :disabled="optDisabled" />
      </el-form-item>
      <!-- 降采样规格 -->
      <el-form-item :label="t('cameraCali.downsamplingSize')">
        <el-input-number
          v-model="findPcChessboardData.downsampling_size"
          :min="0"
          :max="10"
          controls-position="right"
          size="large"
          :disabled="optDisabled" />
      </el-form-item>
      <!-- 降采样规格 -->
      <el-form-item :label="t('cameraCali.withIntensityCalculate')">
        <el-switch
          v-model="findPcChessboardData.with_intensity_calculate"
          :disabled="optDisabled" />
      </el-form-item>
    </el-form>
  </div>
  <div>
    <el-button>提交选项</el-button>
  </div>
</template>
<script setup lang="ts">
import { reactive, ref } from 'vue'
import type {
  FindPcChessboardDataType,
  CameraCaliAdvancedOptionsType,
} from '@/components/camera_cali/@types'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
// 伪loading状态，当且仅当读取到配置后修改成false
const optDisabled = ref<boolean>(true)
// 定义棋盘格配置字段
const findPcChessboardData = reactive<FindPcChessboardDataType>({
  // 是否正着摆放
  checkerboard_is_placed_in_vertical: true,
  // 降采样体积
  downsampling_size: 0,
  // 是否携带反射强度计算
  with_intensity_calculate: false,
})

const exportConfigData = () => {
  const reqData: CameraCaliAdvancedOptionsType = {
    find_pc_chessboard: findPcChessboardData,
    find_img_chessboard: {},
    get_extrinsic_mat: {},
  }
  // 提交
}

//
</script>
