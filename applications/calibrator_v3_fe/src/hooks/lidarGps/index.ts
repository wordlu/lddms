import { ref, reactive, computed } from 'vue'
import { downloadFile } from '@/utils'
import { ElMessage } from 'element-plus'
import { dms2dd } from '@/utils/index'
import { Vector3, Matrix3 } from 'three'

let temp_gps_offset: Array<number> = []

export function useTableData() {
  const rawPoints = reactive<any[]>([]) // 雷达和 GPS 原始数据 --表格原始数据
  const usedPoints = ref<any[]>([]) // 雷达和 GPS 参与计算数据; 由于原始数据中经纬度有可能非浮点数形式, 因此真正参与计算的是这个数据
  const mappedPoints = ref<any>([]) // 转换后的数据点
  const lidarErr = ref<Array<any>>([[]]) // 雷达误差
  const lidarErrMean = ref<any>([]) // 雷达误差均值
  const originGps = ref<[]>([]) // 原点 GPS 坐标
  const axesGps = ref<any[]>([[]]) // 坐标轴的 GPS 坐标: (10,0) 和 (0,10)

  //添加单个数据
  function addTableAction(Item: any) {
    rawPoints.push(Item)
  }

  //加载数据
  function loadDataAction(list: any) {
    if (list === null) {
      ElMessage.error('please select a json file.')
      return
    }
    const reader = new FileReader()
    reader.readAsText(list[0].raw)
    reader.onload = (e: any) => {
      try {
        const opts = JSON.parse(e.target.result)
        opts.points.forEach((item: any) => {
          rawPoints.push({ ...item.lidar, ...item.gps })
        })
      } catch (err) {
        ElMessage.error(`Parse file failed! Please check the file.${err}`)
        return true
      }
    }
  }

  // 表格删除单个
  function deleteItemAction(delItem: any) {
    rawPoints.splice(delItem, 1)
    usedPoints.value.splice(delItem, 1)
    // //处理其它
    // this.resetCalResult()
  }

  //删除所有按钮
  function deleteAllAction() {
    rawPoints.splice(0)
    usedPoints.value.splice(0)
    mappedPoints.value.splice(0)
    lidarErr.value = [[]]
    lidarErrMean.value = []
  }

  // 将 usedPoints 的 dms 转为 dd.
  function dms2ddAction() {
    usedPoints.value = rawPoints.map((ele) => {
      const newUsedPoint = { ...ele }
      newUsedPoint.longitude = dms2dd(newUsedPoint.longitude)
      newUsedPoint.latitude = dms2dd(newUsedPoint.latitude)
      return newUsedPoint
    })
  }

  // 标准化 usedPoints 中的 GPS 数据.
  // 同时更新 gpsOffset, gpsScale, gpsAltitudeMean, lidarZMean
  function normUsedPoints() {
    const points = usedPoints.value
    // 计算雷达 z 均值
    const zMean = points.reduce((a, b) => a + b.z, 0) / points.length
    // 计算 GPS 数据的均值
    let gpsMean = [0, 0]
    if (points.length > 1) {
      gpsMean = points
        .reduce(
          (a, b) => {
            return [a[0] + b.longitude, a[1] + b.latitude, a[2] + b.altitude]
          },
          [0, 0, 0]
        )
        .map((item: any) => item / points.length)
    }
    temp_gps_offset = gpsMean.slice(0, 2)
    const gpsScale = 1e6
    // 将数据乘以 scale
    usedPoints.value = points.map((item) => {
      item.longitude = (item.longitude - gpsMean[0]) * gpsScale
      item.latitude = (item.latitude - gpsMean[1]) * gpsScale
      return item
    })
    return {
      lidarZMean: zMean,
      gpsAltitudeMean: gpsMean[2],
    }
  }

  // 数据标准化动作
  function normPointsAction(hasParams?: object) {
    // 设置 usedPoints, 将 dms 转为 dd.
    dms2ddAction()
    if (hasParams) {
      checkNormUsedPoints(hasParams)
      return
    }
    // 进行标准化
    const point_related = normUsedPoints()
    return point_related
  }

  // 根据已经设置的结果标准化 usedPoints 的 GPS 数据
  function checkNormUsedPoints(params: any) {
    // 减去 offset 且 乘以 scale
    usedPoints.value = usedPoints.value.map((item) => {
      item.longitude = (item.longitude - params.gpsOffset[0]) * params.gpsScale
      item.latitude = (item.latitude - params.gpsOffset[1]) * params.gpsScale
      return item
    })
  }

  //导出数据
  function exportData() {
    interface structure {
      [key: string]: any
    }
    interface structureType {
      points: Array<structure>
    }
    const downloadJson: structureType = { points: [] }
    rawPoints.forEach((ele) => {
      const curP = {
        lidar: {
          x: ele.x,
          y: ele.y,
          z: ele.z,
        },
        gps: {
          longitude: ele.longitude,
          latitude: ele.latitude,
          altitude: ele.altitude,
        },
      }
      downloadJson.points.push(curP)
    })
    downloadFile(JSON.stringify(downloadJson, null, 2), 'points.json', 'application/json')
  }

  // 计算转换后数据动作
  function mapPointsAction(l2gMat: any, g2lMat: any, gpsScale: any) {
    const pointNum = usedPoints.value.length
    const temp_mapped_points = Array(pointNum)
    const temp_lidarErr = [Array(pointNum), Array(pointNum)]
    const temp_lidarErrMean = Array(2)
    usedPoints.value.forEach((ele, idx) => {
      const curGps = new Vector3(ele.longitude, ele.latitude, 1)
      const curMappedLidar = curGps.applyMatrix3(g2lMat)
      const curLidar = new Vector3(ele.x, ele.y, 1)
      const curMappedGps = curLidar.applyMatrix3(l2gMat)
      const curMappedP = {
        x: curMappedLidar.x,
        y: curMappedLidar.y,
        longitude: curMappedGps.x,
        latitude: curMappedGps.y,
      }
      temp_lidarErr[0][idx] = ele.x - curMappedLidar.x
      temp_lidarErr[1][idx] = ele.y - curMappedLidar.y
      temp_mapped_points[idx] = curMappedP
      rawPoints[idx]['lidarErr'] = [ele.x - curMappedLidar.x, ele.y - curMappedLidar.y]
    })
    temp_lidarErrMean[0] = temp_lidarErr[0].reduce((a, b) => Math.abs(a) + Math.abs(b)) / pointNum
    temp_lidarErrMean[1] = temp_lidarErr[1].reduce((a, b) => Math.abs(a) + Math.abs(b)) / pointNum
    mappedPoints.value = temp_mapped_points
    lidarErr.value = temp_lidarErr
    lidarErrMean.value = temp_lidarErrMean

    // 计算雷达及坐标轴处的 GPS
    const lidar = new Vector3(0, 0, 1)
    const t_originGps = lidar.applyMatrix3(l2gMat)
    const toRawGps = (val: any) => {
      val[0] = val[0] / gpsScale + temp_gps_offset[0]
      val[1] = val[1] / gpsScale + temp_gps_offset[1]
      return val
    }
    // gpsOffset.value = temp_gps_offset
    const raworiginGps = toRawGps([t_originGps.x, t_originGps.y])
    const xAxis = new Vector3(10, 0, 1)
    const xAxisGps = xAxis.applyMatrix3(l2gMat)
    const rawXAxisGps = toRawGps([xAxisGps.x, xAxisGps.y])
    const yAxis = new Vector3(0, 10, 1)
    const yAxisGps = yAxis.applyMatrix3(l2gMat)
    const rawyAxisGps = toRawGps([yAxisGps.x, yAxisGps.y])
    originGps.value = raworiginGps
    axesGps.value = [rawXAxisGps, rawyAxisGps]
  }

  return {
    rawPoints,
    usedPoints,
    mappedPoints,
    lidarErr,
    lidarErrMean,
    originGps,
    axesGps,
    addTableAction,
    loadDataAction,
    deleteItemAction,
    exportData,
    deleteAllAction,
    normPointsAction,
    mapPointsAction,
  }
}

