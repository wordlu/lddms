import { defineStore } from 'pinia'
import { store } from '@/store'
import { PointCloudType } from '@/store/types/point_cloud'
import { scenePcs, scenePcFieldInfos, selectPoints } from '@/basic_data/point_cloud'

export const usePointCloudStore = defineStore('pointCloud', {
  state: (): PointCloudType => ({
    // 当前点云的index
    curPointIdx: -1,
    // 该字段用来监听选择点云数据的变化,每次置反来实现点云数据的更新
    updateSelectPoints: -1,
    // 选择数据的简单统计
    selPointsInfo: [
      { prop: 'x', value: 0 },
      { prop: 'y', value: 0 },
      { prop: 'z', value: 0 },
    ],
    //平均值
    averageDistance: 0,
    averageIntensity: 0,
    average: [
      { key: 'Distance', value: 0 },
      { key: 'Intensity', value: 0 },
    ],
    // 选择数据的外界矩形
    selAabbInfo: [
      { key: 'center', value: '(0,0,0)' },
      { key: 'length', value: '(0,0,0)' },
      { key: 'minVal', value: '(0,0,0)' },
      { key: 'maxVal', value: '(0,0,0)' },
    ],
  }),
  getters: {
    // 根据当前点云index获取当前操作的点云
    curPointCloud: (state) => {
      return scenePcs[state.curPointIdx]
    },
    // 获取当前点云的所有属性名,作为点云的统计的列头
    curPcFieldList: (state) => {
      if (state.curPointIdx < 0) {
        return ['x', 'y', 'z', 'intensity']
      }
      return scenePcFieldInfos[state.curPointIdx].fieldList
    },

    // 获取当前选择的点云
    selectPoints: (state) => {
      if (state.updateSelectPoints > -1) {
        return selectPoints
      }
      return []
    },
    pointNum: (state) => {
      if (state.updateSelectPoints > -1) {
        return selectPoints.length
      }
      return 0
    },
  },
  actions: {
    //查找当前操作index
    setCurPointIdex(name: string) {
      const curPointIdx = scenePcs.findIndex((item) => item.name === name)
      if (this.curPointIdx != curPointIdx) {
        this.curPointIdx = curPointIdx
      }
    },
    // 重置单帧点云统计信息
    resetSelInfo() {
      this.selPointsInfo = [
        { prop: 'x', value: 0 },
        { prop: 'y', value: 0 },
        { prop: 'z', value: 0 },
        { prop: 'intensity', value: 0 },
      ]
      ;(this.average = [
        { key: 'Distance', value: 0 },
        { key: 'Intensity', value: 0 },
      ]),
        (this.averageDistance = 0)
      this.averageIntensity = 0
      this.selAabbInfo = [
        { key: 'center', value: '(0,0,0)' },
        { key: 'length', value: '(0,0,0)' },
        { key: 'minVal', value: '(0,0,0)' },
        { key: 'maxVal', value: '(0,0,0)' },
      ]
    },
  },
})

// Need to be used outside the setup
export function usePointCloudStoreWithout() {
  return usePointCloudStore(store)
}
