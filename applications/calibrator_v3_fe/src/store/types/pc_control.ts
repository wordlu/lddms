export interface PcControl {
  curPanelTab: string
  selMode: string
  azimuthal: number | null
  polar: number | null
  checkerboard: boolean
  divHelperEnabled: boolean
}

export interface realTimeSource {
  value: string
  label: string
  checked: boolean
}
