<!-- 导出 -->

<template>
  <el-dialog
    v-model="dialogVisible"
    :title="props.title"
    :destroy-on-close="true"
    :close-on-click-modal="false">
    <el-divider content-position="center">
      {{ t('common.fileName') }}
    </el-divider>
    <el-input v-model="fileNameRef" />
    <el-divider content-position="center">
      {{ t('common.fileType') }}
    </el-divider>
    <el-radio-group v-model="downloadResultFileType" class="downloadFile">
      <el-radio-button label="pcd"></el-radio-button>
      <el-radio-button label="csv"></el-radio-button>
    </el-radio-group>
    <template #footer>
      <el-button @click="setDialogVisible(false)">{{ t('common.cancel') }}</el-button>
      <el-button type="primary" @click="startDownloadResult">{{ t('common.confirm') }}</el-button>
    </template>
  </el-dialog>
</template>
<script setup lang="ts">
import { ref, watch } from 'vue'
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
})

const fileNameRef = ref<string>('')

const emits = defineEmits<{
  (e: 'updateDownloadType', value: string, name: string): void
}>()
const dialogVisible = ref<boolean>(false)
const downloadResultFileType = ref<string>('csv')
const setDialogVisible = (visAble: boolean) => {
  dialogVisible.value = visAble
}
const startDownloadResult = () => {
  if (!fileNameRef.value) return
  emits('updateDownloadType', downloadResultFileType.value, fileNameRef.value)
}

// 传递
defineExpose({ setDialogVisible })

watch(
  () => props.fileName,
  (newValue: string) => {
    fileNameRef.value = newValue
  },
  { deep: true }
)
</script>

<style scoped lang="scss">
.downloadFile {
  position: relative;
  left: 50%;
  transform: translateX(-50%);
}
</style>
