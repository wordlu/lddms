<template>
  <el-button type="primary" @click="handleShowReadDialog">
    {{ text || '加载数据' }}
  </el-button>

  <!-- 上传组件 -->
  <UploadFileDialog
    ref="uploadFileDialogRef"
    :accept-file-type="acceptFileType"
    :file-num-limit="fileLimit"
    :dialogVisible="dialogVisible"
    :progressVal="progressVal"
    @send-cancel="handleCloseDialog"
    @update-file-list="handleUploadFileList"></UploadFileDialog>

  <!-- 选择文件组件 -->
  <SelectFile
    v-if="showSelectFile"
    :isdir="isdir"
    @close="showSelectFile = false"
    @confirm="handleConfirmFile" />
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import UploadFileDialog from './uploadFileDialog.vue'
import SelectFile from '@/components/common/SelectFile.vue'
import { useIndexStore } from '@/store/modules'
import { UploadFile } from 'element-plus'

const indexStore = useIndexStore()

interface Props {
  text: string
  isdir?: boolean
  acceptFileType?: string
  fileLimit?: number
}
const props = withDefaults(defineProps<Props>(), {
  text: '',
  isdir: false,
  acceptFileType: '.json',
  fileLimit: 1,
})

const emits = defineEmits<{
  (e: 'select', path: string): void
  (e: 'upload-file', files: UploadFile[]): void
}>()
const uploadFileDialogRef = ref() // 上传文件组件实例

const dialogVisible = ref<boolean>(false) // 控制上传文件弹窗的展示
const progressVal = ref<number>(0) // 控制上传文件弹窗内的进度条进度
const showSelectFile = ref<boolean>(false) // 控制选择服务器文件的弹窗显示

function handleShowReadDialog() {
  if (indexStore.isSingle) {
    showSelectFile.value = true
  } else {
    dialogVisible.value = true
    progressVal.value = 0
    uploadFileDialogRef.value.onErrorHandler()
  }
}

function handleConfirmFile(path: string) {
  emits('select', path)
  showSelectFile.value = false
}

function handleCloseDialog() {
  dialogVisible.value = false
  progressVal.value = 0
  uploadFileDialogRef.value.onErrorHandler()
}

function handleUploadFileList(files: UploadFile[]) {
  emits('upload-file', files)
  handleCloseDialog()
  uploadFileDialogRef.value.onErrorHandler()
}
</script>

<style scoped></style>
