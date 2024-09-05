<template>
  <div class="cali_area">
    <!-- 按钮组 -->
    <div class="button_group pl-0 pt-2 pb-4">
      <!-- 批量创建 -->
      <el-button type="primary" @click="handleShowUploadModal">
        {{ t('cameraCali.batchCreate') }}
      </el-button>
      <!-- 删除所有数据 -->
      <el-button type="danger" @click="handleRemoveAllData">{{
        t('cameraCali.removeAll')
      }}</el-button>
    </div>
    <!-- <el-divider position="center"></el-divider> -->
    <!-- 标定表格 -->
    <div class="cali_table">
      <CaliTable></CaliTable>
    </div>
    <!-- 提交 -->
    <div class="pt-6 pl-0">
      <el-button
        type="primary"
        :disabled="cameraCaliStore.calculatingItems.length === 0"
        @click="handleConfirm">
        {{ t('cameraCali.confirm') }}
      </el-button>
      <!-- <el-button type="info">{{ t('cameraCali.cancel') }}</el-button> -->
    </div>
  </div>
  <UploadFileDialog
    ref="uploadFileDialogRef"
    :title="t('cameraCali.batchCreate')"
    :accept-file-type="'image/*,.csv,.pcd'"
    :dialogVisible="caliData.dialogVisible"
    :progressVal="caliData.progressVal"
    @send-cancel="handleCloseDialog"
    @update-file-list="handleUploadFileList" />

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

<script setup lang="ts">
import { ref, reactive } from 'vue'
import UploadFileDialog from '../../components/uploadFileDialog.vue'
import CaliTable from './caliTable.vue'
import { ElMessage, ElMessageBox, type UploadFile } from 'element-plus'
import { useI18n } from 'vue-i18n'
import {
  addCurExtrinsicImg,
  removeAllCaliData,
  submitCurData,
  uploadCurPc,
  setExtrinsicPath,
} from '@/api_v1/camera_source'
import { readFileAsync, csvToArray } from '@/utils'
import { pcdLoadFunc } from '@/basic_data/scene_data'
import { useCameraModuleStore } from '@/store/modules/camera_cali_module'
import { useIndexStore } from '@/store/modules'
import SelectFile from '@/components/common/SelectFile.vue'

const { t } = useI18n()
const cameraCaliStore = useCameraModuleStore()
const indexStore = useIndexStore()

const emits = defineEmits<{
  (e: 'set-path', path: string): void
}>()
const uploadFileDialogRef = ref()

const ProgressColors = [
  { color: '#f56c6c', percentage: 20 },
  { color: '#e6a23c', percentage: 40 },
  { color: '#5cb87a', percentage: 60 },
  { color: '#1989fa', percentage: 80 },
  { color: '#6f7ad3', percentage: 100 },
]
const progressShow = ref<boolean>(false) // 控制上传进度条的显示
const progressVal = ref<number>(0) // 上传进度值

