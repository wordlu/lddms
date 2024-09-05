export interface FindPcChessboardDataType {
  // 棋盘格垂直放置
  checkerboard_is_placed_in_vertical: boolean
  // 降采样规格
  downsampling_size: number
  // 计算反射强度
  with_intensity_calculate: boolean
}

export interface CameraCaliAdvancedOptionsType {
  find_pc_chessboard: FindPcChessboardDataType
  find_img_chessboard: object
  get_extrinsic_mat: object
}

export interface CameraCaliAdvancedOptionsResType {
  status: number
  data?: CameraCaliAdvancedOptionsType
}

export interface UploadIntrinsicFileResType {
  status: number
  data: IntrinsicTableItemType
}

export interface MatResResultErrorType {
  id: number
  err: null | string
}

export type MatResTransformType = {
  id: number
  matrix4: Array<Array<number>>
}
export interface MatResResultType {
  distortion: number[]
  intrinsic: number[][]
  errors: MatResResultErrorType[]
  err_rms: number
  transform: MatResTransformType[]
}

export interface IntrinsicMatResType {
  status: number
  result: MatResResultType
  msg: string
}

export interface IntrinsicTableItemType {
  name: string
  id: number
  // 算法是否计算到棋盘格
  hasGrid: boolean
  // 原始图像
  orgImgUrl: string
  // 标定图像
  postImgUrl: string
  // 参与计算
  enabled: boolean
  // 路径
  url: string
  [key: string]: any
}

export interface ExcuteInstricionDataType {
  distortion: Array<number>
  intrinsic: Array<Array<number>>
  gridParam?: GridParamType
  extrinsic?: Array<Array<number>>
  [key: string]: any
}
export interface ExcuteJsonDataType {
  status: number
  data?: ExcuteInstricionDataType
}
export interface GridParamType {
  // 行数
  rowNum: number
  // 列数
  colNum: number
  // 网格长宽(cm)
  gridLength: number
}

export interface TfParamType {
  x: number
  y: number
  z: number
  pitch: number
  roll: number
  yaw: number
}

export interface LoadImgResDataType {
  name: string
  id: number
  hasGrid: boolean
  orgImgUrl: string
  postImgUrl: string
  enabled: boolean
  url: string
  [key: string]: any
}
/** 外参的 */
export interface CaliTableItemType {
  postImgUrl: string // 图片URL
  orgImgUrl: string // 图片URL
  imgErr: string
  pointCloudErr: string
  itemName: string
  uuid: string
  csvPcIndex: any // CSV点云的索引
  imgUploadStatus: number // 0 未上传，1，上传成功，2删除 3, 未提交
  csvUploadStatus: number // -1 未加载，0:未上传,1，上传成功，2删除 3, 未提交
  pcAreaPos: any
  pcTfParam: TfParamType
  pointsCsvContent: string // 点云集合 使用字符串进行保存
  [key: string]: any
}
