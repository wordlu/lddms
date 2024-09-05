<script lang="ts" setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ElMessage, ElMessageBox } from 'element-plus'
import yaml from 'js-yaml'
import { useTableData, useCalculate } from '@/hooks/lidarGps'

import BaiduMap from '@/components/lidarGPS/baiduMap.vue'
import Calculate from '@/components/lidarGPS/calculate.vue'
import Coordinate from '@/components/lidarGPS/coordinate.vue'
import Specifics from '@/components/lidarGPS/specifics.vue'
import Validate from '@/components/lidarGPS/validate.vue'

import { submitParams } from '@/api_v1/lidarGps'
import { downloadFile } from '@/utils'
import { calcHeadingDiff } from '@/utils/gpsCalculate'

const { t } = useI18n()

const {
  rawPoints,
  usedPoints,
  mappedPoints,
  lidarErr,
  lidarErrMean,
  originGps,
  axesGps,
  addTableAction,
  deleteItemAction,
  loadDataAction,
  exportData,
  normPointsAction,
  mapPointsAction,
  deleteAllAction,
} = useTableData()

const {
  lidar2gpsMat,
  gps2lidarMat,
  gpsOffset,
  gpsScale,
  g2lMat,
  l2gMat,
  gpsAltitudeMean,
  lidarZMean,
  hasMatrix,
  setCalculateRes,
  loadResultAction,
} = useCalculate()

const leftTabValue = ref('calculate')
const rightTabValue = ref('charts')
const baidumap = ref() // 百度地图组件实例
const charts = ref() // 图标组件实例
const validate = ref() // 验证组件示例

// 切换面板
function handleLeave(tabName: string) {
  if (tabName === 'check') {
    if (!rawPoints.length) {
      return true
    }
    return new Promise((res, rej) => {
      ElMessageBox.alert('请确保转换结果已导出!', '提示', {
        confirmButtonText: '确定',
        callback: (action: any) => {
          console.log(action)
          if (action === 'cancel') {
            return rej(false)
          } else {
            deleteAllData()
            return res(true)
          }
        },
      })
    })
  } else if (tabName === 'calculate') {
    deleteAllData()
  }
}

const emptyData = () => {
  deleteAllAction()
  setCalculateRes('clear')
}

onMounted(() => {
  emptyData()
})
onBeforeUnmount(() => {
  emptyData()
})

// 点击计算
async function calculateHandle() {
  // 标准化 GPS 数据
  const { lidarZMean, gpsAltitudeMean } = normPointsAction()
  // 发起请求获得转换矩阵
  const data = {
    points: usedPoints.value,
  }
  submitParams(data)
    .then((res) => {
      if (res.status === 201) {
        res.data.lidarZMean = lidarZMean
        res.data.gpsAltitudeMean = gpsAltitudeMean
        // 获取转换结果
        setCalculateRes(res.data)
        // 计算转换后的数据及误差
        mapPointsAction(l2gMat.value, g2lMat.value, gpsScale.value)
        setEchartData()
      }
    })
    .catch((e) => {
      ElMessage.error(e)
      // 无论是否计算成功都绘图, 不成功只绘制原始图像
      setEchartData()
    })
}

function setEchartData() {
  let originPoints = formatData(usedPoints.value, '#5a5aff')
  let mapPoints = formatData(mappedPoints.value, '#0f0')
  // 绘图
  charts.value.setData({
    originPoints,
    mapPoints,
  })
}

// 点击清除所有数据
function deleteAllData() {
  emptyData()
  charts.value?.dispose()
  baidumap.value?.dispose()
  validate.value?.clear()
}

// 封装渲染echarts需要的点的格式
function formatData(data: any[], color: string) {
  let tempxy: any = [],
    tempgps: any = []
  data.forEach((ele, idx) => {
    tempxy.push({
      name: idx,
      value: [ele.x, ele.y],
      label: {
        show: true,
        position: 'top',
        formatter: (d: any) => {
          return d.name
        },
        color: color,
      },
    })
    tempgps.push({
      name: idx,
      value: [ele.longitude, ele.latitude],
      label: {
        show: true,
        position: 'top',
        formatter: (d: any) => {
          return d.name
        },
        color: color,
      },
    })
  })
  return {
    xy: tempxy,
    gps: tempgps,
  }
}

