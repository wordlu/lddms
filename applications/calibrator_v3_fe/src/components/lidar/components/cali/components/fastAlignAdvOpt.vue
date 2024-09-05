<template>
  <el-dialog
    v-model="dialogVisible"
    :title="props.title || t('cameraCali.advancedOpt')"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :show-close="false"
    :destroy-on-close="true">
    <!--  -->
    <div class="pb-4">
      <el-button type="primary" @click="handleImportData">{{ t('cameraCali.readFile') }}</el-button>
    </div>
    <JsonEditorVue
      v-model="advancedForm.data"
      class="editor"
      lang="json"
      :modeList="['code']"
      :theme="aceConfig.theme"
      :readonly="aceConfig.readOnly"
      @blur="remarkValidate"></JsonEditorVue>

    <template #footer>
      <el-button @click="setDialogVisible(false)">{{ t('common.cancel') }}</el-button>
      <el-button type="primary" @click="handleSubmitData">{{ t('common.confirm') }}</el-button>
    </template>
    <UploadFileDialog
      ref="uploadFileDialogRef"
      accept-file-type=".json"
      :file-num-limit="1"
      :dialogVisible="caliData.dialogVisible"
      :progressVal="caliData.progressVal"
      @send-cancel="handleCloseDialog"
      @update-file-list="handleUploadFileList"></UploadFileDialog>
  </el-dialog>
</template>
<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import JsonEditorVue from 'json-editor-vue3'
import { useLidarAlignAndCaliStore } from '@/store/modules/lidar_align_and_cali_module'
import UploadFileDialog from './uploadFileDialog.vue'
import { ElMessage, UploadFile, UploadRawFile } from 'element-plus'
const { t } = useI18n()
const LidarAlignAndCaliStore = useLidarAlignAndCaliStore()
//
const editorFlag = ref<boolean>(false)
const uploadFileDialogRef = ref()
//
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

const aceConfig = reactive({
  lang: 'json', //解析json
  theme: 'chrome', //主题

  readOnly: false, //是否只读
})
const caliData = reactive({
  // 上传组件展示状态
  dialogVisible: false,
  // 上传进度
  progressVal: 0,
})
const advancedForm = reactive<any>({
  data: LidarAlignAndCaliStore.advancedOpts,
})

// 校验json 编辑器内容格式
const remarkValidate = async (editor: any) => {
  // if (!editor) return;
  const res = await editor.validate()

  // res 是错误列表，如果是空数组，则表示检测没有错误
  if (res.length != 0) {
    editorFlag.value = false
  } else {
    editorFlag.value = true
  }
}

const dialogVisible = ref<boolean>(false)
//
const setDialogVisible = (visAble: boolean) => {
  dialogVisible.value = visAble
  if (!visAble) {
    handleCloseDialog()
  }
}
const handleCloseDialog = () => {
  caliData.dialogVisible = false
  caliData.progressVal = 0
  uploadFileDialogRef.value.onErrorHandler()
}

const excuteJsonData: (fileRaw: UploadRawFile) => Promise<any> = (fileRaw: UploadRawFile) => {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.readAsText(fileRaw)
    reader.onload = (e: any) => {
      try {
        const opts = JSON.parse(e.target.result)
        // radarPreStore.setAdvancedOptsAction(opts)
        resolve({
          status: 200,
          data: opts,
        })
      } catch (err) {
        ElMessage.error(`Parse file failed! Please check the file.${err}`)
        // return true
        resolve({
          status: 500,
        })
      }
    }
  })
}

// 上传文件组件
const handleUploadFileList = async (fileList: UploadFile[]) => {
  if (!fileList.length || !fileList[0].raw) return
  const res = await excuteJsonData(fileList[0].raw)
  if (res.status === 200 && res?.data) {
    advancedForm.data = res.data
    handleCloseDialog()
  }
}
const handleImportData = () => {
  caliData.dialogVisible = true
  caliData.progressVal = 0
  uploadFileDialogRef.value.onErrorHandler()
}
const handleSubmitData = () => {
  setTimeout(() => {
    if (advancedForm.data === null) {
      ElMessage({
        message: 'fomat error',
        type: 'error',
      })
      return
    }
    let submitData = undefined
    try {
      const data = JSON.parse(JSON.stringify(advancedForm.data, null, 2))
      submitData = data
    } catch (error) {
      ElMessage.error('data error')
      submitData = undefined
    } finally {
      if (
        submitData !== undefined &&
        submitData !== null &&
        Object.getOwnPropertyNames(submitData).length &&
        editorFlag.value
      ) {
        LidarAlignAndCaliStore.advancedOpts = { ...advancedForm.data }
        setDialogVisible(false)
      } else {
        ElMessage({
          message: 'fomat error',
          type: 'error',
        })
      }
    }
  }, 0)
}

// 传递
defineExpose({ setDialogVisible })
</script>

<style lang="scss">
.jsoneditor-poweredBy {
  display: none;
}
</style>
