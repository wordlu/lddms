import { defineStore } from 'pinia'
import { store } from '@/store'
import { MediaBaseURL } from '@/api_v1/camera_source'
import {
  setScenePcDataByProto,
  removeScenePcData,
  deleteCurChessBoard,
  createChessBoardObject,
  showCurChessBoardVisible,
  changeScenePc,
  setAllPcDataNotVisible,
  setAllPlaneDataNotVisible,
  removeAllChessBoard,
  removeAllPc,
  getCurPcProtoData,
  // setCameraPos,
  // setCameraUp,
} from '@/basic_data/point_cloud'

import {
  createParamsPlane,
  loadSomeModel,
  paramLoadModel,
  removeAllParamsLoadModel,
  removeLoadModel,
  // removeParamsLoadModel,
  removeParamsPlane,
  // 棋盘格集合列表
  createChessBoardGroupList,
  addCBToCurCBGroup,
  deleteCurCBGroup,
  clearCBGroupList,
  removeCBFromCurCBGroup,
  highLightCBToCurCBGroup,
  setCBVisInCurCBGroup,
} from '@/basic_data/chess_board'

import {
  createModelGroupList,
  addCBToCurCMGroup,
  setCBVisInCurCMGroup,
  deleteCurCMGroup,
  removeCBFromCurCMGroup,
  clearCMGroupList,
  highLightCMToCurCBGroup,
} from '@/basic_data/camera_model'

import type { CameraModuleStoreType, caliTableItemType } from '@/store/types/camera_module_control'
import type {
  MatResResultType,
  MatResResultErrorType,
  MatResTransformType,
} from '@/components/camera_cali/@types'
import { matrix4ToTf } from '@/utils/threeControl'
import { transNumArrToPointArr } from '@/utils'
import { clearPlane, resetTarget } from '@/basic_data/scene_data'
// 图例
import * as echarts from 'echarts/core'
import { GridComponent, GridComponentOption } from 'echarts/components'
import { BarChart } from 'echarts/charts'
import { CanvasRenderer } from 'echarts/renderers'
import { Matrix4 } from 'three'

echarts.use([GridComponent, BarChart, CanvasRenderer])

