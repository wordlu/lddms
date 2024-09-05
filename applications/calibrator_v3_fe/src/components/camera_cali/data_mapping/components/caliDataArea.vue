<template>
  <div class="data_map">
    <el-collapse v-model="activeNames">
      <el-collapse-item :title="t('cameraCali.mappingDataConfiguration')" name="1">
        <el-descriptions class="mt-4" :column="1" border>
          <template v-if="indexStore.isSingle">
            <el-descriptions-item label="数据">
              <div class="button_group pt-2 pb-4">
                <SetFiles
                  text="选择数据"
                  :isdir="true"
                  @select="selectFile"
                  @upload-file="handleUploadFileList" />
              </div>
            </el-descriptions-item>
          </template>
          <template v-else>
            <el-descriptions-item :label="t('cameraCali.image')">
              <el-button type="primary" @click="handleShowImgUploadModal">{{
                t('cameraCali.uploadImage')
              }}</el-button>
              <!-- 清除图像 -->
              <el-button type="danger" @click="handleClearImage">{{
                t('cameraCali.clearImage')
              }}</el-button>
            </el-descriptions-item>
            <el-descriptions-item :label="t('cameraCali.pointCloud')">
              <el-button type="primary" @click="handleShowPcDataLoadModal">{{
                t('cameraCali.loadPointCloud')
              }}</el-button>
              <el-button
                type="primary"
                :disabled="caliData.uploadPcDataDisabled"
                @click="handleUploadPcData"
                >{{ t('cameraCali.uploadPointCloud') }}</el-button
              >
              <el-button type="danger" @click="handleClearPcData">{{
                t('cameraCali.clearPointCloud')
              }}</el-button>
            </el-descriptions-item>
          </template>
          <el-descriptions-item :label="t('cameraCali.pointCloudSize')">
            {{ cameraCaliStore.MapDataOriPcPoints.length }}
          </el-descriptions-item>
          <el-descriptions-item :label="t('cameraCali.pointPixel')">
            <el-input-number
              v-model="cameraCaliStore.pointPixel"
              :min="0"
              :max="10"
              controls-position="right" />
          </el-descriptions-item>

          <el-descriptions-item :label="t('common.data')">
            <div v-if="caliData.mapStatus">
              <el-switch
                :model-value="dataTypeRef"
                class="mb-2"
                :active-text="t('cameraCali.mappedData')"
                :inactive-text="t('cameraCali.originData')"
                @change="handleChangeDataType" />
            </div>
          </el-descriptions-item>
          <el-descriptions-item :label="t('cameraCali.submit')">
            <el-button
              type="primary"
              :disabled="!caliData.uploadPcStatus"
              @click="handleSetMapData">
              {{ t('cameraCali.submit') }}
            </el-button>
            <el-button type="danger" @click="handleClearAllData">
              {{ t('cameraCali.removeAll') }}
            </el-button>
          </el-descriptions-item>
        </el-descriptions>
      </el-collapse-item>
      <el-collapse-item :title="t('cameraCali.dynamicMapping')" name="2">
        <div v-if="caliData.mapStatus">
          <DynamicMappingForm />
        </div>
      </el-collapse-item>
    </el-collapse>
  </div>
  <UploadFileDialog
    ref="uploadFileDialogRef"
    :title="t('camera.upload')"
    :accept-file-type="fileTypeRef"
    :file-num-limit="1"
    :dialogVisible="caliData.dialogVisible"
    :progressVal="caliData.progressVal"
    @send-cancel="handleCloseDialog"
    @update-file-list="handleUploadFileList" />
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import UploadFileDialog from '../../components/uploadFileDialog.vue'
import DynamicMappingForm from './dynamicMappingForm.vue'
import SetFiles from '@/components/camera_cali/components/setFiles.vue'
import { ElMessage, ElMessageBox, type UploadFile } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { useCameraModuleStore } from '@/store/modules/camera_cali_module'
import { useIndexStore } from '@/store/modules'
import {
  addCurMapImg,
  deletAllMapData,
  deleteAllMapCsvPoints,
  handleSubmitMapData,
  handleUploadOriginMapPc,
  MediaBaseURL,
  StaticURL,
  removeCurMapPic,
  setMapDataPath,
} from '@/api_v1/camera_source'
import { getServerStatic } from '@/api_v1/data_source'
import { pcdLoadFunc } from '@/basic_data/scene_data'
import { csvToArray, readFileAsync } from '@/utils/index'
import { getCsvPosArr } from '@/basic_data/point_cloud'

const cameraCaliStore = useCameraModuleStore()
const indexStore = useIndexStore()

const activeNames = ref<string[]>([])
//
const fileTypeRef = ref<string>('image/*')
const dataTypeRef = ref<boolean>(true)

//
const uploadFileDialogRef = ref()
const { t } = useI18n()
//
const caliData = reactive({
  // 上传组件展示状态
  dialogVisible: false,
  // 上传进度
  progressVal: 0,
  //
  oriImgUrl: '',
  oriImgId: 0,
  //
  uploadPcDataDisabled: true,
  uploadPcStatus: false,
  uploadImgStatus: false,
  mapStatus: false,
})
const handleShowPcDataLoadModal = () => {
  fileTypeRef.value = '.csv,.pcd'
  handleShowUploadModal()
}
//
const handleShowImgUploadModal = () => {
  fileTypeRef.value = 'image/*'
  handleShowUploadModal()
}
const handleShowUploadModal = () => {
  caliData.dialogVisible = true
  caliData.progressVal = 0
}
// 关闭上传文件对话框
const handleCloseDialog = () => {
  caliData.dialogVisible = false
  caliData.progressVal = 0
  uploadFileDialogRef.value.onErrorHandler()
}
// 清除图像
const handleClearImage = async () => {
  const res = await removeCurMapPic()
  if ([201, 200].includes(res?.status)) {
    ElMessage.success(t('common.operationSuccess'))
    caliData.oriImgUrl = ''
    cameraCaliStore.mapDataOriImgSrc = ''
    cameraCaliStore.imgSrc = ''
  } else {
    ElMessage.error(t('common.operationFailed'))
  }
}

