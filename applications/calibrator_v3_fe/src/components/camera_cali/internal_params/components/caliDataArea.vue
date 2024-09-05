<template>
  <div class="cali_data_area">
    <div class="button_group pl-0 pt-2 pb-2">
      <!-- 按钮组 -->
      <el-button
        type="primary"
        :disabled="cameraCaliStore.caliTableLen === 0"
        @click="handleNewCali"
        >{{ t('cameraCali.newCali') }}</el-button
      >
      <el-button
        :disabled="cameraCaliStore.caliTableLen !== 0"
        type="primary"
        @click="handleOpenImageUploader"
        >{{ t('cameraCali.addData') }}</el-button
      >
      <!-- 移除无效数据 -->
      <el-button
        type="danger"
        :disabled="cameraCaliStore.invalidItemsLen === 0"
        @click="handleRemoveInvalidItems"
        >{{ t('cameraCali.removeInvalid') }}</el-button
      >
    </div>
    <!-- 表格 -->
    <div class="cali_table">
      <IntrinsicTable
        :curr-id="currIdRef"
        :caliTable="cameraCaliStore.caliTable"
        @delete-item="handleDeleteItem"
        @view-picture="handleViewPicture"
        @high-light-id="handleHighLightInsTableId"></IntrinsicTable>
    </div>
    <div v-if="cameraCaliStore.calculatingItems.length">
      <el-switch
        :model-value="cameraCaliStore.intrinsicModelDisplay"
        active-text="Camera"
        inactive-text="Plane"
        @change="handleChangeModelDisplay"></el-switch>
    </div>
    <IntrinsicChart
      :caliTable="cameraCaliStore.caliTable"
      :curr-id="currIdRef"
      @high-light-id="handleHighLightInsTableId"></IntrinsicChart>
  </div>
  <!-- 上传组件 -->
  <UploadFileDialog
    ref="uploadFileDialogRef"
    :title="t('camera.upload')"
    :dialogVisible="caliData.dialogVisible"
    :progressVal="caliData.progressVal"
    @send-cancel="handleCloseDialog"
    @update-file-list="handleUploadFileList"></UploadFileDialog>

  <!-- 选择文件夹组件 -->
  <SelectFile
    v-if="showSelectFile"
    :isdir="true"
    @close="showSelectFile = false"
    @confirm="handleConfirmFile">
    <template #process>
      <div v-if="progressShow" class="progress">
        <el-progress type="dashboard" :percentage="progressVal" :color="ProgressColors" />
      </div>
    </template>
  </SelectFile>
</template>

<script lang="ts" setup>
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox, type UploadFile } from 'element-plus'
import UploadFileDialog from '../../components/uploadFileDialog.vue'
import IntrinsicTable from './intrinsicTable.vue'
import IntrinsicChart from './caliResultChart.vue'
import SelectFile from '@/components/common/SelectFile.vue'
import { useI18n } from 'vue-i18n'
import {
  addIntrinsicImg,
  MediaBaseURL,
  delIntrinsicAllImg,
  delIntrinsicImg,
  delInvalidIntrinsicImg,
} from '@/api_v1/camera_source'
import type { UploadIntrinsicFileResType } from '@/components/camera_cali/@types'
import { useCameraModuleStore } from '@/store/modules/camera_cali_module'
const cameraCaliStore = useCameraModuleStore()
const { t } = useI18n()

const ProgressColors = [
  { color: '#f56c6c', percentage: 20 },
  { color: '#e6a23c', percentage: 40 },
  { color: '#5cb87a', percentage: 60 },
  { color: '#1989fa', percentage: 80 },
  { color: '#6f7ad3', percentage: 100 },
]
const showSelectFile = ref<boolean>(false) // 控制选择文件弹窗的显示
const progressShow = ref<boolean>(false) // 控制上传进度条的显示
const progressVal = ref<number>(0) // 上传进度值