export function useCalculate() {
  const lidar2gpsMat = ref<any>([[]]) // 雷达到 GPS 的转换矩阵
  const gps2lidarMat = ref<any>([[]]) // GPS 到雷达的转换矩阵
  const g2lMat = ref<any>(new Matrix3()) // GPS 到雷达的转换矩阵 threejs 表示
  const l2gMat = ref<any>(new Matrix3()) // 雷达到 GPS 的转换矩阵 threejs 表示
  const gpsScale = ref<number>(1e6) // GPS 数据放大系数
  const gpsOffset = ref<any>([]) // GPS 数据的偏移值, [longitude, latitude]
  const gpsAltitudeMean = ref<number>(0) // GPS 高度均值
  const lidarZMean = ref<number>(0) // 雷达 z 均值

  // 是否有转换矩阵
  const hasMatrix = computed(() => {
    return lidar2gpsMat.value.length !== 0 && lidar2gpsMat.value[0].length !== 0
  })

  // 设置计算结果
  function setCalculateRes(payload: any) {
    if (payload === 'clear') {
      lidar2gpsMat.value = [[]]
      gps2lidarMat.value = [[]]
      gpsOffset.value = []
      gpsScale.value = 1e6
      gpsAltitudeMean.value = 0
      lidarZMean.value = 0
      // g2lMat
      // l2gMat
      return
    }
    lidar2gpsMat.value = payload.lidar2gpsMat
    l2gMat.value = new Matrix3().fromArray([].concat(...payload.lidar2gpsMat)).transpose()

    gps2lidarMat.value = payload.gps2lidarMat
    g2lMat.value = new Matrix3().fromArray([].concat(...payload.gps2lidarMat)).transpose()

    // 计算雷达及坐标轴处的 GPS
    // const lidar = new Vector3(0, 0, 1)
    // const t_originGps = lidar.applyMatrix3(l2gMat.value)
    // const toRawGps = (val: any) => {
    //   val[0] = val[0] / gpsScale.value + temp_gps_offset[0]
    //   val[1] = val[1] / gpsScale.value + temp_gps_offset[1]
    //   return val
    // }
    gpsOffset.value = temp_gps_offset
    // const raworiginGps = toRawGps([t_originGps.x, t_originGps.y])
    // const xAxis = new Vector3(10, 0, 1)
    // const xAxisGps = xAxis.applyMatrix3(l2gMat.value)
    // const rawXAxisGps = toRawGps([xAxisGps.x, xAxisGps.y])
    // const yAxis = new Vector3(0, 10, 1)
    // const yAxisGps = yAxis.applyMatrix3(l2gMat.value)
    // const rawyAxisGps = toRawGps([yAxisGps.x, yAxisGps.y])
    // originGps.value = raworiginGps
    // axesGps.value = [rawXAxisGps, rawyAxisGps]

    gpsAltitudeMean.value = payload.gpsAltitudeMean
    lidarZMean.value = payload.lidarZMean
  }

  // 加载结果动作
  function loadResultAction(payload: any) {
    lidar2gpsMat.value = payload.lidar2gpsMat
    l2gMat.value = new Matrix3().fromArray([].concat(...payload.lidar2gpsMat)).transpose()

    gps2lidarMat.value = payload.gps2lidarMat
    g2lMat.value = new Matrix3().fromArray([].concat(...payload.gps2lidarMat)).transpose()
    gpsOffset.value = payload.gpsOffset
    gpsScale.value = payload.gpsScale
    lidarZMean.value = payload.lidarZMean
    gpsAltitudeMean.value = payload.gpsAltitudeMean
  }

  return {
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
  }
}
