export interface DisplayParamsType {
  // 目标物
  boxColor: string
  opacity: number
  //
  wireLineColor: string
  wireLineWidth: number
  // 标签展示
  textHeight: number
  textColor: string
  // 箭头
  showArrow: boolean
  arrowColor: string
  // 运动轨迹曲线
  curveLineColor: any
  curveLineWidth: number
  curveLineLenLimit: number
  curveLineVisible: boolean
  // 展现方式
  playMethods: number
  // 文字展现方式 1:id ;2:type,3:速度
  textDisplayMethod: number[]
}

export interface PointType {
  x: number
  y: number
  z: number
}

export interface Curve3dObjType {
  id: number | string | null
  x: number
  y: number
  z: number
  dimX: number
  dimY: number
  dimZ: number
  quaX: number
  quaY: number
  quaZ: number
  quaW: number
  label: number | string | null
  velocity: number | string | null
}

export interface TargetItemType {
  id: any
  target: THREE.Object3D
}

export interface ModelLoadResType {
  status: number
  mesh?: THREE.Object3D | THREE.Mesh | THREE.Group
}
