<template>
  <div class="p-2">
    <el-button type="primary" @click="handleOpenUploader('.json', 1)">
      {{ t('cameraCali.loadConfig') }}
    </el-button>
    <el-button type="primary" @click="handleOpenUploader('image/*', 60)">
      {{ t('cameraCali.uploadImage') }}</el-button
    >
    <el-button
      type="primary"
      :disabled="distorData.table.length === 0"
      @click="downloadAllUndistImages">
      {{ t('cameraCali.exportDistoredPics') }}
    </el-button>
    <el-button
      type="danger"
      :disabled="distorData.table.length === 0"
      @click="handleRemoveAllDisImages">
      {{ t('cameraCali.clearData') }}
    </el-button>
  </div>

  <!--  -->
  <el-table :data="distorData.table">
    <!-- id  -->
    <el-table-column prop="fileName" :label="t('cameraCali.name')"> </el-table-column>
    <!-- 原始图像 -->
    <el-table-column :label="t('cameraCali.originImage')">
      <template #default="scope">
        <span v-if="scope?.row?.originImgUrl === null || !scope?.row?.originImgUrl">--</span>
        <el-image v-else style="width: 100px; height: 100px" :src="scope?.row?.originImgUrl" />
      </template>
    </el-table-column>
    <!-- 去畸变图像 -->
    <el-table-column :label="t('cameraCali.undistImage')">
      <template #default="scope">
        <span v-if="scope?.row?.undistImgUrl === null || !scope?.row?.undistImgUrl">--</span>
        <el-image v-else style="width: 100px; height: 100px" :src="scope?.row?.undistImgUrl" />
      </template>
    </el-table-column>
  </el-table>
  <!--  -->
  <UploadFileDialog
    ref="uploadFileDialogRef"
    :title="t('camera.upload')"
    :dialogVisible="distorData.dialogVisible"
    :progressVal="distorData.progressVal"
    :acceptFileType="distorData.acceptFileType"
    :fileNumLimit="distorData.fileNumLimit"
    @send-cancel="handleCloseDialog"
    @update-file-list="handleUploadFileList"></UploadFileDialog>
</template>

<script setup lang="ts">
import {
  MediaBaseURL,
  deleteAllDistorPics,
  uploadDistorParams,
  uploadDistorPic,
} from '@/api_v1/camera_source'
import { downloadImages } from '@/utils'
import { ElMessage, UploadFile, UploadRawFile } from 'element-plus'
import { onBeforeUnmount, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()

type TableType = {
  id: string
  originUrl: string
  originPath: string
  undistorUrl: string
  undistorPath: string
  undistImgUrl: string
  [key: string]: any
}
type distorDataType = {
  table: TableType[]
  progressVal: number
  dialogVisible: boolean
  acceptFileType: string
  fileNumLimit: number
}

const distorData = reactive<distorDataType>({
  table: [],
  progressVal: 0,
  dialogVisible: false,
  acceptFileType: '.json',
  fileNumLimit: 1,
})

const uploadFileDialogRef = ref()

const openModal = () => {
  uploadFileDialogRef.value.onErrorHandler()
  distorData.progressVal = 0
  distorData.dialogVisible = true
}

const handleOpenUploader = (fileType: string, fileLimit: number) => {
  distorData.acceptFileType = fileType
  distorData.fileNumLimit = fileLimit
  openModal()
}

const handleCloseDialog = () => {
  uploadFileDialogRef.value.onErrorHandler()
  distorData.dialogVisible = false
  distorData.progressVal = 0
}

const excuteJsonData: (fileRaw: UploadRawFile | undefined) => Promise<any> = (
  fileRaw: UploadRawFile | undefined
) => {
  return new Promise((resolve) => {
    if (fileRaw === undefined) resolve({ status: 500 })
    else {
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
    }
  })
}

const handleUploadInsJson = async (file: UploadFile) => {
  const data = await excuteJsonData(file.raw)
  const res = await uploadDistorParams(data?.data)
  if ([200, 201].includes(Number(res?.status))) {
    ElMessage.success(t('common.operationSuccess'))
    handleCloseDialog()
  } else {
    ElMessage.error(t('common.operationFailed'))
    // handleCloseDialog()
  }
}

const updateTableData = (res: any) => {
  const { status, data } = res
  if ([200, 201].includes(Number(status))) {
    // distorData.table.push()
    data.originImgUrl = `${MediaBaseURL}${data.originImgUrl}`
    data.undistImgUrl = `${MediaBaseURL}${data.undistImgUrl}`
    data.fileName = res.fileName
    distorData.table.push(data)
  }
}

const handleUploadInsPics = async (fileList: UploadFile[]) => {
  for (let i = 0; i < fileList.length; i++) {
    const res = await uploadDistorPic(fileList[i])
    res.fileName = fileList[i].name.slice(0, fileList[i].name.lastIndexOf('.'))
    updateTableData(res)
  }
  handleCloseDialog()
}

//
const handleUploadFileList = async (fileList: UploadFile[]) => {
  if (distorData.acceptFileType === '.json') {
    await handleUploadInsJson(fileList[0])
  } else {
    await handleUploadInsPics(fileList)
  }
}
//
const downloadAllUndistImages = async () => {
  const images = distorData.table.map((item) => {
    return { url: item.undistImgUrl, name: `${item.fileName}_undist` }
  })
  if (!images.length) {
    ElMessage.error()
    return
  }
  await downloadImages(images)
}

const handleRemoveAllDisImages = async () => {
  const res = await deleteAllDistorPics()
  //   console.log('res', res)
  if ([200, 201].includes(res?.status)) {
    ElMessage.success(t('common.operationSuccess'))
    distorData.table.length = 0
  }
}

onBeforeUnmount(async () => {
  await deleteAllDistorPics()
  // distorData.table.length = 0
})
</script>
