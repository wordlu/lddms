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
    <div class="pb-4">
      <el-form :model="optForm" label-position="left">
        <el-form-item :label="t('lidar.oppositeDirection')">
          <el-switch v-model="optForm.yawReverse" />
        </el-form-item>
      </el-form>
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
import { postAdvancedOpts } from '@/api_v1/data_source'
import { useLidarAlignAndCaliStore } from '@/store/modules/lidar_align_and_cali_module'
import UploadFileDialog from '../uploadFileDialog.vue'
import { ElMessage, UploadFile, UploadRawFile } from 'element-plus'
const { t } = useI18n()
const LidarAlignAndCaliStore = useLidarAlignAndCaliStore()
//
const uploadFileDialogRef = ref()
//
const editorFlag = ref<boolean>(false)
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

const optForm = reactive<any>({
  yawReverse: true,
})

const advancedForm = reactive<any>({
  data: {
    planeExtractThreshold: 0.1,
    groundExtractThreshold: 0.06,
    groundRemoval: true,
    groundRemovalThreshold: 0.05,
    targetHeight: 1.25,
    targetUpperBoundThreshold: 1.25,
    // yawReverse: true,
    normalScale: 500,
    minimalPointsNumber: 5,
    globalAlign: true,
    globalAlignThreshold: 0.2,
    srcVoxelSize: 0.2,
    distVoxelSize: 0.2,
  },
})

const setAdvancedForm = (config: any) => {
  advancedForm.data = config
}
const emits = defineEmits<{
  (e: 'updateOptData', value: any): void
}>()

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
    // advancedForm.data = {...res.data}
    const { yawReverse, ...otherData } = res.data
    optForm.yawReverse = yawReverse
    advancedForm.data = otherData
    handleCloseDialog()
  }
}

const handleImportData = () => {
  caliData.dialogVisible = true
  caliData.progressVal = 0
  uploadFileDialogRef.value.onErrorHandler()
}
const handleSubmitData = () => {
  setTimeout(async () => {
    if (advancedForm.data === null) {
      ElMessage({
        message: 'fomat error',
        type: 'error',
      })
      return
    }
    let sumitData = undefined
    try {
      const data = { ...advancedForm.data, yawReverse: optForm.yawReverse }
      sumitData = data
    } catch (error) {
      ElMessage.error('data error')
      sumitData = undefined
    } finally {
      if (
        sumitData !== undefined &&
        sumitData !== null &&
        Object.getOwnPropertyNames(sumitData).length &&
        editorFlag.value
      ) {
        const res = await postAdvancedOpts({ ...advancedForm.data, yawReverse: optForm.yawReverse })
        if ([200, 201].includes(res.status)) {
          emits('updateOptData', { ...advancedForm.data, yawReverse: optForm.yawReverse })
          setDialogVisible(false)
        } else {
          ElMessage({
            message: 'fomat error',
            type: 'error',
          })
        }
      }
    }
  }, 0)
}

// 传递
defineExpose({ setDialogVisible, setAdvancedForm })
</script>

<style lang="scss">
.jsoneditor-poweredBy {
  display: none;
}
</style>
