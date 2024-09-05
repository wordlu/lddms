<template>
  <div class="wrap feature-map">
    <TabContents :caliResultTabVisible="false">
      <!-- 参数设置 -->
      <template #params_setting>
        <ParamSettingArea @update-params-status="changeParamsStatus"></ParamSettingArea>
      </template>
      <!-- 标定数据 -->
      <template #cali_data>
        <!-- 点云控制器 -->
        <div class="tool">
          <PcController ref="controller_ref"></PcController>
        </div>
        <div class="content">
          <!-- 添加数据&添加特征点&删除数据 -->
          <div class="my-2">
            <SetFiles
              :text="t('cameraCali.addData')"
              :fileLimit="2"
              :isdir="true"
              :acceptFileType="'image/*,.csv,.pcd'"
              @select="selectData"
              @upload-file="uploadData" />
            <span class="ml-2">
              <SetFiles
                :text="t('cameraCali.importFeature')"
                @select="selectFeature"
                @upload-file="uploadFeature" />
            </span>
            <el-button type="primary" class="ml-2" @click="addFeature">
              {{ t('cameraCali.addFeature') }}
            </el-button>
            <el-button type="danger" class="ml-2" @click="deleteData">
              {{ t('cameraCali.removeAll') }}
            </el-button>
          </div>

          <!-- 特征点列表显示 -->
          <div class="point">
            <el-table
              :data="visibleData"
              style="width: 100%"
              :expand-row-keys="expandRow"
              row-key="id">
              <el-table-column type="expand">
                <template #default="props">
                  <el-descriptions class="px-4" :title="t('cameraCali.imgPoint')" :column="2">
                    <el-descriptions-item>
                      <template #label> x </template>
                      <el-input-number
                        v-model="props.row._2d[0]"
                        class="inner-inp"
                        @change="handleChange" />
                    </el-descriptions-item>
                    <el-descriptions-item>
                      <template #label> y </template>
                      <el-input-number
                        v-model="props.row._2d[1]"
                        class="inner-inp"
                        @change="handleChange" />
                    </el-descriptions-item>
                  </el-descriptions>
                </template>
              </el-table-column>
              <el-table-column prop="name" :label="t('cameraCali.featurePoint')" />
              <el-table-column prop="_3d" :label="t('cameraCali.pcPoint')" width="200">
                <template #default="scope">
                  <div>
                    <span>x: {{ scope.row._3d[0].toFixed(2) }}</span>
                    <span class="mx-2">y: {{ scope.row._3d[1].toFixed(2) }}</span>
                    <span>z: {{ scope.row._3d[2].toFixed(2) }}</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="error" :label="t('cameraCali.error')" width="68">
                <template #default="scope">
                  {{ scope.row.error || '--' }}
                </template>
              </el-table-column>
              <el-table-column prop="enabled" :label="t('cameraCali.participating')">
                <template #default="scope">
                  <el-switch v-model="scope.row.enabled"></el-switch>
                </template>
              </el-table-column>
              <el-table-column prop="_3d" :label="t('cameraCali.delete')" width="60">
                <template #default="scope">
                  <el-button circle @click="handleDelete(scope.$index)">
                    <Icon icon="fluent:delete-16-regular" />
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            <div class="my-3 flex justify-between">
              <el-button type="primary" size="small" @click="calByPoints">
                {{ t('cameraCali.calculate') }}
              </el-button>
              <el-pagination
                v-model:current-page="current_page"
                :page-size="page_size"
                layout="prev, pager, next"
                small
                hide-on-single-page
                :total="total_count" />
            </div>

            <div v-if="showExtrinsic" class="pt-2">
              {{ t('cameraCali.extrinsicMatrix') }}
              <div>{{ t('cameraCali.extrinsicCalError') }}: {{ errVal }}</div>
              <ExtrinsicMatrix :extrinsic="newExtrinsic" :inputDisabled="true"></ExtrinsicMatrix>
              <el-button class="mt-2" type="primary" size="small" @click="submit">
                {{ t('lidar.apply') }}
              </el-button>
              <el-button class="mt-2" type="primary" size="small" @click="export_res">
                {{ t('cameraCali.exportCaliResult') }}
              </el-button>
            </div>
          </div>
        </div>
      </template>
    </TabContents>

    <div class="img-wrap">
      <Canvas ref="canvas_ref" />
      <img :src="mappedUrl" alt="" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Icon } from '@iconify/vue'
