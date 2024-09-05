<script setup lang="ts">
import { ref, reactive } from 'vue'
import { loadBaiDuDrawMap } from '@/utils/baiduMap'
import { onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { dms2dd } from '@/utils/index'
const { t } = useI18n()
let BMapGL: any = null

const props = defineProps<{
  rawPoints: any[]
  axesGps: any
  originGps: any
}>()

onMounted(() => {
  initMap()
})
// const ak = 'wQUIjo9ELXNIb3sotfPKXq1hx9NGEQO3'
// const ak = 'XAhz34147ZVGl9hLdc8NcmbGSZ3BBG2R'

let myMap: any = null
let convertor: any = null
const convertedPoints = reactive([] as any[])
const convertedOrigin = ref()
const convertedX = ref()
const convertedY = ref()
const convertIdx = ref(-1)
const initMap = () => {
  // 传入密钥获取地图回调。
  loadBaiDuDrawMap()
    .then((list: any) => {
      // 保存实例
      BMapGL = list
    })
    .catch((err: string) => {
      err
    })
}
// 创建地图
const createMap = () => {
  // 创建地图实例
  // const { BMap } = window as any;
  const map = new BMapGL.Map('baiduMap')
  // 创建点坐标 axios => res 获取的初始化定位坐标
  // const point = new this.BMapGL.Point(114.031761, 22.542826)
  // 开启鼠标滚轮缩放
  map.enableScrollWheelZoom(true)
  // 添加比例尺空间
  const scaleCtrl = new BMapGL.ScaleControl() // 添加比例尺控件
  map.addControl(scaleCtrl)
  // map.setHeading(64.5)
  // map.setTilt(73)
  // 保存数据
  myMap = map
  convertor = new BMapGL.Convertor()
  // showDefaultMap()
}
//  GPS 坐标转换
const showDefaultMap = () => {
  myMap.centerAndZoom('北京', 10)
}
// 坐标转换完的回调函数
const translateCallback = (data: any) => {
  if (data.status === 0) {
    if (convertIdx.value === -1) {
      // 转换的是雷达和坐标轴数据
      convertedOrigin.value = data.points[0]
      convertedX.value = data.points[1]
      convertedY.value = data.points[2]
      convertIdx.value = 0
    } else {
      // 转换的是数据点
      convertedPoints.push(...data.points)
    }
    // 当数据未转换完时继续转换
    if (convertIdx.value < props.rawPoints.length) {
      const curSlice = props.rawPoints.slice(convertIdx.value, convertIdx.value + 10)
      const pointArr: Array<any> = []
      curSlice.forEach((ele) => {
        const curPoint = new BMapGL.Point(dms2dd(ele.longitude), dms2dd(ele.latitude))
        pointArr.push(curPoint)
      })
      convertIdx.value += curSlice.length
      convertor.translate(pointArr, 1, 5, translateCallback)
    } else {
      // 所有数据转换完成, 开始添加覆盖物
      // 添加雷达
      myMap.centerAndZoom(convertedOrigin.value, 19)
      const marker = new BMapGL.Marker(convertedOrigin.value)
      myMap.addOverlay(marker)
      const label = new BMapGL.Label('origin', { offset: new BMapGL.Size(10, -25) })
      label.setStyle({
        color: '#000',
      })
      marker.setLabel(label)
      // 添加坐标轴
      const xLine = new BMapGL.Polyline([convertedOrigin.value, convertedX.value], {
        strokeColor: 'red',
        strokeWeight: 2,
        strokeOpacity: 0.5,
      })
      myMap.addOverlay(xLine)
      const yLine = new BMapGL.Polyline([convertedOrigin.value, convertedY.value], {
        strokeColor: 'green',
        strokeWeight: 2,
        strokeOpacity: 0.5,
      })
      myMap.addOverlay(yLine)
      // 添加其他的数据点
      convertedPoints.forEach((ele, idx) => {
        const marker = new BMapGL.Marker(ele)
        myMap.addOverlay(marker)
        const label = new BMapGL.Label(idx, { offset: new BMapGL.Size(10, -25) })
        label.setStyle({
          color: '#000',
        })
        marker.setLabel(label)
      })
    }
  }
}
// 点击刷新
const refreshClick = () => {
  if (myMap === null) {
    createMap()
  }
  // 清除地图上所有的覆盖物
  myMap.clearOverlays()
  convertedPoints.splice(0)
  // 第一次转换雷达和坐标轴 GPS 数据
  const pointArr = []
  const originPoint = new BMapGL.Point(props.originGps[0], props.originGps[1])
  pointArr.push(originPoint)
  const xAxisPoint = new BMapGL.Point(props.axesGps[0][0], props.axesGps[0][1])
  pointArr.push(xAxisPoint)
  const yAxisPoint = new BMapGL.Point(props.axesGps[1][0], props.axesGps[1][1])
  pointArr.push(yAxisPoint)
  convertIdx.value = -1
  if (!pointArr.length) return
  convertor.translate(pointArr, 1, 5, translateCallback)
}

const removeAll = () => {
  if (myMap === null) {
    return
  }

  myMap.clearOverlays()
}

function dispose() {
  if (!myMap) {
    return
  }
  removeAll()
  myMap.destroy()
  myMap = null
}

defineExpose({ removeAll, dispose })
</script>
<template>
  <div class="scatter navBar">
    <div class="header">
      <el-button type="primary" @click="refreshClick">{{ t('gps.refresh') }}</el-button>
    </div>
    <div id="baiduMap" class="baiduMap"></div>
  </div>
</template>

<style lang="scss" scoped>
.scatter {
  width: 100%;
  height: 100%;
  overflow: auto;
  .header {
    width: 100%;
    height: 4rem;
    display: flex;
    justify-content: flex-end;
  }
  .baiduMap {
    height: calc(100% - 64px);
    background-color: rgba(0, 0, 0, 0.4);
  }
}
</style>
