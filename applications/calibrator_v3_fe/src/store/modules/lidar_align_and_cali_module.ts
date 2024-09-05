import { defineStore } from 'pinia'
import { store } from '@/store'
import { scenePcs, getSelectData, groundSideHind } from '@/basic_data/point_cloud'
import {
  pcSelector,
  setFittedGround,
  clearPlane,
  setSceneFittedTarget,
  resetTarget,
  togglePlaneVisible,
} from '@/basic_data/scene_data'

import { fittingGround, fittingTarget } from '@/utils/radarCalibrate'

import { AlignAndCaliControlType } from '@/store/types/lidar_align_and_cali_control'
import { downloadFile, downloadZip, getCaliMatrix, keysToSnake, tfToMatrix4 } from '@/utils'
import { ElMessage } from 'element-plus'
import { useLidarModule } from '@/store/modules/lidar_module'
import lidar from '@/locales/langs/en/lidar'

const lidarStore = useLidarModule()

export const useLidarAlignAndCaliStore = defineStore('lidarAlignAndCaliStore', {
  state: (): AlignAndCaliControlType => ({
    // 快速配准 目标
    quickAlignTargetName: '',
    // 快速配准 源
    quickAlignSourceName: '',
    // 目标板标定 源
    targetBoardSourceName: '',
    //地面点选择点云
    targetBoardCaliGroundSelectPointsIdx: new Set(),
    // 目标板标定 - 地面点是否向下安装
    targetCaliGrounIsDown: false,
    // 目标板标定- 拟合后的地平面参数
    targetCaliFittedGround: null,
    // 目标板标定 - 参数标定物体参数
    caliTargetTable: [
      {
        name: 'target1',
        // 物体的位置, 给第一个面设置就够了
        x: 0,
        y: 0,
        // 物体的第几个面
        sideNum: 1,
        // true -> 设置了, false -> 没设置
        pointsState: false,
        pointsStateNeedUpdate: false,
        visible: true,
        visibleNeedUpdated: false,
      },
      {
        name: 'target1',
        sideNum: 2,
        pointsState: false,
        pointsStateNeedUpdate: false,
        visible: true,
        visibleNeedUpdated: false,
      },
      {
        name: 'target2',
        x: 100,
        y: 0,
        sideNum: 1,
        pointsState: false,
        pointsStateNeedUpdate: false,
        visible: true,
        visibleNeedUpdated: false,
      },
      {
        name: 'target2',
        sideNum: 2,
        pointsState: false,
        pointsStateNeedUpdate: false,
        visible: true,
        visibleNeedUpdated: false,
      },
    ],
    // target 1
    tarBoardTarget1: [new Set(), new Set()],
    // target 2
    tarBoardTarget2: [new Set(), new Set()],
    //测试存放点位置
    tarBoardTarget1Sel: [new Set(), new Set()],
    // target 2
    tarBoardTarget2Sel: [new Set(), new Set()],
    // 标定&配准 高级选项
    advancedOpts: {
      voxelSize: 0.3,
      radiusNormal: 1.2,
      maxNnNormal: 30,
      estimateCovariance: false,
      radiusCov: 1.2,
      maxNnCov: 30,
      nb: 50,
      std: 1,
      threshold: 0.6,
      maxIteration: 100,
      alignMode: 'point_to_plane',
    },
    // 快速配准结果
    quickAlignResult: {
      error: [],
      matrix4: [
        new Array(4).fill(0),
        new Array(4).fill(0),
        new Array(4).fill(0),
        new Array(4).fill(0),
      ],
      name: '',
      tfResult: { x: 0, y: 0, z: 0, roll: 0, pitch: 0, yaw: 0 },
    },
  }),
  getters: {
    quickAlignBtnDisabled: (state) => {
      return state.quickAlignSourceName && state.quickAlignTargetName
    },
  },
  actions: {
    getPoints(name: string) {
      const index = scenePcs.findIndex((item) => item.name === name)
      const result = scenePcs[index]._rawProto.data.map((p: any) => [p.x, p.y, p.z])
      return result
    },
    // 快速配准
    quickAlignCalulateParams() {
      const destPoints = this.getPoints(this.quickAlignTargetName)
      const sourcePoints = this.getPoints(this.quickAlignSourceName)
      const params = {
        destInfo: {
          name: this.quickAlignTargetName,
          points: destPoints,
          matrix4: tfToMatrix4(
            scenePcs.find((item) => item.name === this.quickAlignTargetName)._tf
          ),
        },
        srcInfo: {
          name: this.quickAlignSourceName,
          points: sourcePoints,
          matrix4: tfToMatrix4(
            scenePcs.find((item) => item.name === this.quickAlignSourceName)._tf
          ),
        },
        advancedOpts: this.advancedOpts,
      }
      const resParams = keysToSnake(params)
      const reqData = JSON.stringify(resParams, (key, val) => {
        return val.toFixed ? Number(val.toFixed(3)) : val
      })
      return reqData
    },
    // 获取tf结果
    alignResult(angularUnit: string) {
      interface Label {
        name: string
        tf: any
        matrix4: any
        tfParent: string
      }
      const tf: Array<Label> = []
      const result = {
        tfs: tf,
        angularUnit,
      }
      // scenePcs.forEach((pcInfo) => {
      //   if (!pcInfo.visible) {
      //     return
      //   }
      //   const { cali, matrix4 } = getCaliMatrix(pcInfo._tf, angularUnit)
      //   result.tfs.push({
      //     name: pcInfo.name,
      //     tf: cali,
      //     matrix4,
      //   })
      // })
      lidarStore.sourceTable.forEach((item) => {
        if (item.visible) {
          // const matrix4 = tfToMatrix4(item.tf)
          const tfParent = item.tfParent
          const { cali, matrix4 } = getCaliMatrix(item.tf, angularUnit)
          result.tfs.push({
            name: item.name,
            tf: cali,
            matrix4,
            tfParent,
          })
        }
      })
      return result
    },

    exportAllTableCsv(fileName: string, tfType: string) {
      const fileArray = [] as any[]
      lidarStore.sourceTable.forEach((item) => {
        const { matrix4 } = getCaliMatrix(item.tf, tfType)
        const lineArray: any[] = []
        matrix4.forEach((item: any) => {
          const curLineStr = `${item[0].toFixed(3)},${item[1].toFixed(3)},${item[2].toFixed(3)},${
            item[3].toFixed(3) || '0'
          }`
          lineArray.push(curLineStr)
        })
        const csvStr = lineArray.join('\n')
        const file = {
          name: `${item.name}.csv`,
          content: csvStr,
        }
        fileArray.push(file)
      })
      downloadZip(fileArray, `${fileName}.zip`, 'text/plain')
    },
    // 获取csv字符串
    getPcCsvStr(pcName: string) {
      let downloadPoints: any = []
      scenePcs.forEach((curr) => {
        if (curr.name === pcName) {
          const points = curr._rawProto.data
          downloadPoints = downloadPoints.concat(points)
        }
      })
      const lineArray = ['x,y,z,i']
      downloadPoints.forEach((item: any) => {
        const curLineStr = `${item.x.toFixed(3)},${item.y.toFixed(3)},${item.z.toFixed(
          3
        )},${item.i.toFixed(3)}`
        lineArray.push(curLineStr)
      })
      return lineArray.join('\n')
    },
    // 导出快速配准的计算结果
    exportFastAlignResult(fileType: string, tfType: string, fileName: string) {
      const alResults = this.alignResult(tfType)
      alResults.tfs = alResults.tfs.filter((item) => {
        return item.name === this.quickAlignSourceName || item.name === this.quickAlignTargetName
      })
      if (fileType === 'json') {
        // 下载 json 数据格式
        downloadFile(JSON.stringify(alResults, null, 2), `${fileName}.json`, 'text/plain')
      } else if (fileType === 'csv') {
        const csvFiles: any = []
        alResults.tfs.forEach((item: any) => {
          const file = {
            name: '',
            content: '',
          }
          file.name = item.name + '.csv'
          const lineArray: any = []
          item.matrix4.forEach((item1: any) => {
            lineArray.push(item1.join(','))
          })
          file.content = lineArray.join('\n')
          csvFiles.push(file)
        })

        downloadZip(csvFiles, `${fileName}.zip`, 'text/plain')
      }
    },
    // 目标板标定-设置当前点云的地面点
    setCurPcTargetCaliGroundPoints(newSet: any) {
      this.targetBoardCaliGroundSelectPointsIdx = newSet
    },
    // 目标板标定-设置点云标定参数
    setPcCali(payload: any, sourceName: string) {
      // pointCloudStore.setCurPointIdex(sourceName);
      // if (!pointCloudStore.curPointCloud) return;
      const findItem = scenePcs.find((item) => item.name === this.targetBoardSourceName)
      if (!findItem) return
      // 如果指定了角度的单位, 需要根据单位类型进行转换
      let roll: number
      let pitch: number
      let yaw: number
      if (payload.angularUnit && payload.angularUnit.toLowerCase() === 'radian') {
        roll = (payload.calibration.roll * 180) / Math.PI
        pitch = (payload.calibration.pitch * 180) / Math.PI
        yaw = (payload.calibration.yaw * 180) / Math.PI
      } else {
        roll = payload.calibration.roll
        pitch = payload.calibration.pitch
        yaw = payload.calibration.yaw
      }
      lidarStore.getCurPointIndex(sourceName)
      const tfParams = {
        x: payload?.calibration?.x || 0.0,
        y: payload?.calibration?.y || 0.0,
        z: payload?.calibration?.z || 0.0,
        roll: roll,
        pitch: pitch,
        yaw: yaw,
      }
      lidarStore.changePcProps('tf', tfParams)
      // 更新
      lidarStore.sourceTable.map((item) => {
        if (item.name === sourceName) {
          item.tf.roll = roll
          item.tf.pitch = pitch
          item.tf.yaw = yaw
          item.tf.x = payload?.calibration?.x || 0.0
          item.tf.y = payload?.calibration?.y || 0.0
          item.tf.z = payload?.calibration?.z || 0.0
        }
      })
    },
    // 目标板绘制-目标板标点的地面点区域
    drawTargetCaliGroud() {
      pcSelector?.clearSelection()
      try {
        const fittedGround = fittingGround(
          this.targetBoardCaliGroundSelectPointsIdx,
          this.targetCaliGrounIsDown
        )
        this.targetCaliFittedGround = fittedGround
        setFittedGround(fittedGround)
        // // 更新图像
        this.setPcCali(
          {
            name: this.targetBoardSourceName,
            calibration: {
              z: fittedGround.caliZ,
              roll: (fittedGround.euler.x * 180) / Math.PI,
              pitch: (fittedGround.euler.y * 180) / Math.PI,
              yaw: (fittedGround.euler.z * 180) / Math.PI,
            },
          },
          this.targetBoardSourceName
        )
        const errMean = (fittedGround.errorMean * 100).toFixed(2)
        if (Number(errMean) > 10) {
          ElMessage.warning(`Update roll, pitch, z succeed. Error mean is ${errMean} cm.`)
        } else {
          ElMessage.success(`Update roll, pitch, z succeed. Error mean is ${errMean} cm.`)
          return {
            status: 200,
            errMean,
          }
        }
      } catch (e) {
        ElMessage.error('Fitting ground failed, please check the selection.')
        return {
          status: 500,
        }
      }
    },
    // 目标板标定-设置地面点区域
    setTargetBoardCaliGroud(isDown: boolean) {
      this.targetCaliGrounIsDown = isDown
      const params: any = pcSelector?.selIdx
      this.targetBoardCaliGroundSelectPointsIdx = params
      const selSet = getSelectData(params, this.targetBoardSourceName)
      this.setCurPcTargetCaliGroundPoints(selSet)
      pcSelector?.clearSelection()
      // 绘制目标板标定的-地面点
      return this.drawTargetCaliGroud()
    },
    clearTargetBoardCaliGroud() {
      // 清除
      clearPlane()
    },
    // 目标板-目标检测
    /**
     * 设置当前点云 target 参数
     * @param {any} state 当前 state.
     * @param {Object} payload 参数.
     * @param {string} payload.name target 名称.
     * @param {Number} payload.sideIdx 面的编号
     * @param {Set} payload.newSet 需要设置的点索引集合.
     */
    setCurPcTargetParam(payload: any) {
      payload.name == 'target1' ? (this.tarBoardTarget1[payload.sideIdx] = payload.newSet) : ''
      payload.name == 'target2' ? (this.tarBoardTarget2[payload.sideIdx] = payload.newSet) : ''
    },
    setCurPcSelParam(payload: any) {
      payload.name == 'target1' ? (this.tarBoardTarget1Sel[payload.sideIdx] = payload.newSet) : ''
      payload.name == 'target2' ? (this.tarBoardTarget2Sel[payload.sideIdx] = payload.newSet) : ''
    },
    // 目标板标定方法-设置标定物体参数
    setCaliTargetTable(name: string, sideNum: number, label: string, value: any, updated: boolean) {
      this.caliTargetTable.forEach((item: any) => {
        if (item.name === name && item.sideNum === sideNum) {
          item[label] = value
        }
      })
      if (label === 'pointsState') {
        if (updated) {
          const params: any = pcSelector?.selIdx
          this.setCurPcSelParam({
            name: name,
            sideIdx: sideNum - 1,
            newSet: params,
          })
          const selSet = getSelectData(params, this.targetBoardSourceName)

          this.setCurPcTargetParam({
            name: name,
            sideIdx: sideNum - 1,
            newSet: selSet,
          })
          // 从用户体验上将选区重置.
          pcSelector?.clearSelection()
        } else {
          pcSelector?.clearSelection()
          this.setCurPcTargetParam({
            name: name,
            sideIdx: sideNum - 1,
            newSet: new Set(),
          })
        }
      } else if (label === 'visible') {
        const param: any =
          name == 'target1' ? this.tarBoardTarget1[sideNum - 1] : this.tarBoardTarget2[sideNum - 1]
        const param2: any =
          name == 'target1'
            ? this.tarBoardTarget1Sel[sideNum - 1]
            : this.tarBoardTarget2Sel[sideNum - 1]
        groundSideHind(param, this.targetBoardSourceName, value, param2)
      }
      // if (updated) {
      //   //设置选择的边
      //   if (label == "pointsState") {
      //     const params: any = pcSelector?.selIdx;
      //     this.setCurPcSelParam({
      //       name: name,
      //       sideIdx: sideNum - 1,
      //       newSet: params,
      //     });
      //     const selSet = getSelectData(params, this.targetBoardSourceName);

      //     this.setCurPcTargetParam({
      //       name: name,
      //       sideIdx: sideNum - 1,
      //       newSet: selSet,
      //     });
      //     // 从用户体验上将选区重置.
      //     pcSelector?.clearSelection();
      //   }
      //   else {
      //     // 取消 side 设定的 points
      //     this.setCurPcTargetParam({
      //       name: name,
      //       sideIdx: sideNum - 1,
      //       newSet: new Set(),
      //     });
      //   }
      // } else {
      //   //设置可见度
      //   if (label == "visible") {
      //     const param: any =
      //       name == "target1"
      //         ? this.tarBoardTarget1[sideNum - 1]
      //         : this.tarBoardTarget2[sideNum - 1];
      //     const param2: any =
      //       name == "target1"
      //         ? this.tarBoardTarget1Sel[sideNum - 1]
      //         : this.tarBoardTarget2Sel[sideNum - 1];
      //     groundSideHind(param, this.targetBoardSourceName, value, param2);
      //   }
      // }
    },
    // 目标板标定方法计算
    targetBoardCaliCalculate() {
      try {
        const fittedTarget = fittingTarget(
          this.tarBoardTarget1[0],
          this.tarBoardTarget1[1],
          [this.caliTargetTable[0].x, this.caliTargetTable[0].y],
          this.tarBoardTarget2[0],
          this.tarBoardTarget2[1],
          [this.caliTargetTable[2].x, this.caliTargetTable[2].y],
          this.targetCaliFittedGround
        )
        setSceneFittedTarget(fittedTarget)
        this.setPcCali(
          {
            name: this.targetBoardSourceName,
            calibration: {
              x: fittedTarget.caliXyz[0],
              y: fittedTarget.caliXyz[1],
              z: fittedTarget.caliXyz[2],
              roll: (fittedTarget.euler.x * 180) / Math.PI,
              pitch: (fittedTarget.euler.y * 180) / Math.PI,
              yaw: (fittedTarget.euler.z * 180) / Math.PI,
            },
          },
          this.targetBoardSourceName
        )
        const errMean1 = (fittedTarget.side11.errorMean * 100).toFixed(2)
        const errMean2 = (fittedTarget.side12.errorMean * 100).toFixed(2)
        const errMean3 = (fittedTarget.side21.errorMean * 100).toFixed(2)
        const errMean4 = (fittedTarget.side22.errorMean * 100).toFixed(2)
        if (Number(errMean1) > 10 || Number(errMean2) > 10) {
          ElMessage.warning(
            `Update x, y, yaw succeed. Plane fitting error mean is [${errMean1}, ${errMean2}, ${errMean3}, ${errMean4}] cm.`
          )
        } else {
          ElMessage.success(
            `Update x, y, yaw succeed. Plane fitting error mean is [${errMean1}, ${errMean2}, ${errMean3}, ${errMean4}] cm.`
          )
        }
        return {
          status: 200,
          data: {
            // groundError: this.targetCaliFittedGround.errMean,
            target1Error: [fittedTarget.side11.errorMean, fittedTarget.side12.errorMean],
            target2Error: [fittedTarget.side21.errorMean, fittedTarget.side22.errorMean],
          },
        }
      } catch (error) {
        console.log('error', error)
        ElMessage.error('Fitting target failed, please check the setted points.')
        return {
          status: 500,
        }
        // throw error;
      }
    },
    // 目标板标定-复位计算
    resetTargetBoardCaliCurPcError() {
      resetTarget()
      // target 1
      this.tarBoardTarget1 = [new Set(), new Set()]
      // target 2
      this.tarBoardTarget2 = [new Set(), new Set()]
      //测试存放点位置
      this.tarBoardTarget1Sel = [new Set(), new Set()]
      // target 2
      this.tarBoardTarget2Sel = [new Set(), new Set()]
      this.caliTargetTable.forEach((item) => {
        item.pointsState = false
        item.visible = false
      })
    },
    // 目标板标定-设置目标板显示和隐藏
    toggleTargetCaliPlaneVisible(visible: boolean) {
      togglePlaneVisible(visible)
    },
  },
})

// Need to be used outside the setup
export function useLidarAlignAndCaliStoreWithout() {
  return useLidarAlignAndCaliStore(store)
}
