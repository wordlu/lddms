export interface AlignAndCaliControlType {
  // 快速配准 目标
  quickAlignTargetName: string
  // 快速配准 源
  quickAlignSourceName: string
  // 快速配准的结果
  quickAlignResult: QuickAlignReqDataType
  // 标定&配准 高级选项
  advancedOpts: any
  // 目标板标定 源
  targetBoardSourceName: string
  // 目标板标定 地面点的点云set
  targetBoardCaliGroundSelectPointsIdx: any
  // 目标板标定 - 地面点是否向下安装
  targetCaliGrounIsDown: boolean
  // 目标板标定- 拟合后的地平面参数
  targetCaliFittedGround: any
  // 目标板标定 - 目标板数组
  caliTargetTable: realTimeSource[]
  // target 1
  tarBoardTarget1: Array<any>
  // target 2
  tarBoardTarget2: Array<any>
  //测试存放点位置
  tarBoardTarget1Sel: Array<any>
  // target 2
  tarBoardTarget2Sel: Array<any>
}
export interface realTimeSource {
  name: string
  x?: number
  y?: number
  sideNum: number
  pointsState: boolean
  pointsStateNeedUpdate: boolean
  visible: boolean
  visibleNeedUpdated: boolean
}
// export interface QuickAlignReqType{
//     dest_info
// }
export interface defaultTf {
  x: number
  y: number
  z: number
  roll: number
  pitch: number
  yaw: number
}
export interface QuickAlignReqDataType {
  error: Array<number>
  matrix4: Array<Array<number>>
  name: string
  tfResult: defaultTf
}
export interface QuickAlignResType {
  data: QuickAlignReqDataType
  status: number
  msg?: string
}