const handleSetPcDataPoints = (points: any[]) => {
  cameraCaliStore.updateMapDataOriPc(points)
  caliData.uploadPcDataDisabled = false
}

//
const handleUploadFileList = async (fileList: UploadFile[]) => {
  if (!fileList.length) return
  // 分析文件格式
  let points: any[] = []
  if (fileList[0].name.includes('csv')) {
    const fileContent = await readFileAsync(fileList[0])
    const curPoints = await csvToArray(fileContent)
    points = points.concat(curPoints)
    if (points.length) {
      ElMessage.success(t('cameraCali.originPcSuccessAnduploadPointMsg'))
      handleSetPcDataPoints(points)
      handleCloseDialog()
    }
  } else if (fileList[0].name.includes('pcd')) {
    const res: any = await pcdLoadFunc(fileList[0])
    if (res?.status === 200 && res?.points) {
      points = points.concat(res?.points)
      if (points.length) {
        ElMessage.success(t('cameraCali.originPcSuccessAnduploadPointMsg'))
        handleSetPcDataPoints(points)
        handleCloseDialog()
      }
    }
  } else {
    const res = await addCurMapImg(fileList[0])
    if ([200, 201].includes(res.status)) {
      ElMessage.success(t('common.operationSuccess'))
      caliData.oriImgUrl = `${MediaBaseURL}${res.data.url}`
      caliData.oriImgId = res.data.id
      cameraCaliStore.imgSrc = caliData.oriImgUrl
      cameraCaliStore.mapDataOriImgSrc = `${MediaBaseURL}${res.data.url}`
      cameraCaliStore.mapDataOriImgId = res.data.id
      handleCloseDialog()
    } else {
      ElMessage.error(t('common.operationFailed'))
    }
  }
}
//
const handleUploadPcData = async () => {
  const pc = getCsvPosArr('lidar_camera_data_before_map')
  const res = await handleUploadOriginMapPc(pc)
  if ([200, 201].includes(res.status)) {
    ElMessage.success(t('common.operationSuccess'))
    caliData.uploadPcStatus = true
  } else {
    ElMessage.error(t('common.operationFailed'))
  }
}

const handleClearPcData = async () => {
  const res = await deleteAllMapCsvPoints()
  if ([200, 201].includes(res.status)) {
    ElMessage.success(t('common.operationSuccess'))
    cameraCaliStore.clearMapDataOriPc()
    cameraCaliStore.removeMappedPc()
  } else {
    ElMessage.error(t('common.operationSuccess'))
  }
}

const handleSetMapData = async () => {
  const res = await handleSubmitMapData(cameraCaliStore.pointPixel)
  if ([200, 201].includes(res.status)) {
    ElMessage.success(t('common.operationSuccess'))
    const img_url = indexStore.isSingle
      ? `${StaticURL}${res.mappedImg}`
      : `${MediaBaseURL}${res.mappedImg}`

    cameraCaliStore.updateMappedData(img_url, res.pcColor)
    caliData.mapStatus = true
  } else {
    ElMessage.error(t('common.operationSuccess'))
  }
}

const handleClearAllData = () => {
  // const res = await deletAllMapData()
  // if ([200, 201].includes(res.status)) {
  //   cameraCaliStore.removeAllMapData()
  //   caliData.uploadPcStatus = false
  //   caliData.mapStatus = false
  //   caliData.uploadPcDataDisabled = true
  // }
  ElMessageBox.confirm(t('camera.newCaliInfo'), t('camera.hint'), {
    confirmButtonText: t('common.confirm'),
    cancelButtonText: t('common.cancel'),
    type: 'warning',
  })
    .then(async () => {
      const res = await deletAllMapData()
      if ([200, 201].includes(res.status)) {
        ElMessage.success(t('camera.clearOk'))
        cameraCaliStore.removeAllMapData()
        caliData.uploadPcStatus = false
        caliData.mapStatus = false
        caliData.uploadPcDataDisabled = true
      } else {
        ElMessage.error(t('camera.clearErr'))
      }
    })
    .catch((error) => {
      ElMessage.error(error)
      return
    })
}

const handleChangeDataType = (dataType: boolean) => {
  dataTypeRef.value = dataType
  cameraCaliStore.changeDataType(dataType)
}

function selectFile(path: string) {
  setMapDataPath({ path }).then((res) => {
    if (res.status === 200) {
      const _d = res.data[0]
      caliData.oriImgUrl = `${StaticURL}${_d.img_path}`
      caliData.oriImgId = _d.name
      cameraCaliStore.imgSrc = caliData.oriImgUrl
      cameraCaliStore.mapDataOriImgSrc = `${StaticURL}${_d.img_path}`
      cameraCaliStore.mapDataOriImgId = _d.name

      getServerStatic(_d.pc_path).then(async (res) => {
        const curPoints = await csvToArray(res)
        handleSetPcDataPoints(curPoints)
      })

      caliData.uploadPcStatus = true
    }
  })
}
</script>