const showSelectFile = ref<boolean>(false) // 控制是否展示选择服务器文件弹窗
const caliData = reactive({
  // 上传组件展示状态
  dialogVisible: false,
  // 上传进度
  progressVal: 0,
})
//
const handleShowUploadModal = () => {
  if (indexStore.isSingle) {
    showSelectFile.value = true
  } else {
    caliData.dialogVisible = true
    caliData.progressVal = 0
  }
}
// 关闭上传文件对话框
const handleCloseDialog = () => {
  caliData.dialogVisible = false
  caliData.progressVal = 0
  progressShow.value = false
  uploadFileDialogRef.value.onErrorHandler()
}
//
const preLoadCheck = (fileList: UploadFile[]) => {
  const fileMap = new Map()
  fileList.forEach((curFile) => {
    const fullName = curFile.name
    const name = fullName.substring(0, fullName.lastIndexOf('.'))
    const extension = fullName.substring(fullName.lastIndexOf('.'))
    if (!fileMap.has(name)) {
      fileMap.set(name, {
        imgArr: [] as any,
        pcArr: [] as any,
      })
    }
    const tempItem = fileMap.get(name)
    if (extension === '.csv' || extension === '.pcd') {
      tempItem.pcArr.push(curFile)
    } else {
      tempItem.imgArr.push(curFile)
    }
  })
  const onlyImg = []
  const onlyPc = []
  const multiImg = []
  const multiPc = []
  for (const [k, v] of Object.entries(fileMap)) {
    if (v.img.length === 0) {
      onlyPc.push(k)
    } else if (v.pc.length === 0) {
      onlyImg.push(k)
    }
    if (v.pc.length > 1) {
      multiPc.push(k)
    }
    if (v.img.length > 1) {
      multiImg.push(k)
    }
  }
  let hasErr = false
  if (onlyImg.length !== 0) {
    ElMessage.error(`No point cloud file found: ${onlyImg.join(',')}`)
    hasErr = true
  }
  if (onlyPc.length !== 0) {
    ElMessage.error(`No image file found: ${onlyPc.join(',')}`)
    hasErr = true
  }
  if (multiImg.length !== 0) {
    ElMessage.error(`Multi image file found: ${multiImg.join(',')}`)
    hasErr = true
  }
  if (multiPc.length !== 0) {
    ElMessage.error(`Multi point cloud file found: ${multiPc.join(',')}`)
    hasErr = true
  }
  return {
    hasErr,
    fileMap,
  }
}
//
const uploadImgAndPC = async (itemName: string, imgFile: any, pcFile: any) => {
  if (!imgFile.raw || !pcFile.raw) return
  const imgUploadRes = await addCurExtrinsicImg(imgFile)
  if (![200, 201].includes(imgUploadRes.status)) return
  let points: any[] = []
  if (pcFile.name.endsWith('.csv')) {
    const fileContent = await readFileAsync(pcFile)
    const curPoints = await csvToArray(fileContent)
    points = points.concat(curPoints)
  } else if (pcFile.name.endsWith('.pcd')) {
    const res: any = await pcdLoadFunc(pcFile)
    if (res?.status === 200 && res?.points) {
      points = points.concat(res?.points)
    }
  }
  if (!points.length) return
  const reqPosArr = [] as Array<Array<number>>
  points.forEach((item: any) => {
    const numArr: Array<number> = [item.x, item.y, item.z, item.i]
    reqPosArr.push(numArr)
  })
  const csvData = {
    curPc: reqPosArr,
  }
  const uploadPcRes = await uploadCurPc(csvData)
  if (![200, 201].includes(uploadPcRes.status)) return
  const curDataRes = await submitCurData({ name: itemName })
  if (![200, 201].includes(curDataRes.status)) return
  cameraCaliStore.updateExtrinsicTableItem(curDataRes, imgUploadRes, uploadPcRes, points, itemName)
  // caliData.progressVal = Math.round((i / (fileList.length - 1)) * 100)
}
// 上传文件
const uploadPcAndImage = async (fileMap: Map<any, any>) => {
  let i = 0
  const len = fileMap.size
  for (const [k, v] of fileMap) {
    await uploadImgAndPC(k, v.imgArr[0], v.pcArr[0])
    ++i
    caliData.progressVal = Math.round((i / len) * 100)
  }
  handleCloseDialog()
}
// 处理文件
const handleUploadFileList = async (fileList: UploadFile[]) => {
  const checkFileRes = preLoadCheck(fileList)
  if (checkFileRes.hasErr) return
  await uploadPcAndImage(checkFileRes.fileMap)
}
// 删除所有数据
const handleRemoveAllData = () => {
  ElMessageBox.confirm(t('camera.newCaliInfo'), t('camera.hint'), {
    confirmButtonText: t('common.confirm'),
    cancelButtonText: t('common.cancel'),
    type: 'warning',
  })
    .then(async () => {
      const res = await removeAllCaliData()
      if ([200, 201].includes(res.status)) {
        ElMessage.success(t('camera.clearOk'))
        cameraCaliStore.removeExtrinsicData()
      } else {
        ElMessage.error(t('camera.clearErr'))
      }
    })
    .catch((error) => {
      ElMessage.error(error)
      return
    })
}
// 提交
const handleConfirm = () => {
  cameraCaliStore.setCaliResultTabDisabled(false)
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
  emits('set-path', path)
  setExtrinsicPath({ path }).then((res) => {
    clearInterval(timer)
    if (res.status === 200) {
      cameraCaliStore.caliTable = res.data.map((i) => ({
        id: i.id,
        name: i.name,
        hasGrid: true,
        orgImgUrl: i.img_info.path,
        postImgUrl: i.img_info.postImgPath,
        enabled: true,
        url: '',
        pcErr: i.pc_info.err,
        imgErr: i.img_info.imgErr,
        itemName: i.name,
        pcUrl: i.pc_info.path,
        img_info: i.img_info,
        pc_info: i.pc_info,
      }))
      progressVal.value = 100
      progressShow.value = false
      showSelectFile.value = false
    } else {
      ElMessage(res.msg)
      progressShow.value = false
      progressVal.value = 0
    }
  })
}
</script>

<style lang="scss" scoped>
.progress {
  text-align: center;
}
</style>
