export interface PointCloudType {
  curPointIdx: number
  updateSelectPoints: number
  selPointsInfo: Array<InfoType>
  averageDistance: number | string
  averageIntensity: number
  average: Array<{ key: string; value: number | string }>
  selAabbInfo: Array<{ key: string; value: string }>
}

interface InfoType {
  prop: string
  value: number | string
}