const caliData = reactive({
  // 上传组件展示状态
  dialogVisible: false,
  // 上传进度
  progressVal: 0,
})
const currIdRef = ref<number>(-1)
const uploadFileDialogRef = ref()
// 打开上传文件对话框
const handleOpenImageUploader = () => {
  uploadFileDialogRef.value.onErrorHandler()
  caliData.progressVal = 0
  caliData.dialogVisible = true
}
// 关闭上传文件对话框
const handleCloseDialog = () => {
  caliData.dialogVisible = false
  caliData.progressVal = 0
}
// 上传文件组件
const handleUploadFileList = async (fileList: UploadFile[]) => {
  for (let i = 0; i < fileList.length; ++i) {
    const res = await addIntrinsicImg(fileList[i])
    updateCaliTableItem(res, fileList[i].name)
    caliData.progressVal = Math.round((i / (fileList.length - 1)) * 100)
  }
  handleCloseDialog()
  cameraCaliStore.checkInsResultStatus()
}
// 更新表格数据
const updateCaliTableItem = (response: UploadIntrinsicFileResType, name: string) => {
  if (![200, 201].includes(response.status)) return
  response.data.name = name
  response.data.err = null
  response.data.enabled = true
  response.data.orgImgUrl = `${MediaBaseURL}${response.data.orgImgUrl}`
  response.data.postImgUrl = `${MediaBaseURL}${response.data.postImgUrl}`
  cameraCaliStore.updateTableItem(response.data)
}
// 移除无效数据
const handleRemoveInvalidItems = async () => {
  const res = await delInvalidIntrinsicImg()
  if ([200, 201].includes(res.status)) {
    ElMessage.success(t('cameraCali.removeAllInvalidItemsSuccess'))
    cameraCaliStore.removeAllInvalidItems()
  } else {
    ElMessage.error(res?.msg || 'error')
  }
}

// 全新标定
const handleNewCali = () => {
  ElMessageBox.confirm(t('camera.newCaliInfo'), t('camera.hint'), {
    confirmButtonText: t('common.confirm'),
    cancelButtonText: t('common.cancel'),
    type: 'warning',
  })
    .then(async () => {
      const res = await delIntrinsicAllImg()
      if ([200, 201].includes(res.status)) {
        ElMessage.success(t('camera.clearOk'))
        cameraCaliStore.setTableEmpty()
      } else {
        ElMessage.error(t('camera.clearErr'))
      }
    })
    .catch((error) => {
      ElMessage.error(error)
      return
    })
}
// 确认进入计算结果tab界面
// const handleSubmit = () => {
//   cameraCaliStore.setCaliResultTabDisabled(false)
// }
// 删除某项
const handleDeleteItem = async (id: number) => {
  const res = await delIntrinsicImg(id)
  if ([200, 201].includes(res?.status)) {
    cameraCaliStore.removeCaliTableItem(id)
  }
}
// 查看照片
const handleViewPicture = (imgSrc: string) => {
  cameraCaliStore.setViewPicture(imgSrc)
}

const handleChangeModelDisplay = (val: boolean) => {
  cameraCaliStore.handleChangeModelDisplay(val)
}

const handleHighLightInsTableId = (insId: number) => {
  currIdRef.value = insId
  cameraCaliStore.handleInsHighLight(insId)
}

// 选择服务端文件,确认选择事件
function handleConfirmFile(path: string) {
  progressShow.value = true
  const timer = setInterval(() => {
    if (progressVal.value < 90) {
      progressVal.value = (progressVal.value % 100) + 10
    } else {
      clearInterval(timer)
    }
  }, 500)
  // setExtrinsicPath({ path }).then((res) => {
  //   clearInterval(timer)
  //   if (res.status === 200) {
  //     cameraCaliStore.caliTable = res.data.map((i) => ({
  //       id: i.id,
  //       name: i.name,
  //       hasGrid: true,
  //       orgImgUrl: i.img_info.path,
  //       postImgUrl: i.img_info.path,
  //       enabled: true,
  //       url: '',
  //       pcErr: i.pc_info.err,
  //       imgErr: i.img_info.imgErr,
  //       itemName: i.name,
  //       pcUrl: i.pc_info.path,
  //       img_info: i.img_info,
  //       pc_info: i.pc_info,
  //     }))
  //     progressVal.value = 100
  //     showSelectFile.value = false
  //   } else {
  //     ElMessage(res.msg)
  //     progressVal.value = 0
  //   }
  // })
}
</script>

<style scoped lang="scss">
.button_group {
  height: auto;
}

.cali_table {
  margin-top: 10px;
  max-height: 320px;
  overflow-y: scroll;
}
.cali_table::-webkit-scrollbar {
  display: none; //Chorme
}
</style>