import { ElMessage } from 'element-plus'
import { useCameraModuleStore } from '@/store/modules/camera_cali_module'
import { csvToArray, readFileAsync, excuteJsonData } from '@/utils'
import { useFeaturePoints } from '@/hooks/camera/featureMap'
import TabContents from '@/components/camera_cali/components/TabContents.vue'
import PcController from '@/components/pc_contorl/pcControllerNoTab.vue'
import ParamSettingArea from '@/components/camera_cali/components/paramSettingArea.vue'
import SetFiles from '@/components/camera_cali/components/setFiles.vue'
import Canvas from '@/components/camera_cali/feature_map/canvas.vue'
import ExtrinsicMatrix from '@/components/camera_cali/components/extrinsicMatrix.vue'
import {
  setMapDataPath,
  StaticURL,
  setExtrinsicManual,
  handleSubmitMapData,
  addCurMapImg,
  MediaBaseURL,
  handleUploadOriginMapPc,
} from '@/api_v1/camera_source'
import { getServerStatic, setPath } from '@/api_v1/data_source'

import { getSelectedPointAve } from '@/basic_data/scene_data'
import { map3dpointsTo2d, downloadFile } from '@/utils'
import { useIndexStore } from '@/store/modules'
import { getCsvPosArr } from '@/basic_data/point_cloud'

let IMAGE = new Image() // 创建一个 Image 对象
let IMAGE_W = 0 // 记录图像尺寸,用来计算canvas比例和投影点是否投到了图像上
let IMAGE_H = 0

const { t } = useI18n()
const controller_ref = ref() // controller实例
const canvas_ref = ref() // canvas画布实例

const cameraCaliStore = useCameraModuleStore()
const indexStore = useIndexStore()

// 特征点增删改查相关封装为hooks
const {
  manualPoints,
  featurePoints,
  visibleData,
  current_page,
  page_size,
  total_count,
  setManualPoint,
  setFeaturePoints,
  setFeatureError,
  deletePoint,
  clearPoints,
} = useFeaturePoints()

const expandRow = ref<Array<number>>([]) // 记录列表展开行
const newExtrinsic = ref<Array<number[]>>() // 记录特征点映射之后的新的外参矩阵
const showExtrinsic = ref<boolean>(false) // 是否展示新的外参结果
const errVal = ref<any>() // 外参矩阵计算误差
const mappedUrl = ref<string>() // 映射后图片的url

function changeParamsStatus() {
  cameraCaliStore.caliDataTabDisabled = false
}

// 设置选择文件,选择数据映射所需要的数据存放地址
function selectData(path: string) {
  setMapDataPath({ path }).then((res) => {
    if (res.status === 200) {
      const _d = res.data[0]
      const img_url = `${StaticURL}${_d.img_path}`
      // const img_url = `${StaticURL}${_d.undist_img_path}`
      cameraCaliStore.imgSrc = img_url
      cameraCaliStore.mapDataOriImgSrc = img_url
      cameraCaliStore.mapDataOriImgId = _d.name

      setImageSize(img_url)

      getServerStatic(_d.pc_path).then(async (res) => {
        const points = await csvToArray(res)
        cameraCaliStore.updateMapDataOriPc(points)
        // handleSetPcDataPoints(curPoints)
      })
    }
  })
}

// 手动添加特征点
function addFeature() {
  const point = getSelectedPointAve()
  if (!point) {
    return ElMessage.info('请先框选点云')
  }
  const _3d = [point.x, point.y, point.z]
  const _2d = map3dpointsTo2d(
    [_3d],
    cameraCaliStore.extrinsicMatrix,
    cameraCaliStore.intrinsicMatrix
  )[0]

  let isInImg = false
  if (0 < _2d[0] && _2d[0] < IMAGE_W && 0 < _2d[1] && _2d[1] < IMAGE_H) {
    isInImg = true
  }
  if (!isInImg) {
    ElMessage.error('未投影到图像上')
  } else {
    setManualPoint(_3d, _2d)
    drawPoints()
  }
  controller_ref.value.cancelArea()
}

// 设置image尺寸: 设置canvas绘制比例以及判断点是否投影在图像范围内
function setImageSize(img_url: string) {
  IMAGE.src = img_url
  IMAGE.onload = () => {
    IMAGE_W = IMAGE.naturalWidth
    IMAGE_H = IMAGE.naturalHeight
  }
}

// 导入特征点
function selectFeature(path: string) {
  setPath({ path, type: 'params' }).then((res) => {
    setFeaturePoints(res.data)
  })
}

// 删除所有数据
function deleteData() {
  cameraCaliStore.clearMapDataOriPc()
  cameraCaliStore.removeMappedPc()
  cameraCaliStore.mapDataOriImgSrc = ''
  cameraCaliStore.imgSrc = ''
  mappedUrl.value = ''
  showExtrinsic.value = false
  newExtrinsic.value = []
  clearPoints()
  drawPoints()
}

