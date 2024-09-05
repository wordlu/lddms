import { defineStore } from 'pinia'
import { store } from '@/store'
import { calStdev } from '@/utils'
// import { useI18n } from 'vue-i18n'
import { ElMessage } from 'element-plus'
import { usePointCloudStore } from '@/store/modules/point_cloud'
import { RegionStatType } from '@/store/types/region_stat'
import { delBoundingBox } from '@/basic_data/region_stat'

// const { t } = useI18n()

let storage: RegionStatType
try {
  storage = JSON.parse(sessionStorage.getItem('statParams') || '{}')
} catch {
  storage = {
    hResolution: 0.2,
    vResolution: 0.2,
    width: 1.5,
    height: 1,
    distance: 100,
    thresholdPct: 80,
  }
}

const pointCloudStore = usePointCloudStore(store)

// 保存统计时每帧的均值
let xFrameMeans: number[] = []
// 保存统计时每帧的标准差
let xFrameStdev: number[] = []

export const useRegionStatStore = defineStore('regionStat', {
  state: (): RegionStatType => ({
    hResolution: storage.hResolution,
    vResolution: storage.vResolution,
    width: storage.width,
    height: storage.height,
    distance: storage.distance,
    thresholdPct: storage.thresholdPct,
    threshold: 1,
    theoreticalVal: 0,
    maxFrameNum: 100,

    // 保存矩形框参数数据
    sceneRegionBoxList: [],

    statResult: {
      // 是否正在统计
      start: false,
      // 当前已统计帧数
      curFrameNum: 0,
      // 统计区域内有点的帧数
      hasDataFrameNum: 0,
      // 统计区域内没有点的帧数
      noDataFrameNum: 0,
      // 已统计数据帧点数均值
      pointsNumMean: 0,
      // 已统计数据距离均值
      distXMean: 0,
      distYMean: 0,
      distZMean: 0,
      distIMean: 0,
      // 统计超过理论点数阈值的帧数
      validFrameNum: 0,
      // 已统计数据 x 方向标准差
      stdevX: 0,
      // x 方向不同帧间的标准差
      stdevXFrame: 0,
      // x 方向准确度: 均值的均值 - 真值
      accuracy: 0,
      // x 方向帧间精确度: 标准差的标准差
      precisionFrame: 0,
    },
  }),
  getters: {},
  actions: {
    // 开始统计
    startStat() {
      // 计算理论值
      const {
        width = 0,
        distance = 1,
        height = 0,
        hResolution = 1,
        vResolution = 1,
        theoreticalVal = 0,
        thresholdPct = 0,
      } = this
      const halfWAngle = (Math.atan(width / 2 / distance) * 180) / Math.PI
      const halfHAngle = (Math.atan(height / 2 / distance) * 180) / Math.PI
      const wNum = (halfWAngle * 2) / hResolution
      const hNum = (halfHAngle * 2) / vResolution
      this.theoreticalVal = Math.floor(wNum) * Math.floor(hNum)
      this.threshold = Math.floor((theoreticalVal * thresholdPct) / 1e2)
      // 复位统计结果
      if (this.statResult) {
        const result = this.statResult
        result.curFrameNum = 0
        result.hasDataFrameNum = 0
        result.noDataFrameNum = 0
        result.pointsNumMean = 0
        result.distXMean = 0
        result.distYMean = 0
        result.distZMean = 0
        result.distIMean = 0
        result.validFrameNum = 0
        result.stdevX = 0
        result.stdevXFrame = 0
        xFrameMeans = []
        xFrameStdev = []
        result.start = true
      }

      // ElMessage.success(t('setting.startStat'))
      ElMessage.success('开始统计')
    },
    // 统计当前帧
    statCurFrame(curPoints?: any) {
      if (!curPoints) {
        curPoints = pointCloudStore.curPointCloud
      }
      let x = 0,
        y = 0,
        z = 0,
        intensity = 0

      // 获取所有在区域内的点
      const inRegionPoints = curPoints.getPointIdsByAabbs(this.sceneRegionBoxList)

      // 计算当前帧均值和标准差
      const result = this.statResult
      let curStdevX = 0

      if (result) {
        if (inRegionPoints.length !== 0) {
          inRegionPoints.forEach((item: any) => {
            x += item.x
            y += item.y
            z += item.z
            intensity += item.intensity
          })
          x = x / inRegionPoints.length
          y = y / inRegionPoints.length
          z = z / inRegionPoints.length
          intensity = intensity / inRegionPoints.length
          const xErrSquare = inRegionPoints.map((item: any) => {
            return (item.x - x) ** 2
          })
          curStdevX = Math.sqrt(
            xErrSquare.reduce((acc: any, item: any) => acc + item, 0) / inRegionPoints.length
          )
          // 更新累计值
          const hasDataFrameNum = result?.hasDataFrameNum + 1
          // 更新累计 x 均值和标准差
          xFrameMeans.push(x)
          xFrameStdev.push(curStdevX)
          // 更新 x,y,z 均值等其他参数
          result.pointsNumMean =
            (result.pointsNumMean * result.hasDataFrameNum + inRegionPoints.length) /
            hasDataFrameNum
          result.distXMean = (result.distXMean * result.hasDataFrameNum + x) / hasDataFrameNum
          result.distYMean = (result.distYMean * result.hasDataFrameNum + y) / hasDataFrameNum
          result.distZMean = (result.distZMean * result.hasDataFrameNum + z) / hasDataFrameNum
          result.distIMean =
            (result.distIMean * result.hasDataFrameNum + intensity) / hasDataFrameNum
          if (inRegionPoints.length > (this.threshold || 1)) {
            ++result.validFrameNum
          }
          result.stdevX = (result.stdevX * result.hasDataFrameNum + curStdevX) / hasDataFrameNum
          result.hasDataFrameNum = hasDataFrameNum
        } else {
          // 没有点不进行任何计算, 直接告诉这帧数据无效
          result.noDataFrameNum += 1
        }
        result.curFrameNum += 1
      }
    },
    // 停止统计
    stopStat() {
      const result = this.statResult
      if (!result) return
      // 有可能没有任何数据就结束统计了, 因此这里用 try 语句包裹.
      try {
        // 统计帧间 x 标准差
        const xErrSquare = xFrameMeans.map((item) => {
          return (result.distXMean - item) ** 2
        })
        result.stdevXFrame = Math.sqrt(
          xErrSquare.reduce((acc, item) => acc + item, 0) / (this.maxFrameNum || 100)
        )
        // 统计准确度
        result.accuracy = result.distXMean - (this.distance || 0)
        // 统计帧间精确度
        result.precisionFrame = calStdev(xFrameStdev)
      } catch (e) {
        console.log(e)
      }

      result.start = false
      // ElMessage.success(t('message.statFinished'))
      ElMessage.success('结束统计')
    },
    // 自动判断是否需要对当前帧进行统计, 应该在每次接到点云数据时调用本动作.
    statFrameAction() {
      if (!this.statResult) return
      if (this.statResult.start) {
        if (this.statResult.curFrameNum < (this.maxFrameNum || 100)) {
          this.statCurFrame()
        } else {
          this.stopStat()
        }
      }
    },
    // 清除regionBox相关数据
    clearData() {
      this.sceneRegionBoxList = []
      delBoundingBox()
    },
  },
})

// Need to be used outside the setup
export function useStatusStoreWithout() {
  return useRegionStatStore(store)
}
