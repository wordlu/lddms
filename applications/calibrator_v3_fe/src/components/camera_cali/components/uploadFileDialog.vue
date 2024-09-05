<template>
  <el-dialog
    class="self-upload"
    :title="props.title"
    :model-value="props.dialogVisible"
    :close-on-click-modal="props.dialogCloseOnClickModal"
    :close-on-press-escape="props.dialogCloseOnPressEscape"
    :show-close="props.dialogShowClose"
    :destroy-on-close="props.dialogDestroyOnClose">
    <el-upload
      ref="uploadRef"
      drag
      :multiple="true"
      :auto-upload="false"
      :accept="props.acceptFileType"
      :limit="props.fileNumLimit"
      :action="props.action"
      :on-change="onChangeHandler"
      :on-remove="onRemoveHandler"
      :on-error="onErrorHandler"
      :file-list="uploadData.fileList">
      <el-icon class="el-icon--upload"><upload-filled /></el-icon>
      <div class="el-upload__text">
        {{ t('common.dragMsg') }} <em>{{ t('common.clickHere') }}</em>
      </div>
    </el-upload>
    <div :v-show="showProgress" class="progress">
      <el-progress
        type="dashboard"
        :percentage="props.progressVal"
        :color="ProgressColors"></el-progress>
    </div>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleCancel">{{ t('common.cancel') }}</el-button>
        <el-button type="primary" @click="handleConfirm">
          {{ t('common.confirm') }}
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import type { UploadFile, UploadInstance } from 'element-plus'
import { UploadFilled } from '@element-plus/icons-vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
//
const ProgressColors = [
  { color: '#f56c6c', percentage: 20 },
  { color: '#e6a23c', percentage: 40 },
  { color: '#5cb87a', percentage: 60 },
  { color: '#1989fa', percentage: 80 },
  { color: '#6f7ad3', percentage: 100 },
]
//
const uploadRef = ref<UploadInstance>()
// 对话框展示状态
// const dialogVisible = ref<boolean>(false)
// 上传进度
// const progressVal = ref<number>(0)
//
const showProgress = ref<boolean>(false)
//
const props = defineProps({
  //
  dialogVisible: {
    type: Boolean,
    default: false,
  },
  // 点击蒙层自动关闭
  dialogCloseOnClickModal: {
    type: Boolean,
    default: false,
  },
  // 默认关闭敲击键盘关闭
  dialogCloseOnPressEscape: {
    type: Boolean,
    default: false,
  },
  // 默认不展示关闭按钮
  dialogShowClose: {
    type: Boolean,
    default: false,
  },
  dialogDestroyOnClose: {
    type: Boolean,
    default: true,
  },
  acceptFileType: {
    type: String,
    default: 'image/*',
  },
  fileNumLimit: {
    type: Number,
    default: 60,
  },
  action: {
    type: String,
    default: '#',
  },
  progressVal: {
    type: Number,
    default: 0,
  },
  title: {
    type: String,
    default: '',
  },
})
//
const uploadData = reactive({
  fileList: [] as any[],
})
//
const emits = defineEmits<{
  (e: 'updateFileList', value: any[]): void
  (e: 'sendCancel'): void
}>()
// 取消
const handleCancel = () => {
  uploadData.fileList = []
  uploadRef.value?.clearFiles()
  emits('sendCancel')
}
// 提交 只需要提交识别到的文件
const handleConfirm = () => {
  emits('updateFileList', uploadData.fileList)
}
// 错误处理
const onErrorHandler = () => {
  uploadData.fileList = []
  uploadRef.value?.clearFiles()
}
// 移除文件
const onRemoveHandler = (file: UploadFile, fileList: UploadFile[]) => {
  uploadData.fileList = fileList
}
// 监听文件变化
const onChangeHandler = (file: UploadFile, fileList: UploadFile[]) => {
  uploadData.fileList = fileList
}
defineExpose({ onErrorHandler })
//
</script>
<style scoped lang="scss">
.progress {
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
<style lang="scss">
.self-upload .el-upload-list {
  max-height: 280px;
  overflow: auto;
}
</style>
