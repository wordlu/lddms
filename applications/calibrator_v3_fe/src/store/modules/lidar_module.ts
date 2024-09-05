import { defineStore } from 'pinia'
import { store } from '@/store'
import {
  defaultTf,
  lidarModuleControlType,
  LidarTableItemType,
} from '@/store/types/lidar_module_control'
import {
  scenePcs,
  changeScenePc,
  delPointsAction,
  removeAllPc,
  removeScenePcData,
  setScenePcDataByProto,
  changeSomeScenePcS,
  changeScenePcSelected,
} from '@/basic_data/point_cloud'
import { sortObjRanges, shuffle } from '@/utils/preHandle'
import { cuttingShape } from '@/api_v1/data_source'

import { usePointCloudStore } from '@/store/modules/point_cloud'
import { pcSelector } from '@/basic_data/scene_data'
import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { downloadFile, tfToMatrix4 } from '@/utils'
import { matrix4ToTf } from '@/utils/threeControl'
import { radToDeg } from 'three/src/math/MathUtils'

const pointCloudStore = usePointCloudStore()
export const useLidarModule = defineStore('lidarStore', {
  state: (): lidarModuleControlType => ({
    sourceTable: [],
    preSourceName: '',
    preSampleVal: 100,
    //原始点云data
    originPc: [],
    // 原始点云属性
    originPcProp: {
      colorProp: '',
      color: '',
      tf: { x: 0, y: 0, z: 0, roll: 0, pitch: 0, yaw: 0 },
      name: '',
      pcVoxels: [], // 类似于八叉树的数据结构, 将原始点云放入放置到切分好的 voxelSize^3 的立方体中
    },
    //重采样点云data
    resampledPc: [],
    // 体素长度(m)
    voxelSize: 0.1,
    cutShapeDistance: 0.01,
    cutShapeIterations: 1000,
    cuttingPoints: [],
    // cuttingShapeTf: { x: 0, y: 0, z: 0, roll: 0, pitch: 0, yaw: 0 },
    cutShapeIndices: [],
    useResampleDisabled: true,
    // cutShapeIndiceSet: new Set()
  }),
  getters: {
    sourceTableLength: (state) => {
      return state.sourceTable.length
    },
    currentTableItemNames: (state) => {
      return state.sourceTable.map((item) => item.name)
    },
    //
    perHandleDataSourceOptions: (state) => {
      return state.sourceTable.map((item) => {
        return {
          label: item.name,
          value: item.name,
        }
      })
    },
    //
    preCheckedSourceName: (state) => {
      if (!state.sourceTable.length) return ''
      return state.preSourceName
    },
    // 原始点云的数量(k)
    getOriginPcNum: (state) => {
      if (state.originPc.length > 0) return state.originPc.length / 1e3
      return 0
    },
    // 重采样后的点云数量(k)
    getResampledNum: (state) => {
      if (state.resampledPc.length > 0) return state.resampledPc.length / 1e3
      return 0
    },
    // getCurrentTfParams: (state) => {
    //   if (!state.sourceTable.length || !state.preSourceName) {
    //     return {
    //       x: 0,
    //       y: 0,
    //       z: 0,
    //       roll: 0,
    //       pitch: 0,
    //       yaw: 0,
    //     }
    //   } else {
    //     return (
    //       state.sourceTable.find((item) => item.name === state.preSourceName)?.tf || {
    //         x: 0,
    //         y: 0,
    //         z: 0,
    //         roll: 0,
    //         pitch: 0,
    //         yaw: 0,
    //       }
    //     )
    //   }
    // },
    getCalidItemsExist: (state) => {
      return state.sourceTable.some((item) => item?.caliJoined || false)
    },
  },
  actions: {
    setShowAxes(lidarName: string, showAxes: boolean) {
      scenePcs.forEach((item) => {
        item.visible = true
        if (item.name === lidarName) {
          item.showAxes = showAxes
        }
      })
    },
    setLidarNeedCali(names: string[], needStatus: boolean) {
      this.sourceTable.forEach((item) => {
        if (names.includes(item.name)) {
          item.caliJoined = needStatus
          if (needStatus && names.length === 1) {
            this.changePreScenePc(item.name)
            changeScenePc(item.name)
            item.visible = needStatus
          }
        } else {
          if (needStatus) {
            item.visible = false
          }
        }
      })
    },

    setLidarAllCaliNeed(needStatus: boolean) {
      this.sourceTable.forEach((item) => {
        item.caliJoined = needStatus
      })
    },

    // 更新表格数据
    updateSourceTableItem(item: LidarTableItemType, points: any[]) {
      const list = {
        name: item.name,
        visible: true,
        color: item.color,
        colorProp: item.colorProp,
      }
      setScenePcDataByProto({
        ...list,
        data: points,
        fields: 'x,y,z,intensity',
        types: 'f32,f32,f32,u8',
        sameEndian: true,
        tf: item.tf,
      })
      this.sourceTable.push(item)
      this.updatePreCheckedItem()
    },

    updatePreCheckedItem() {
      if (!this.sourceTable.length) return
      const item = this.sourceTable[0]
      // this.changePreScenePc(item.name)
      pcSelector?.clearSelection()
      this.preSourceName = item.name
      changeScenePcSelected(item.name)
      this.getOriginDataAction()
      this.resampledPc = []
      this.useResampleDisabled = true
    },

    //获取指定的表格
    getCurPointIndex(name: string) {
      pointCloudStore.setCurPointIdex(name)
    },
    // 改变pointCloud类的属性
    changePcProps(prop: string, value: any) {
      if (!pointCloudStore.curPointCloud) return
      pointCloudStore.curPointCloud[prop] = value
    },
    // 设置可见
    setVisibleAction(name: string, index: number, value: boolean) {
      this.getCurPointIndex(name)
      this.sourceTable[index].visible = value
      this.changePcProps('visible', value)
    },
    // 设置单个可见
    setOnlyOneVisible(name: string) {
      // this.getCurPointIndex(name)
      // this.changePcProps('visible', true)
      changeScenePc(name)
      this.sourceTable.forEach((item) => {
        if (item.name === name) {
          item.visible = true
        } else {
          item.visible = false
        }
      })
    },
    setItemsVisible(names: string[], status: boolean) {
      changeSomeScenePcS(names, status)
      this.sourceTable.forEach((item) => {
        if (names.includes(item.name)) {
          item.visible = status
        }
      })
    },

    /**
     * tf 单个属性
     */
    setTfPropAction(name: string, prop: string, value: any) {
      this.getCurPointIndex(name)
      if (!pointCloudStore.curPointCloud) return
      pointCloudStore.curPointCloud.tf[prop] = value
    },
    //颜色处理
    updateColorAction(index: number, row: LidarTableItemType) {
      this.getCurPointIndex(row.name)
      this.sourceTable[index].color = row.color
      this.changePcProps('color', row.color)
    },

    setColorPropAction(index: number, row: LidarTableItemType) {
      this.getCurPointIndex(row.name)
      this.sourceTable[index].colorProp = row.colorProp
      this.changePcProps('colorProp', row.colorProp)
    },

    exportAllPc(fileName: string) {
      let downloadPoints: any = []
      scenePcs.forEach((curr) => {
        // const points = curr._rawProto.data
        const points = curr.getMatrixWordPointsArr()
        downloadPoints = downloadPoints.concat(points)
      })
      const lineArray = ['x,y,z,i']
      downloadPoints.forEach((item: any) => {
        const curLineStr = `${item.x.toFixed(3)},${item.y.toFixed(3)},${item.z.toFixed(
          3
        )},${item.i.toFixed(3)}`
        lineArray.push(curLineStr)
      })
      const csvStr = lineArray.join('\n')
      downloadFile(csvStr, `${fileName}.csv`, 'text/plain')
    },
    // 导出当前csv
    exportSingleCsv(pcName: string, fileName: string) {
      let downloadPoints: any = []
      const currentPc = scenePcs.find((item) => {
        return item.name === pcName
      })

      if (!currentPc) return

      // const curPoints = currentPc._rawProto.data
      const curPoints = currentPc.getMatrixWordPointsArr()

      downloadPoints = downloadPoints.concat(curPoints)

      const lineArray = ['x,y,z,i']
      downloadPoints.forEach((item: any) => {
        const curLineStr = `${item.x.toFixed(3)},${item.y.toFixed(3)},${item.z.toFixed(3)},${
          item?.i?.toFixed(3) || '0'
        }`
        lineArray.push(curLineStr)
      })
      const csvStr = lineArray.join('\n')
      downloadFile(csvStr, `${fileName}.csv`, 'text/plain')
    },

    exportPcdPoints(pcName: string) {
      const downloadPoints: any[][] = []
      const currentPc = scenePcs.find((item) => {
        return item.name === pcName
      })
      const findItem = this.sourceTable.find((item) => item.name === pcName)
      if (!currentPc || !findItem) return
      const curPoints = currentPc.getMatrixWordPointsArr()
      curPoints.forEach((item: any) => {
        const arr = [item.x, item.y, item.z]
        downloadPoints.push(arr)
      })

      return {
        points: downloadPoints,
        rawFileValue: findItem.rawFileValue,
      }
    },
    /**
     * 初始化tf
     */
    setTfParamAction(name: string, index: number, value: any) {
      this.sourceTable[index].tf = value
      this.getCurPointIndex(name)
      this.changePcProps('tf', value)
    },
    // 移除表格中某项数据
    deleteItemAction(index: number, row: LidarTableItemType) {
      const name = row.name
      removeScenePcData(name)
      // this.sourceTable.splice(index, 1)
      this.sourceTable = this.sourceTable.filter((item) => item.name !== row.name)
      if (row.name === this.preSourceName) {
        this.resampledPc = []
        // 体素长度(m)
        this.voxelSize = 0.1
        this.preSampleVal = 100
        this.preSourceName = ''
        this.originPc = []
        this.originPcProp.pcVoxels = []
        this.originPcProp.color = ''
        this.originPcProp.colorProp = ''
        this.originPcProp.tf = { x: 0, y: 0, z: 0, roll: 0, pitch: 0, yaw: 0 }
      }
      this.updatePreCheckedItem()
    },
    // 清空表格
    emptyTable() {
      this.sourceTable = []
      removeAllPc()
      this.resampledPc = []
      // 体素长度(m)
      this.voxelSize = 0.1
      this.preSampleVal = 100
      this.preSourceName = ''
      this.originPc = []
      this.originPcProp.pcVoxels = []
      this.originPcProp.color = ''
      this.originPcProp.colorProp = ''
      this.originPcProp.tf = { x: 0, y: 0, z: 0, roll: 0, pitch: 0, yaw: 0 }
    },
    //
    changePreScenePc(name: string) {
      pcSelector?.clearSelection()
      this.preSourceName = name
      changeScenePcSelected(name)
      this.getOriginDataAction()
      this.resampledPc = []
      // this.sourceTable.forEach((item) => {
      //   if (item.name === name) {
      //     item.visible = true
      //   } else {
      //     item.visible = false
      //   }
      // })
    },
    preDeleteNoSelect() {
      delPointsAction(this.preSourceName, true)
      this.getOriginDataAction()
    },
    preCalculateSelect() {
      const res: any = pcSelector?.selIdxPoint()
      const avePointInfo = {
        totalLen: 0,
        x: 0,
        y: 0,
        z: 0,
      }
      if (Array.isArray(res)) {
        if (!res.length) {
          return avePointInfo
        } else {
          let xAve = 0
          let yAve = 0
          let zAve = 0
          const len = res.length
          res.forEach((item) => {
            xAve = item.x + xAve
            yAve = item.y + yAve
            zAve = item.z + zAve
          })
          avePointInfo.totalLen = len
          avePointInfo.x = xAve / len
          avePointInfo.y = yAve / len
          avePointInfo.z = zAve / len
          return avePointInfo
        }
      } else {
        return avePointInfo
      }
    },
    async cuttingShapeParams() {
      const selRes: any = pcSelector?.selIdxPoint()
      // const curPCRes: any = pcSelector?.pcdAllPointsArr()
      const data = {
        // src_points: [] as any[],
        dest_points: [] as any[],
        // dest_ids:[] as any[],
        cutShapeDistance: this.cutShapeDistance,
        cutShapeIterations: this.cutShapeIterations,
        // chessboard:{
        //   x:0.39,
        //   y:0.3
        // }
      }
      const findItem = this.sourceTable.find((item) => item.name === this.preSourceName)
      if (!findItem) return
      // this.cuttingShapeTf = {...findItem.tf}
      pcSelector?.clearSelection()
      if (Array.isArray(selRes) && selRes.length) {
        selRes.forEach((item: any) => {
          const info = [] as any[]
          info.push(item.x)
          info.push(item.y)
          info.push(item.z)
          data.dest_points.push(info)
        })
        // data.src_points = ([] as any[]).concat(curPCRes)
        const extraPoints = ([] as any[]).concat(selRes)
        // data.dest_ids = Array.from(pcSelector?.selIdx)
        // console.log('data', data.dest_ids)
        // return {status:200, data}
        const res = await cuttingShape(data)
        // 方案1 不太对
        //   const { inlier_indices } = res
        //   if(Array.isArray(inlier_indices)&&inlier_indices.length){
        //     pcSelector?.clearSelection()
        //     // pcSelector?.pc.
        //     const items = inlier_indices.map((item:any)=>{
        //       return {
        //         sign: item,
        //         colorRender:'#48EF50'
        //       }
        //     })
        //     pcSelector?.pc.setColorByArrIds(items,false)
        //   } else {
        //   return
        // }
        // 方案2
        const { inlier_cloud_points, inlier_indices } = res
        if (Array.isArray(inlier_cloud_points) && inlier_cloud_points.length) {
          // console.log('inlier_cloud_points', inlier_cloud_points)
          // 二维数组=》转换成 {x, y, z}的一维数组
          const points = [] as any[]
          for (let i = 0; i < inlier_cloud_points.length; i++) {
            const findIdx = inlier_cloud_points[i]
            if (Array.isArray(findIdx) && findIdx.length === 3) {
              const findItem = { x: findIdx[0], y: findIdx[1], z: findIdx[2] }
              points.push(findItem)
            }
          }
          const list = {
            name: 'pre-checked',
            visible: true,
            color: '#48EF50',
            colorProp: 'fixed',
          }
          setScenePcDataByProto({
            ...list,
            data: extraPoints,
            fields: 'x,y,z,intensity',
            types: 'f32,f32,f32,u8',
            sameEndian: true,
            // tf:this.cuttingShapeTf
          })
          changeScenePc('pre-checked')
          // console.log('pcs', pcSelector?.pc.pointIds)
          this.cuttingPoints = ([] as any).concat(points)
          pcSelector?.pc.generateDefaultPointIds()
          const colorPoints = [] as any
          pcSelector?.pc._pointIds?.forEach((item) => {
            if (inlier_indices.includes(item)) {
              colorPoints.push({
                sign: item,
                colorRender: '#48EF50',
              })
              // if(!this.cutShapeIndiceSet.has(item)){
              //   this.cutShapeIndiceSet.add(item)
              // }
            } else {
              colorPoints.push({
                sign: item,
                colorRender: '#F52505',
              })
              // if(!delectSet.has(item)){
              //   delectSet.add(item)
              // }
            }
          })
          // console.log('inlier_indices', inlier_indices)
          // console.log('cutShapeIndiceSet', this.cutShapeIndiceSet)
          pcSelector?.pc.setColorByArrIds(colorPoints)
        }
      } else {
        // return {status:500, data}
        return
      }
    },
    resetCutShape() {
      removeScenePcData('pre-checked')
      changeScenePc(this.preSourceName)
      // this.cutShapeIndiceSet = new Set()
    },
    applyCutShape() {
      removeScenePcData('pre-checked')
      removeScenePcData(this.preSourceName)
      const list = {
        name: this.preSourceName,
        visible: true,
        color: '#48EF50',
        colorProp: 'fixed',
      }
      setScenePcDataByProto({
        ...list,
        data: this.cuttingPoints,
        fields: 'x,y,z,intensity',
        types: 'f32,f32,f32,u8',
        sameEndian: true,
        // tf:this.cuttingShapeTf
      })
      changeScenePc(this.preSourceName)

      const findIndex = this.sourceTable.findIndex((item) => item.name === this.preSourceName)
      this.getCurPointIndex(this.preSourceName)
      this.changePcProps('color', '#48EF50')
      this.sourceTable[findIndex].color = '#48EF50'
      this.sourceTable[findIndex].colorProp = 'fixed'
      this.sourceTable[findIndex].tf = {
        x: 0,
        y: 0,
        z: 0,
        roll: 0,
        pitch: 0,
        yaw: 0,
      }
    },
    setCurPcNameNewAlignData(beginInfo: any, endInfo: any, posInfo: any) {
      pcSelector?.clearSelection()
      // this.getOriginDataAction()

      const subVector = new Vector3(endInfo.x, endInfo.y, endInfo.z).sub(
        new Vector3(beginInfo.x, beginInfo.y, beginInfo.z)
      )
      const alignVector = new Vector3(posInfo.x, posInfo.y, posInfo.z)
      // const crossRes = subVector.clone().cross(alignVector.clone())
      const v3 = subVector.clone()

      const qua = new Quaternion().setFromUnitVectors(
        v3.clone().normalize(),
        alignVector.clone().normalize()
      )
      const matrix4 = new Matrix4().compose(new Vector3(0, 0, 0), qua, new Vector3(1, 1, 1))
      const findItem = this.sourceTable.find((item) => item.name === this.preSourceName)
      const findMatrix4 = tfToMatrix4(findItem.tf)

      const threeMat4 = matrix4.clone().multiply(
        new Matrix4().set(
          // @ts-expect-error
          ...findMatrix4[0],
          ...findMatrix4[1],
          ...findMatrix4[2],
          ...findMatrix4[3]
        )
      )
      const result = [new Array(4), new Array(4), new Array(4), new Array(4)]
      let k = 0
      for (let i = 0; i < 4; ++i) {
        for (let j = 0; j < 4; ++j) {
          result[j][i] = threeMat4.elements[k++]
        }
      }
      const tfParams = matrix4ToTf(result)
      this.sourceTable.forEach((item) => {
        if (item.name === this.preSourceName) {
          item.tf = { ...tfParams }
        }
      })
      // console.log('tfParams', tfParams)
      removeScenePcData(this.preSourceName)
      const list = {
        name: this.preSourceName,
        visible: findItem.visible,
        color: findItem.color,
        colorProp: findItem.colorProp,
      }
      setScenePcDataByProto({
        ...list,
        data: this.originPc,
        fields: 'x,y,z,intensity',
        types: 'f32,f32,f32,u8',
        sameEndian: true,
        tf: { ...tfParams },
      })
      // this.setOriginPcAction([])
      return {
        //  tfParams:matrix4ToTf(result),
        martrix4Arr: result,
      }
    },
    preDeleteSelect() {
      delPointsAction(this.preSourceName)
      this.getOriginDataAction()
    },
    deleteSelection() {
      pcSelector?.clearSelection()
    },
    preResampleAction() {
      this.getOriginDataAction()
      if (this.originPcProp.pcVoxels.length === 0) {
        this.genOriginPcVoxels()
      }
      this.Applyresample()
    },
    setOriginPcAction(payload: any[]) {
      this.originPc = payload
      this.originPcProp.pcVoxels = []
      this.originPcProp.color = ''
      this.originPcProp.colorProp = ''
      this.originPcProp.tf = { x: 0, y: 0, z: 0, roll: 0, pitch: 0, yaw: 0 }
    },
    //重采样原始数据保留
    getOriginDataAction() {
      this.setOriginPcAction([])
      const currentIndex = scenePcs.findIndex((item) => item.name == this.preSourceName)
      this.originPc = scenePcs[currentIndex]._rawProto.data
      this.originPcProp.pcVoxels = []
      this.originPcProp.colorProp = scenePcs[currentIndex]._colorProp
      this.originPcProp.name = this.preSourceName
      this.originPcProp.color = scenePcs[currentIndex]._color
      this.originPcProp.tf = scenePcs[currentIndex]._tf
    },
    preUseResampleAction() {
      removeScenePcData(this.preSourceName)
      setScenePcDataByProto({
        ...this.originPcProp,
        data: this.resampledPc,
        fields: 'x,y,z,intensity',
        types: 'f32,f32,f32,u8',
        sameEndian: true,
      })
      // this.resampledPc = [];
      this.setOriginPcAction(this.resampledPc)
    },
    // 对原始点云进行降采样
    Applyresample() {
      if (this.originPcProp.pcVoxels.length === 0) {
        throw Error('origin voxels not found.')
      }
      this.resampledPc = []
      for (const yzRanges of this.originPcProp.pcVoxels) {
        for (const zRanges of yzRanges) {
          for (const range of zRanges) {
            this.resampledPc.push(...range.slice(0, this.preSampleVal))
          }
        }
      }
      // console.log("resampledPc", this.resampledPc);
    },
    genOriginPcVoxels() {
      const voxelSize = this.voxelSize
      // 按照 x 轴进行切分
      const xRanges = sortObjRanges(this.originPc, 'x', voxelSize)
      // 按照 y 轴进行切分
      const xyRanges = []
      for (const xRange of xRanges) {
        const yRanges = sortObjRanges(xRange, 'y', voxelSize)
        xyRanges.push(yRanges)
      }
      // console.log("xyRanges", xyRanges);
      // 按照 z 轴进行切分
      const xyzRanges = []
      for (const yRanges of xyRanges) {
        const tempRanges = []
        for (const range of yRanges) {
          // console.log("yRanges", range);
          if (range.length) {
            const zRanges = sortObjRanges(range, 'z', voxelSize)
            // console.log("zRanges", zRanges);
            tempRanges.push(zRanges)
          }
        }
        xyzRanges.push(tempRanges)
      }
      // console.log("xyzRanges", xyzRanges);

      // 对每个小立方体中的点云进行洗牌
      for (const yzRanges of xyzRanges) {
        for (const zRanges of yzRanges) {
          for (const range of zRanges) {
            shuffle(range)
          }
        }
      }
      // console.log("pcVoxels:", xyRanges);
      this.originPcProp.pcVoxels = xyzRanges
    },
    //
    updateAlignResultAction(matrix: Array<any>, sourceName: string, destName: string) {
      // @ts-ignore
      const threeMat4 = new Matrix4().set(
        // @ts-ignore
        ...matrix[0],
        ...matrix[1],
        ...matrix[2],
        ...matrix[3]
      )
      const threePos = new Vector3()
      const quaternion = new Quaternion()
      const threeScale = new Vector3()
      threeMat4.decompose(threePos, quaternion, threeScale)
      const euler = new Euler().setFromQuaternion(quaternion)
      pointCloudStore.setCurPointIdex(sourceName)
      if (!pointCloudStore.curPointCloud) return
      pointCloudStore.curPointCloud.tfParent = destName
      const Tf: defaultTf = {
        x: threePos.x,
        y: threePos.y,
        z: threePos.z,
        roll: radToDeg(euler.x),
        pitch: radToDeg(euler.y),
        yaw: radToDeg(euler.z),
      }
      for (const key in Tf) {
        // @ts-expect-error
        pointCloudStore.curPointCloud.tf[key] = Tf[key]
      }
      this.sourceTable.forEach((item) => {
        if (item.name == sourceName) {
          item.tf = Tf
          item.tfParent = destName
          item.visible = true
        } else if (item.name == destName) {
          item.tf = {
            x: 0,
            y: 0,
            z: 0,
            roll: 0,
            pitch: 0,
            yaw: 0,
          }
          item.tfParent = destName
          item.visible = true
        }
      })
    },
  },
})

// Need to be used outside the setup
export function useLidarModuleWithout() {
  return useLidarModule(store)
}