// 根据2D点坐标绘制canvas
function drawPoints() {
  const scale = 500 / IMAGE_W
  const _2dpoints = manualPoints.value.map((i) => [i._2d[0] * scale, i._2d[1] * scale])
  canvas_ref.value.drawPoints(_2dpoints)
}

// 网络版选择文件: 一帧点云和一帧图像
async function uploadData(Files: any[]) {
  let pc = null,
    img = ''
  Files.forEach((item) => {
    const fileType = item.name.split('.').pop()
    if (fileType === 'csv') {
      pc = item
    } else if (['jpg', 'jpeg', 'png'].indexOf(fileType) > -1) {
      img = item
    }
  })
  if (pc && img) {
    const fileContent = await readFileAsync(pc)
    const curPoints = await csvToArray(fileContent)
    cameraCaliStore.updateMapDataOriPc([].concat(curPoints))
    const pc_post = getCsvPosArr('lidar_camera_data_before_map')
    if (pc_post.length > 100000) {
      return ElMessage.error('点云数量需要小于10万,请先处理点云')
    }
    handleUploadOriginMapPc(pc_post).then((res) => {
      if (![200, 201].includes(res.status)) {
        return ElMessage.error(t('common.operationFailed'))
      }
    })

    const res = await addCurMapImg(img)
    if ([200, 201].includes(res.status)) {
      ElMessage.success(t('common.operationSuccess'))
      const img_url = `${MediaBaseURL}${res.data.url}`
      cameraCaliStore.imgSrc = img_url
      cameraCaliStore.mapDataOriImgSrc = img_url
      cameraCaliStore.mapDataOriImgId = res.data.id
      setImageSize(img_url)
    }
  }
}

// 网络版上传特征点文件
function uploadFeature(Files: any) {
  excuteJsonData(Files[0].raw).then((res) => {
    setFeaturePoints(res.data || [])
  })
}

function handleChange() {
  drawPoints()
}

// 点击"计算"按钮,根据对应特征点计算新的外参矩阵
function calByPoints() {
  const points2d: Array<number[]> = []
  const points3d: Array<number[]> = []
  const cal_points = manualPoints.value.concat(featurePoints.value)
  if (cal_points.length === 0) {
    return ElMessage.error(t('cameraCali.featureTip'))
  }
  cal_points.forEach((i) => {
    if (i.enabled) {
      points2d.push(i._2d)
      points3d.push(i._3d)
    }
  })

  setExtrinsicManual({ points3d, points2d }).then((res) => {
    if (res.status === 200) {
      newExtrinsic.value = res.data.extrinsic_matirx
      errVal.value = res.data.error
      const err_list = res.data.error_list

      setFeatureError(err_list)

      showExtrinsic.value = true
      ElMessage.success(t('common.operationSuccess'))
    }
  })
}

// 提交新矩阵,计算新的映射关系
async function submit() {
  const res = await handleSubmitMapData(2, newExtrinsic.value)
  if ([200, 201].includes(res.status)) {
    ElMessage.success(t('common.operationSuccess'))
    const timeStamp = new Date().getTime()
    const img_url = `${indexStore.isSingle ? StaticURL : MediaBaseURL}${res.mappedImg}?${timeStamp}`
    mappedUrl.value = img_url
    // cameraCaliStore.updateMappedData(img_url, res.pcColor)
  } else {
    ElMessage.error(t('common.operationSuccess'))
  }
}

// 导出新的矩阵
function export_res() {
  const content = {
    intrinsic: cameraCaliStore.intrinsicMatrix,
    distortion: cameraCaliStore.distortionMatrix,
    extrinsic: newExtrinsic.value,
  }
  downloadFile(JSON.stringify(content, null, 2), `result.json`, 'application/json')
}

// 删除特征点
function handleDelete(index: number) {
  const res = deletePoint(index)
  if (res) {
    drawPoints()
  }
}
</script>

<style scoped lang="scss">
.empty {
  color: #ffffff;
  text-align: center;
  padding: 20px 0;
}
.wrap {
  position: relative;
  color: #ffffff;
  height: 100%;
  .inner-inp {
    width: 60%;
  }
  .content {
    height: calc(100% - 96px);
    overflow: auto;
    display: flex;
    flex-direction: column;
    .point {
      flex: 1;
      max-height: 100%;
      overflow: auto;
    }
  }
  .img-wrap {
    width: 500px;
    position: absolute;
    top: 0;
    left: -500px;
  }
}
</style>
<style lang="scss">
.el-aside {
  overflow: visible;
}
.feature-map {
  .el-tabs {
    height: 100%;
  }
  .el-tabs__content {
    height: calc(100% - 40px);
  }
  .el-tab-pane {
    height: 100%;
  }
  .el-table {
    max-height: 66%;
    overflow: auto;
  }
}
</style>
