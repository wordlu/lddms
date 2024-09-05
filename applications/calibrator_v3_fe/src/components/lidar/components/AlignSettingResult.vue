<template>
  <el-dialog
    v-model="dialogVisible"
    :title="props.title"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :show-close="false"
    :destroy-on-close="true">
    <el-divider content-position="center">
      {{ t('common.fileName') }}
    </el-divider>
    <el-input v-model="fileNameRef" />
    <el-divider content-position="center">
      {{ t('common.fileType') }}
    </el-divider>
    <el-radio-group v-model="downloadResultFileType" class="downloadFile">
      <el-radio-button label="json"></el-radio-button>
      <el-radio-button v-if="props.csvRadioVisible" label="csv"></el-radio-button>
    </el-radio-group>
    <el-divider content-position="center">
      {{ t('common.fileType') }}
    </el-divider>
    <el-radio-group v-model="downloadTfParamType" class="downloadFile">
      <el-radio-button label="radian"></el-radio-button>
      <el-radio-button label="degree"></el-radio-button>
    </el-radio-group>
    <template #footer>
      <el-button @click="setDialogVisible(false)">{{ t('common.cancel') }}</el-button>
      <el-button type="primary" @click="startDownloadResult">{{ t('common.confirm') }}</el-button>
    </template>
  </el-dialog>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()

const props = defineProps({
  title: {
    type: String,
    default: '',
  },
  fileName: {
    type: String,
    default: '',
  },
  csvRadioVisible: {
    type: Boolean,
    default: true,
  },
})

const fileNameRef = ref<string>(props.fileName)

const emits = defineEmits<{
  (e: 'updateDownloadValue', value: string, type: string, name: string): void
}>()
const dialogVisible = ref<boolean>(false)
const downloadResultFileType = ref<string>('json')
const downloadTfParamType = ref<string>('radian')
const setDialogVisible = (visAble: boolean) => {
  dialogVisible.value = visAble
}
const startDownloadResult = () => {
  if (!fileNameRef.value) return
  emits(
    'updateDownloadValue',
    downloadResultFileType.value,
    downloadTfParamType.value,
    fileNameRef.value
  )
}

// 传递
defineExpose({ setDialogVisible })
</script>

<style scoped lang="scss">
.downloadFile {
  position: relative;
  left: 50%;
  transform: translateX(-50%);
}
</style>