// 导出结果
function exportResult(type: string) {
  if (type == 'json') {
    const outputResult = {
      lidar2gpsMat: lidar2gpsMat.value,
      gps2lidarMat: gps2lidarMat.value,
      gpsOffset: gpsOffset.value,
      gpsScale: gpsScale.value,
      gpsAltitudeMean: gpsAltitudeMean.value,
      lidarZMean: lidarZMean.value,
      lidarErr: lidarErr.value,
      lidarErrMean: lidarErrMean.value,
    }
    downloadFile(JSON.stringify(outputResult, null, 2), 'result.json', 'application/json')
  } else {
    let MatrixTemp
    if (lidar2gpsMat.value.length > 1) {
      MatrixTemp = [...lidar2gpsMat.value[0], ...lidar2gpsMat.value[1], ...lidar2gpsMat.value[2]]
    } else {
      ElMessage.error(`雷达到 GPS 的转换矩阵不存在`)
    }
    const yamlResult = {
      reversed: false,
      Matrix: MatrixTemp,
      Altitude: gpsAltitudeMean.value,
      HeadingDiff: 0,
      gpsLonOffset: gpsOffset.value[0],
      gpsLatOffset: gpsOffset.value[1],
      gpsAltMean: gpsAltitudeMean.value,
      lidarZMean: lidarZMean.value,
      gpsScale: gpsScale.value,
    }
    yamlResult.HeadingDiff = calcHeadingDiff(lidar2gpsMat.value, gpsOffset.value, gpsScale.value)
    downloadFile(yaml.dump(yamlResult), 'result.yaml', 'application/yaml')
  }
}

// 点击验证按钮
function checkHandle() {
  // 生成 used
  normPointsAction({ gpsOffset: gpsOffset.value, gpsScale: gpsScale.value })

  // 计算转换后的数据及误差
  mapPointsAction(l2gMat.value, g2lMat.value, gpsScale.value)
  setEchartData()
}
</script>
<template>
  <div class="gps flex">
    <div class="tab_module box-border p-1">
      <el-card>
        <!-- 计算 详情 验证 -->
        <el-tabs v-model="leftTabValue" :before-leave="handleLeave">
          <!-- <el-tabs v-model="leftTabValue" type="card"> -->
          <el-tab-pane :label="t('gps.calculate')" name="calculate">
            <Calculate
              :rawPoints="rawPoints"
              @add="addTableAction"
              @load="loadDataAction"
              @export-res="exportResult"
              @export-data="exportData"
              @delete-data="deleteItemAction"
              @delete="deleteAllData"
              @calculate="calculateHandle">
              <template #specifics>
                <Specifics
                  :lidar2gpsMat="lidar2gpsMat"
                  :gps2lidarMat="gps2lidarMat"
                  :gpsOffset="gpsOffset"
                  :gpsScale="gpsScale"
                  :gpsAltitudeMean="gpsAltitudeMean"
                  :lidarZMean="lidarZMean"
                  :lidarErr="lidarErr"
                  :lidarErrMean="lidarErrMean" />
              </template>
            </Calculate>
          </el-tab-pane>
          <el-tab-pane :label="t('gps.check')" name="check">
            <Validate
              ref="validate"
              :l2gMat="l2gMat"
              :g2lMat="g2lMat"
              :gpsOffset="gpsOffset"
              :gpsScale="gpsScale"
              :gpsAltitudeMean="gpsAltitudeMean"
              :lidarZMean="lidarZMean"
              :hasMatrix="hasMatrix"
              @load="loadResultAction">
              <template #calculate>
                <Calculate
                  :hasMatrix="hasMatrix"
                  :validate-flag="true"
                  :rawPoints="rawPoints"
                  @add="addTableAction"
                  @load="loadDataAction"
                  @export-data="exportData"
                  @delete-data="deleteItemAction"
                  @delete="deleteAllData"
                  @check="checkHandle">
                  <template #specifics>
                    <Specifics
                      :lidar2gpsMat="lidar2gpsMat"
                      :gps2lidarMat="gps2lidarMat"
                      :gpsOffset="gpsOffset"
                      :gpsScale="gpsScale"
                      :gpsAltitudeMean="gpsAltitudeMean"
                      :lidarZMean="lidarZMean"
                      :lidarErr="lidarErr"
                      :lidarErrMean="lidarErrMean" />
                  </template>
                </Calculate>
              </template>
            </Validate>
          </el-tab-pane>
        </el-tabs>
      </el-card>
    </div>
    <div class="content box-border p-1">
      <el-card>
        <!-- 地图 气泡图 -->
        <el-tabs v-model="rightTabValue" class="demo-tabs">
          <el-tab-pane :label="t('gps.coordinate')" name="charts">
            <Coordinate ref="charts" :gpsOffset="gpsOffset" :gpsScale="gpsScale"></Coordinate>
          </el-tab-pane>
          <el-tab-pane :label="t('gps.map')" name="map">
            <BaiduMap
              ref="baidumap"
              :rawPoints="rawPoints"
              :originGps="originGps"
              :axesGps="axesGps"></BaiduMap>
          </el-tab-pane>
        </el-tabs>
      </el-card>
    </div>
  </div>
</template>
<style lang="scss" scoped>
.gps {
  width: 100%;
  height: 100%;
  background-color: #0a1225;
  .tab_module {
    width: 460px;
    height: 100%;
  }
  .el-card {
    height: calc(100% - 10px);
    :deep(.el-card__body) {
      height: 100%;
    }
  }
  .el-tabs {
    // :deep {
    height: 100%;
    // }
    :deep(.el-tabs__content) {
      height: calc(100% - 55px);
      width: 100%;
    }
    :deep(.el-tab-pane) {
      height: 100%;
    }
  }
  .content {
    flex: 1;
  }
}
</style>
