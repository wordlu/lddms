// import { GridParamType } from "./cameraInParam_control"
import { ElMessage, type UploadFile } from 'element-plus'

export interface GridParamType {
  // 行数
  rowNum: number
  // 列数
  colNum: number
  // 网格长宽(cm)
  gridLength: number
}

export interface caliTableItemType {
  // 序列号
  id: number
  // 算法是否识别到棋盘格，这个非常关键，没有识别到棋盘格，无法进行统计计算
  hasGrid: boolean
  // 名称
  name: string
  // 原始图像
  orgImgUrl: string
  // 标定图像
  postImgUrl: string
  // 是否参与计算
  enabled: boolean
  // 路径？？
  url: string
  // 其他自定义内容
  [key: string]: any
}

// 由于相机内参，雷达标定到相机的外参，雷视融合验证的store整合到一起
export interface CameraModuleStoreType {
  // 当前活跃的tab
  activeTabPath: string
  // 参数配置Tab页禁用状态
  paramsTabDisabled: boolean
  //
  intrinsicModelDisplay: boolean
  // 标定原始数据Tab页禁用状态
  caliDataTabDisabled: boolean
  // 标定结果Tab页禁用状态
  caliResultTabDisabled: boolean
  // 标定数据集合
  caliTable: caliTableItemType[]
  // 图像
  imgSrc: string
  // 相机内参矩阵
  intrinsicMatrix: Array<Array<number>>
  //
  intrinsicResChart: any
  // 相机畸变矩阵
  distortionMatrix: Array<number>
  // 相机内参rms
  intrinsicRms: number
  // 棋盘格参数
  gridParam: GridParamType
  cameraType: string
  // 当前标识 1：内参 2：外参 3：映射
  pageSign: 1 | 2 | 3
  // 外参计算误差
  extrinsicCalError: number
  // 相机外参矩阵
  extrinsicMatrix: Array<Array<number>>
  // 数据映射原始点云
  MapDataOriPcPoints: Array<any>

  pointPixel: number
  //
  mapDataOriImgId: number
  mapDataOriImgSrc: string
  mapDataOriPostSrc: string
  // 降采样
  sampleVal: number
  useResamplePcPoints: Array<any>
  mappingDataOptConfig: any
}