type EChartsOption = echarts.ComposeOption<GridComponentOption>
//
export const useCameraModuleStore = defineStore('CameraModuleStore', {
  state: (): CameraModuleStoreType => ({
    activeTabPath: 'params',
    // 参数配置Tab页禁用状态
    paramsTabDisabled: false,
    // 标定原始数据Tab页禁用状态
    caliDataTabDisabled: true,
    // 标定结果Tab页禁用状态
    caliResultTabDisabled: true,
    //
    intrinsicModelDisplay: true,
    // 标定数据集合
    caliTable: [],
    // 图像
    imgSrc: '',
    gridParam: {
      // 行数
      rowNum: 7,
      // 列数
      colNum: 5,
      // 网格长宽(cm)
      gridLength: 14,
      //
    },
    cameraType: 'pinhole',
    intrinsicResChart: null,
    intrinsicMatrix: [new Array(3).fill(0), new Array(3).fill(0), new Array(3).fill(0)],
    // 畸变矩阵
    distortionMatrix: new Array(8).fill(0),
    intrinsicRms: 0,
    // 标识
    pageSign: 1,
    // 外参计算误差
    extrinsicCalError: 0,
    // 外参矩阵
    extrinsicMatrix: [
      new Array(4).fill(0),
      new Array(4).fill(0),
      new Array(4).fill(0),
      new Array(4).fill(0),
    ],
    // 数据映射原始点云数组
    MapDataOriPcPoints: [],
    mapDataOriImgSrc: '',
    mapDataOriPostSrc: '',
    mapDataOriImgId: 0,
    pointPixel: 1,
    // 降采样
    sampleVal: 100,
    useResamplePcPoints: [],
    mappingDataOptConfig: {},
  }),
  actions: {
    createInsChessBoardGroupList() {
      createChessBoardGroupList('intrinsic')
      createModelGroupList('intrinsic')
    },

    destroyInsChessBoardGroupList() {
      deleteCurCBGroup('intrinsic')
      deleteCurCMGroup('intrinsic')
    },
    setIntrinsicResChart(val: HTMLDivElement) {
      this.intrinsicResChart = echarts.init(val)
    },
    checkInsResultStatus() {
      // if(this.)
      const len = this.caliTable.filter((item) => item.enabled && item.hasGrid).length
      if (len > 0) {
        this.caliResultTabDisabled = false
      } else {
        this.caliResultTabDisabled = true
      }
    },
    //
    handleChangeModelDisplay(val: boolean) {
      if (val !== this.intrinsicModelDisplay) {
        if (val) {
          // 销毁所有姿态相机模型
          // removeAllParamsLoadModel()
          // 销毁处于(0,0,0)的平面
          removeParamsPlane()
          // 创建处于(0,0,0)的相机模型
          loadSomeModel()
          // 创建所有姿态棋盘格
          setCBVisInCurCBGroup(2, 'intrinsic', undefined, true)
          setCBVisInCurCMGroup(2, 'intrinsic', undefined, false)
          // this.updateIntrinsicChessBoard()
        } else {
          // 首先销毁所有棋盘格
          // removeAllChessBoard()
          // 销毁处于(0,0,0)的相机
          removeLoadModel()
          // 创建处于(0,0,0)的平面
          createParamsPlane(
            this.gridParam.colNum / 10,
            this.gridParam.rowNum / 10,
            this.gridParam.gridLength / 100
          )
          setCBVisInCurCMGroup(2, 'intrinsic', undefined, true)
          setCBVisInCurCBGroup(2, 'intrinsic', undefined, false)
          // this.updateIntrinsicCameras()
        }
        this.intrinsicModelDisplay = val
      }
    },
    //
    updateIntrinsicChessBoard() {
      const items = this.caliTable.filter((item) => item.enabled && item.hasGrid)
      items.forEach((boardItem) => {
        const { threeMat4, id } = boardItem
        const itemName = `intrinsic${id}`
        const TextDisplayParams = {
          textShow: true,
          textHeight: 0.03,
          textColor: '#ff0',
          textLabel: `id:${id}`,
        }
        createChessBoardObject(
          itemName,
          this.gridParam,
          undefined,
          threeMat4,
          TextDisplayParams,
          true
        )
      })
    },
    //
    updateIntrinsicCameras() {
      const items = this.caliTable.filter((item) => item.enabled && item.hasGrid)
      items.forEach((boardItem) => {
        const { id, transposeMat4 } = boardItem

        const itemName = `intrinsic${id}`
        // const matrix4Rest = matrix4ToTf(transposeArr)
        paramLoadModel(itemName, undefined, transposeMat4)
        // const TextDisplayParams = {
        //   textShow: true,
        //   textHeight: 0.03,
        //   textColor: '#ff0',
        //   textLabel: `id:${id}`,
        // }
        // createChessBoardObject(itemName, this.gridParam, matrix4Rest, TextDisplayParams)
      })
    },
    //
    updateIntrinsicResChart() {
      if (this.intrinsicResChart === null) return
      const seriesItem = {} as any
      const seriedData = this.caliTable.filter((item) => item.enabled && item.hasGrid)
      seriesItem.type = 'bar'
      seriesItem.data = seriedData.map((item) => item.imgErr)

      // series.push(seriesItem)
      const option: EChartsOption = {
        xAxis: {
          type: 'category',
          data: seriedData.map((item) => item.id),
        },
        yAxis: {
          type: 'value',
        },
        series: [
          {
            ...seriesItem,
          },
        ],
      }
      option && this.intrinsicResChart.setOption(option, true)
    },
    // 设置参数配置Tab页禁用状态
    setParamsTabDisabled(status: boolean) {
      this.paramsTabDisabled = status
    },
    // 设置标定原始数据Tab页禁用状态
    setCaliDataTabDisabled(status: boolean) {
      this.caliDataTabDisabled = status
    },
    // 设置标定结果Tab页禁用状态
    setCaliResultTabDisabled(status: boolean) {
      this.caliResultTabDisabled = status
    },
    // 插入标定表格数据
    updateTableItem(item: caliTableItemType) {
      this.caliTable.push(item)
    },
    // 路由变化
    updateByRoutesChange() {
      clearCBGroupList()
      clearCMGroupList()
      removeLoadModel()
      removeAllChessBoard()
      removeAllParamsLoadModel()
      // 销毁处于(0,0,0)的平面
      removeParamsPlane()
      removeAllPc()
      clearPlane()
      resetTarget()

      // setCameraUp(0,0,1)
      // setCameraPos(0, 0, 30)
      // setCameraView(0,0,0)

      this.imgSrc = ''
      this.caliTable = []
      this.MapDataOriPcPoints = []
      this.mapDataOriImgSrc = ''
      this.mapDataOriPostSrc = ''
      this.mapDataOriImgId = 0
      this.pointPixel = 1
      // 降采样
      this.sampleVal = 100
      this.useResamplePcPoints = []
      this.mappingDataOptConfig = {}
      // this.updateIntrinsicResChart()
      this.gridParam = {
        // 行数
        rowNum: 7,
        // 列数
        colNum: 5,
        // 网格长宽(cm)
        gridLength: 14,
      }
      this.cameraType = 'pinhole'
    },

    // 清空表格
    setTableEmpty() {
      clearCBGroupList()
      clearCMGroupList()
      removeLoadModel()
      removeAllChessBoard()
      removeAllParamsLoadModel()
      // 销毁处于(0,0,0)的平面
      removeParamsPlane()
      // setCameraPos(0, 0, 30)
      this.caliTable.length = 0
      this.imgSrc = ''
      this.intrinsicMatrix = [new Array(3).fill(0), new Array(3).fill(0), new Array(3).fill(0)]
      this.distortionMatrix = new Array(8).fill(0)
      // this.gridParam = {
      //   // 行数
      //   rowNum: 7,
      //   // 列数
      //   colNum: 5,
      //   // 网格长宽(cm)
      //   gridLength: 14,
      // }
      // this.updateIntrinsicResChart()
    },
    // 去除无效的数据
    removeAllInvalidItems() {
      this.caliTable = this.caliTable.filter((findItem) => {
        if (findItem.hasGrid) {
          return { ...findItem }
        } else {
          if (
            [findItem.orgImgUrl, findItem.postImgUrl, findItem.undistImgUrl].includes(this.imgSrc)
          ) {
            this.imgSrc = ''
          }
        }
      })
    },
    // 设置当前数据是否参与计算
    setCaliTableItemEnabled(status: boolean, itemId: number) {
      const findItem = this.caliTable.find((item) => (item.id = itemId))
      if (!findItem) return
      findItem.enabled = status
    },
    // 内参删除某组数据
    removeCaliTableItem(itemId: number) {
      const findItem = this.caliTable.find((item) => item.id === itemId)
      if (!findItem) return
      if ([findItem.orgImgUrl, findItem.postImgUrl, findItem.undistImgUrl].includes(this.imgSrc)) {
        this.imgSrc = ''
      }
      this.caliTable = this.caliTable.filter((item) => item.id !== itemId)
      const deleteName = `intrinsic${itemId}`
      // deleteCurChessBoard(deleteName)
      removeCBFromCurCBGroup(1, 'intrinsic', deleteName)
      removeCBFromCurCMGroup(1, 'intrinsic', deleteName)
      // removeParamsLoadModel(deleteName)
    },
    // 查看当前组的照片
    setViewPicture(imgSrc: string) {
      this.imgSrc = imgSrc
    },
    // 更新内参数据
    updateTableDataByIntrinsicCsvPoints(infos: MatResTransformType[]) {
      infos.forEach((item: MatResTransformType, idx) => {
        const { matrix4, id } = item
        const findItem = this.caliTable.find((item) => item.id === id)
        if (findItem) {
          const threeMat4 = new Matrix4().set(
            // @ts-expect-error
            ...matrix4[0],
            ...matrix4[1],
            ...matrix4[2],
            ...matrix4[3]
          )
          findItem.threeMat4 = threeMat4.clone()
          findItem.transposeMat4 = threeMat4.clone().invert()
          const itemName = `intrinsic${id}`

          const TextDisplayParams = {
            textShow: true,
            textHeight: 0.03,
            textColor: '#ff0',
            textLabel: `id:${item.id}`,
          }
          addCBToCurCBGroup(
            'intrinsic',
            itemName,
            this.gridParam.rowNum,
            this.gridParam.colNum,
            this.gridParam.gridLength / 100,
            undefined,
            threeMat4.clone(),
            TextDisplayParams,
            true,
            this.intrinsicModelDisplay
          )
          addCBToCurCMGroup('intrinsic', itemName, undefined, threeMat4.clone().invert()),
            this.intrinsicModelDisplay
        }
      })
    },
    // 高亮内参表格
    handleInsHighLight(id: number) {
      const itemName = `intrinsic${id}`
      // if (this.intrinsicModelDisplay) {
      highLightCBToCurCBGroup('intrinsic', itemName)
      // } else {
      highLightCMToCurCBGroup('intrinsic', itemName)
      // }
    },
    // 根据内参计算的轮询结果设置数据
    async updateIntrinsicCalcResult(result: MatResResultType) {
      // 移除所有棋盘格
      // removeAllChessBoard()
      removeCBFromCurCBGroup(2, 'intrinsic') // 移除内参棋盘格
      removeCBFromCurCMGroup(2, 'intrinsic') // 移除内参棋盘格
      removeAllParamsLoadModel()
      // 销毁处于(0,0,0)的平面
      removeParamsPlane()
      removeLoadModel()
      await loadSomeModel()
      this.intrinsicMatrix = result.intrinsic
      this.distortionMatrix = result.distortion
      this.updateTableDataByIntrinsicErrorData(result.errors)
      this.intrinsicRms = result?.err_rms || 0
      this.updateTableDataByIntrinsicCsvPoints(result.transform)
    },
    // 更新内参表格中的图像误差
    updateTableDataByIntrinsicErrorData(errors: MatResResultErrorType[]) {
      this.caliTable.forEach((item) => {
        const errorItem = errors.find((errorItem) => errorItem.id === item.id)
        if (errorItem) {
          // 更新图片误差
          item.imgErr = errorItem.err
        }
      })
    },
    // 外参 展示目标点云和棋盘格模型
    showCurPcData(itemName: string) {
      showCurChessBoardVisible(itemName, true)
      changeScenePc(itemName)
    },
    // 外参删除
    deleteCurData(item: caliTableItemType) {
      if (item.postImgUrl === this.imgSrc) {
        this.imgSrc = ''
      }
      // 清除点云
      removeScenePcData(item.itemName)
      // 清除棋盘格
      deleteCurChessBoard(item.itemName)
      // 更新表格
      this.caliTable = this.caliTable.filter((tableItem) => item.id !== tableItem.id)
    },

    // 更新外参计算结果
    updateExtrinsicResult(data: any) {
      this.extrinsicCalError = data.err
      this.extrinsicMatrix = data.extrinsicMat
    },
    // 更新外参表格数据
    updateExtrinsicTableItem(
      curDataRes: any,
      curImgRes: any,
      curPcRes: any,
      points: any,
      curDataName: string
    ) {
      // 捕获当前ID
      const { id } = curDataRes
      // 获取原始图像和标定图像和图像误差
      const { imgErr, orgImgUrl, postImgUrl } = curImgRes.data
      // 获取点云结果中
      const { matrix4, err: pcErr } = curPcRes.data
      //
      const matrix4Rest = matrix4ToTf(matrix4)

      //
      const itemName = `extrinsic-data-${id}`
      //
      this.caliTable.push({
        id,
        name: curDataName,
        hasGrid: true,
        orgImgUrl: `${MediaBaseURL}${orgImgUrl}`,
        postImgUrl: `${MediaBaseURL}${postImgUrl}`,
        enabled: true,
        url: '',
        pcErr,
        imgErr,
        itemName,
      })
      this.createExtrinsicData(itemName, matrix4Rest, points)
    },
    // 创建棋盘格和点云数据
    createExtrinsicData(itemName: string, matrix4Rest: any, points: any) {
      // 创建棋盘格
      createChessBoardObject(itemName, this.gridParam, matrix4Rest)
      // 创建点云
      const list = {
        name: itemName,
        visible: true,
        minColorPropVal: 0,
        maxColorPropVal: 1000,
        // isFixColor: false,
        colorProp: 'x',
      }
      setScenePcDataByProto({
        ...list,
        data: points,
        fields: 'x,y,z,intensity',
      })
      setAllPcDataNotVisible()
      setAllPlaneDataNotVisible()
    },
    // 重置外参结果
    removeExtrinsicData() {
      this.caliTable.length = 0
      this.imgSrc = ''
      this.extrinsicCalError = 0
      this.distortionMatrix = [0, 0, 0, 0, 0, 0, 0, 0]
      this.intrinsicMatrix = [new Array(3).fill(0), new Array(3).fill(0), new Array(3).fill(0)]
      this.extrinsicMatrix = [
        new Array(4).fill(0),
        new Array(4).fill(0),
        new Array(4).fill(0),
        new Array(4).fill(0),
      ]
      removeAllPc()
      removeAllChessBoard()
    },
    // 数据映射
    // 数据映射设置原始点云
    updateMapDataOriPc(points: any[]) {
      this.MapDataOriPcPoints = points
      const list = {
        name: 'lidar_camera_data_before_map',
        visible: true,
        minColorPropVal: 0,
        maxColorPropVal: 1000,
        // isFixColor: false,
        colorProp: 'x',
      }
      setScenePcDataByProto({
        ...list,
        data: points,
        fields: 'x,y,z,intensity',
      })
    },
    dynamicUpdateOriPc() {
      const list = {
        name: 'lidar_camera_data_before_map',
        visible: true,
        minColorPropVal: 0,
        maxColorPropVal: 1000,
        // isFixColor: false,
        colorProp: 'x',
      }
      setScenePcDataByProto({
        ...list,
        data: this.MapDataOriPcPoints,
        fields: 'x,y,z,intensity',
      })
    },
    removeMappedPc() {
      removeScenePcData('lidar_camera_data_mapped')
    },
    clearMapDataOriPc() {
      this.MapDataOriPcPoints = []
      removeScenePcData('lidar_camera_data_before_map')
    },

    updateMappedData(mappedImg: string, pcColor: any[]) {
      this.mapDataOriPostSrc = mappedImg

      this.imgSrc = this.mapDataOriPostSrc
      const pcName = 'lidar_camera_data_mapped'
      const list = {
        name: pcName,
        visible: true,
        minColorPropVal: 0,
        maxColorPropVal: 1000,
        isFixColor: false,
        colorProp: 'z',
      }
      const originData = getCurPcProtoData('lidar_camera_data_before_map')
      const mapData = transNumArrToPointArr(pcColor, originData)
      setScenePcDataByProto({ ...list, data: mapData, fields: 'x,y,z' }, 'color')
      changeScenePc(pcName)
    },
    removeAllMapData() {
      this.MapDataOriPcPoints = []
      removeScenePcData('lidar_camera_data_before_map')
      removeScenePcData('lidar_camera_data_mapped')
      this.mapDataOriImgId = 0
      this.mapDataOriImgSrc = ''
      this.mapDataOriPostSrc = ''
      this.imgSrc = ''
      this.sampleVal = 100
      this.useResamplePcPoints = []
    },

    changeDataType(dataType: boolean) {
      if (dataType) {
        this.imgSrc = this.mapDataOriPostSrc
        changeScenePc('lidar_camera_data_mapped')
      } else {
        this.imgSrc = this.mapDataOriImgSrc
        changeScenePc('lidar_camera_data_before_map')
      }
    },
    dynamicRemoveAllMapData() {
      removeScenePcData('lidar_camera_data_mapped')
      // removeScenePcData('lidar_camera_data_before_map')
      this.mapDataOriImgId = 0
      this.mapDataOriImgSrc = ''
      this.mapDataOriPostSrc = ''
      this.imgSrc = ''
    },
    // handleSetResample() {},
    // handleUseResample() {},
  },
  getters: {
    // 返回表格的总体数量
    caliTableLen: (state) => {
      return state.caliTable.length
    },
    // 无效的数据
    invalidItemsLen: (state) => {
      return state.caliTable.filter((item) => !item.hasGrid).length
    },
    // 参与计算的数据
    calculatingItems: (state) => {
      return state.caliTable.filter((item) => item.hasGrid && item.enabled)
    },
    downloadResult: (state) => {
      return {
        intrinsic: state.intrinsicMatrix,
        distortion: state.distortionMatrix,
        cameraType: state.cameraType,
        gridParam: state.gridParam,
        errRms: state.intrinsicRms,
      }
    },
    downloadExtrinsicResult: (state) => {
      return {
        intrinsic: state.intrinsicMatrix,
        distortion: state.distortionMatrix,
        extrinsic: state.extrinsicMatrix,
        extrinsicErr: state.extrinsicCalError,
        gridParam: state.gridParam,
      }
    },
    downloadExtrinsicParams: (state) => {
      return {
        intrinsic: state.intrinsicMatrix,
        distortion: state.distortionMatrix,
        gridParam: state.gridParam,
      }
    },
    //
    getExtrinsicParams: (state) => {
      return {
        intrinsic: state.intrinsicMatrix,
        distortion: state.distortionMatrix,
        gridParam: {
          ...state.gridParam,
          gridLength: state.gridParam.gridLength / 100,
        },
      }
    },
    getDataMapParams: (state) => {
      return {
        intrinsic: state.intrinsicMatrix,
        distortion: state.distortionMatrix,
        extrinsic: state.extrinsicMatrix,
      }
    },
    getDynamicMapParams: (state) => {
      return {
        intrinsic: state.intrinsicMatrix,
        distortion: state.distortionMatrix,
      }
    },
    // 外参点云误差
    getExtrinsicPCErrMean: (state) => {
      if (state.pageSign === 2 && state.caliTable.length) {
        // return state.caliTable.reduce((summary, curData) => {
        //   return curData.pcErr + summary
        // }, 0)
        const newItems = state.caliTable.filter((item) => item.enabled && item.hasGrid)
        const sum = newItems.reduce((summary, curData) => {
          return curData.pcErr + summary
        }, 0)
        return sum / newItems.length
      }
      return 0
    },
    // 外参图像误差均值
    getExtrinsicImgErrMean: (state) => {
      if (state.pageSign === 2 && state.caliTable.length) {
        return state.caliTable.reduce((summary, curData) => {
          return curData.imgErr + summary
        }, 0)
      }
      return 0
    },
  },
})

export function useCameraModuleStoreWithout() {
  return useCameraModuleStore(store)
}
