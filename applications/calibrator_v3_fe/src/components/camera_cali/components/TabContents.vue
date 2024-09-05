<template>
  <el-tabs v-model="activeName" type="border-card" class="demo-tabs">
    <el-tab-pane
      :label="t('cameraCali.caliParams')"
      name="params"
      :disabled="cameraCaliStore.paramsTabDisabled">
      <slot name="params_setting"></slot>
    </el-tab-pane>
    <el-tab-pane
      :label="t('cameraCali.caliData')"
      name="cali"
      :disabled="cameraCaliStore.caliDataTabDisabled">
      <slot name="cali_data"></slot>
    </el-tab-pane>
    <el-tab-pane
      v-if="props.caliResultTabVisible"
      :label="t('cameraCali.caliResult')"
      name="result"
      :disabled="cameraCaliStore.caliResultTabDisabled">
      <slot name="cali_result"></slot>
    </el-tab-pane>
  </el-tabs>
</template>
<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useCameraModuleStore } from '@/store/modules/camera_cali_module'
const { t } = useI18n()
const activeName = ref('params')
const cameraCaliStore = useCameraModuleStore()

const props = defineProps({
  caliResultTabVisible: {
    type: Boolean,
    default: true,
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
