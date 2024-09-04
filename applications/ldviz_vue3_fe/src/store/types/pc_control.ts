export interface PcControl {
  wsConnected: boolean
  dataSourceError: boolean
  ip: string
  port: string | number
  isRealTime: boolean
  filePath: string
  fileOpened: boolean
  realTimeSource: realTimeSource[]
  selectDeviceValue: string
  dataType: string
  dataConnected: boolean
  curPanelTab: string
  selMode: string
  azimuthal: number | null
  polar: number | null
  checkerboard: boolean
  videoShow: boolean
  videoUrl: string
  fusionVideoName: string
  pictureShow: boolean
  pictureSrc: string
  pictureName: string
}

export interface realTimeSource {
  value: string
  label: string
  checked: boolean
}
