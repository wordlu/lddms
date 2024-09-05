export interface FindPcChessboardDataType {
  checkerboardIsPlacedInVertical: boolean
  downsamplingSize: number
  withIntensityCalculate: boolean
}

export interface CameraCaliAdvancedOptionsType {
  findPcChessboard: FindPcChessboardDataType
  findImgChessboard: object
  getExtrinsicMat: object
}
