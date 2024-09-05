import { set } from 'lodash-es'
export interface LidarTableItemType {
  // 名称
  name: string
  // id
  id: number
  // 可见性
  visible: boolean
  // tf参数
  tf: TfParamType
  // 颜色
  color: any
  //
  tfParent: string
  //
  clearTf?: boolean
  //
  [key: string]: any
}

export interface TfParamType {
  x: number
  y: number
  z: number
  roll: number
  yaw: number
  pitch: number
}

export interface advancedOptsType {
  planeExtractThreshold: number
  groundExtractThreshold: number
  groundRemoval: boolean
  groundRemovalThreshold: number
  targetHeight: number
  targetUpperBoundThreshold: number
  yawReverse: boolean
  normalScale: number
  minimalPointsNumber: number
  globalAlign: boolean
  globalAlignThreshold: number
  srcVoxelSize: number
  distVoxelSize: number
}

export interface groundType {
  // 地面点设置状态
  groundPointsState: boolean
  // 目标设置状态
  targetState: boolean
  // 地面点显示状态
  groundPointsVisState: boolean
  // 地面点索引
  groundIdx: any
  // 地面点拟合结果
  groundRes: { [key: string]: any }
  // 目标点
  target: Array<any>
}

export interface lidarModuleControlType {
  sourceTable: LidarTableItemType[]
  preSourceName: string
  preSampleVal: number
  originPc: any[]
  //重采样点云data
  resampledPc: any[]
  voxelSize: number
  originPcProp: originPropType
  cutShapeDistance: number
  cutShapeIterations: number
  cuttingPoints: any[]
  // cuttingShapeTf:defaultTf
  cutShapeIndices: any[]
  // cutShapeIndiceSet: Set<any>
  useResampleDisabled: boolean
}
export interface defaultTf {
  x: number
  y: number
  z: number
  roll: number
  pitch: number
  yaw: number
}
export interface originPropType {
  colorProp: string
  color: any
  tf: defaultTf
  name: string
  pcVoxels: any[]
}
export interface modelFormType {
  name: string
  color: string
  colorProp: string
}
