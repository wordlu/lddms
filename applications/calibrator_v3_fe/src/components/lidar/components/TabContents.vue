<template>
  <el-tabs v-model="activeName" type="border-card" class="demo-tabs">
    <!-- <el-tab-pane :label="t('common.displaySettings')" name="pcSetting">
      <slot name="point_cloud_setting"></slot>
    </el-tab-pane> -->
    <el-tab-pane :label="props.paramsTabName" name="params">
      <slot name="params_setting"></slot>
    </el-tab-pane>
    <el-tab-pane :label="props.caliTabName" name="cali">
      <slot name="cali_data"></slot>
    </el-tab-pane>
    <el-tab-pane
      v-if="props.caliResultTabVisible"
      :label="props.resultTabName || t('lidar.calibration')"
      name="result">
      <slot name="cali_result"></slot>
    </el-tab-pane>
  </el-tabs>
</template>
<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const activeName = ref('params')

const props = defineProps({
  caliResultTabVisible: {
    type: Boolean,
    default: true,
  },
  paramsTabName: {
    type: String,
    default: '',
  },
  caliTabName: {
    type: String,
    default: '',
  },
  resultTabName: {
    type: String,
    default: '',
  },
})
</script>
<style lang="scss" scoped>
:deep(.demo-tabs > .el-tabs__content) {
  padding: 4px;
  color: #6b778c;
  font-size: 32px;
  font-weight: 600;
}
</style>
