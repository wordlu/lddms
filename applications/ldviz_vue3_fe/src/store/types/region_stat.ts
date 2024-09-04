export interface RegionBoxType {
  x: number
  y: number
  z: number
  lx: number
  ly: number
  lz: number
  xMin: number
  xMax: number
  yMin: number
  yMax: number
  zMin: number
  zMax: number
}

export interface RegionBoxParamType extends RegionBoxType {
  name: string
  id: number | string
  visible: boolean
  statistics: boolean
  color: string
  isUpdata: boolean
  [key: string]: any
}

export interface StatResultType {
  start: boolean
  curFrameNum: number
  hasDataFrameNum: number
  noDataFrameNum: number
  pointsNumMean: number
  distXMean: number
  distYMean: number
  distZMean: number
  distIMean: number
  validFrameNum: number
  stdevX: number
  stdevXFrame: number
  accuracy: number
  precisionFrame: number
}
export interface RegionStatType {
  hResolution?: number // 水平角分辨率(horizontal angular resolution), 角度制
  vResolution?: number // 垂直角分辨率(vertical angular resolution), 角度制
  width?: number // 反射板宽(m)
  height?: number // 反射板高(m)
  distance?: number // 反射板距离(m)
  thresholdPct?: number // 点数阈值百分比(%)
  theoreticalVal?: number // 理论点数
  threshold?: number // 点数阈值
  maxFrameNum?: number // 最大帧数
  sceneRegionBoxList: RegionBoxParamType[] // 保存统计矩形的参数
  statResult?: StatResultType
}
