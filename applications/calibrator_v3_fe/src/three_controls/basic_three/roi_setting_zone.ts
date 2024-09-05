import * as THREE from 'three'
import { TransformControls } from 'three/examples/jsm/controls/TransformControls'
import { convexHull, Point as v2Point, sort2DPoints } from '@/utils/algo'
import { camera, renderer, controls } from '@/basic_data/scene_data'
import emitt from '@/utils/eventBus'

export interface VizConfigType {
  zoneColor: string
  zoneOpc: number
  dotRadius: number
  dotColor: string
  dotOpc: number
}

export class RoiArea extends THREE.Object3D {
  // 当前ROI区域的ID
  roiAreaId: string
  // 当前ROI区域的名称
  roiAreaName: string
  _roiIncluded: boolean
  // group实例
  roiGroup: THREE.Group
  // N边形网格
  roiZoneMesh: THREE.Mesh
  // N边形几何体
  roiGeometry: THREE.BufferGeometry
  // 当前ROI区域展示颜色
  _roiAreaColor: string
  // 当前ROI区域透明度
  _roiAreaOpc: number
  // 被选中的
  dotUUID: string
  /**
   * N边形中当前顶点的最新位置
   * 如四边形[[x1,y1,0],[x2,y2,0],[x3,y3,0],[x4,y4,0]]
   * */
  _roiDotsPosArr: Array<v2Point>
  _conventHullRes: Array<any>

  /***
   * N边形中顶点的网格实例数组
   * 存储成数组，方便扩展将来 （n》=4）边形
   */
  _roiDotsMeshArr: Array<THREE.Mesh>
  // 顶点颜色
  _roiDotColor: string
  // 顶点透明度
  _roiDotOpc: number
  // 顶点半径
  _roiDotRadius: number
  // 相机
  _roiCamera: any
  // 渲染器
  _roiRenderer: any
  // 射线
  _roiRayCaster: THREE.Raycaster
  // 是否创建位置控制器
  hasCreatedTransformControl: boolean
  // 位置控制器
  _rotTransFomrControl: undefined | TransformControls
  _dotReady: boolean // 记录点击出现transformControl是否可用，在多边形初次创建完成时不可用
  // 射线回调函数
  _rayCasterClick: (event: MouseEvent) => void
  // 控制器鼠标点击回调函数
  _transFormControlMouseDown: (event: THREE.Event) => void
  // 控制器鼠标移出回调函数
  _transFormControlMouseUp: (event: THREE.Event) => void

  constructor(
    roiId: string,
    roiName: string,
    oriPosArr: Array<v2Point>,
    vizConfig?: VizConfigType
  ) {
    super()
    this._roiRenderer = renderer
    this._roiCamera = camera
    this._roiRayCaster = new THREE.Raycaster()
    this.roiAreaId = roiId
    this.roiAreaName = roiName
    this._roiIncluded = true
    this.dotUUID = ''
    this._rotTransFomrControl = new TransformControls(this._roiCamera, this._roiRenderer.domElement)
    // 获取下材质颜色等属性
    this._roiAreaColor = vizConfig === undefined ? '#ff0000' : vizConfig.zoneColor
    // 当前ROI区域透明度
    this._roiAreaOpc = vizConfig === undefined ? 0.3 : vizConfig.zoneOpc
    //
    this._roiDotColor = vizConfig === undefined ? '#ff0000' : vizConfig.dotColor
    // 顶点透明度
    this._roiDotOpc = vizConfig === undefined ? 0.3 : vizConfig.dotOpc
    // 顶点半径
    this._roiDotRadius = vizConfig === undefined ? 0.1 : vizConfig.dotRadius
    // 记录内点算法
    this._conventHullRes = []
    this._roiDotsPosArr = []
    // 四个顶点的网格
    this._roiDotsMeshArr = []
    /**
     * 首先更新下四个顶点的位置
     */
    this.updatePosArr(oriPosArr)
    /**
     * 1, 声明group
     * 2, 生成四边形的buffer 并创建四边形的几何体, 创建N边形的网格实例
     * 3, 创建顶点的网格
     * 4, 更新四边形的buffer
     * */
    this.roiGroup = new THREE.Group()
    this.createZone()
    this.createVertices()
    // this.updateZoneBufAtr()
    this.add(this.roiGroup)

    this._rayCasterClick = (event: MouseEvent) => this.handleRayCasterClick(event)

    // 设置控制器的点击事件
    this._transFormControlMouseDown = (event: THREE.Event) =>
      this.handleTransFormControlMouseDown(event)
    // 设置控制器的抬手事件
    this._transFormControlMouseUp = (event: THREE.Event) =>
      this.handleTransFormControlMouseUp(event)

    this._roiRenderer.domElement.addEventListener('click', this._rayCasterClick)
    this._rotTransFomrControl.addEventListener('mouseDown', this._transFormControlMouseDown)
    this._rotTransFomrControl.addEventListener('mouseUp', this._transFormControlMouseUp)
  }
  // 更新N边形顶点的二维坐标
  updatePosArr(oriData: v2Point[]) {
    // this._conventHullRes = convexHull(oriData)
    // if (this._conventHullRes.length === 4) {
    //   // this._roiDotsPosArr = convexHull(oriData)
    //   this._roiDotsPosArr = oriData
    // } else {
    // this._roiDotsPosArr = sort2DPoints(oriData)
    // this._conventHullRes = sort2DPoints(oriData)
    // }

    this._conventHullRes = oriData
    this._roiDotsPosArr = oriData
  }
  // 创建N边形的
  // createZone() {
  //   // 不使用面的写法
  //   // const indices = this._conventHullRes.length === 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3]
  //   const indices = this.generatePolygonIndices(this._conventHullRes.length)
  //   const indexAttribute = new THREE.BufferAttribute(new Uint16Array(indices), 1)
  //   this.roiGeometry = new THREE.BufferGeometry()
  //   this.roiGeometry.setIndex(indexAttribute)
  //   const material = new THREE.MeshBasicMaterial({
  //     color: this._roiAreaColor,
  //     opacity: this._roiAreaOpc,
  //     side: THREE.DoubleSide,
  //     transparent: true,
  //   })
  //   this.roiZoneMesh = new THREE.Mesh(this.roiGeometry, material)
  //   this.roiGroup.add(this.roiZoneMesh)
  // }

  createZone() {
    // const indices = this._conventHullRes.length === 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3]
    const shape = new THREE.Shape(this._conventHullRes)
    this.roiGeometry = new THREE.ShapeGeometry(shape)
    const material = new THREE.MeshBasicMaterial({
      color: this._roiAreaColor,
      opacity: this._roiAreaOpc,
      side: THREE.DoubleSide,
      transparent: true,
    })
    this.roiZoneMesh = new THREE.Mesh(this.roiGeometry, material)
    this.roiGroup.add(this.roiZoneMesh)
  }

  // 根据多边形的边数生成需要面的索引
  generatePolygonIndices(n: number) {
    const indices = []
    for (let i = 1; i < n - 1; i++) {
      indices.push(0) // 共享点索引（通常是中心点）
      indices.push(i) // 当前边上的顶点索引
      indices.push(i + 1) // 下一个边上的顶点索引
    }
    return indices
  }
  // 创建顶点
  createVertices() {
    this._dotReady = false
    const dotGeometry: THREE.SphereGeometry = new THREE.SphereGeometry(this._roiDotRadius, 32, 16)
    const material: THREE.MeshBasicMaterial = new THREE.MeshBasicMaterial({
      color: this._roiDotColor,
      opacity: this._roiDotOpc,
      transparent: true,
    })
    for (let i = 0; i < this._roiDotsPosArr.length; i++) {
      const { x, y } = this._roiDotsPosArr[i]
      const newMesh = new THREE.Mesh(dotGeometry, material)
      newMesh.position.set(x, y, 0)
      newMesh.name = 'roi_zone_ball'
      this._roiDotsMeshArr.push(newMesh)
      this.roiGroup.add(newMesh)
    }
    setTimeout(() => {
      this._dotReady = true
    }, 1000)
  }

  updateRadius() {
    this._roiDotsMeshArr.forEach((item) => {
      item.geometry.dispose()
      item.geometry = new THREE.SphereGeometry(this._roiDotRadius, 32, 16)
    })
  }
  // 更新
  updateZoneBufAtr() {
    const result = [] as number[]
    this._roiDotsPosArr.forEach((item) => {
      result.push(item.x)
      result.push(item.y)
      result.push(0)
    })
    const positionAttribute = new THREE.BufferAttribute(new Float32Array(result), 3)
    this.roiZoneMesh.geometry.setAttribute('position', positionAttribute)
    this.roiZoneMesh.geometry.attributes.position.needsUpdate = true
  }

  handleRayCasterClick(event: MouseEvent) {
    if (!this._dotReady) return
    event.preventDefault()
    // 设置射线射出的位置
    const rect = this._roiRenderer.domElement.getBoundingClientRect()
    const x: number = ((event.clientX - rect.left) / rect.width) * 2 - 1
    const y: number = (-(event.clientY - rect.top) / rect.height) * 2 + 1
    this._roiRayCaster.setFromCamera(new THREE.Vector2(x, y), this._roiCamera)
    const intersects: THREE.Intersection<THREE.Object3D<THREE.Event>>[] =
      this._roiRayCaster.intersectObjects(this.roiGroup.children)
    if (intersects.length) {
      const interMesh = intersects[0]
      const verticeName = interMesh.object.name
      if (['roi_zone_ball'].includes(verticeName)) {
        this.dotUUID = interMesh.object.uuid
        this.updateTransformAttach(interMesh.object)
      }
    } else {
      this.updateTransformDetach()
    }
  }

  handleTransFormControlMouseDown(event: THREE.Event) {
    controls.enabled = false
  }

  updateZoneAndDots() {
    /***
     * 1, 捕获所有的顶点的位置对应的二维数组
     * 2, 销毁所有顶点
     * 3, 根据新获取的二维数组的信息创建新的平面
     * 4, 根据新获取的二维数组创建新的顶点
     *
     * */
    const tempPoints = [] as v2Point[]
    const len = this._roiDotsMeshArr.length
    this.roiZoneMesh.geometry.dispose()
    if (Array.isArray(this.roiZoneMesh.material)) {
      this.roiZoneMesh.material.forEach((m) => m?.dispose())
    } else {
      this.roiZoneMesh.material?.dispose()
    }
    this.roiGroup.remove(this.roiZoneMesh)
    for (let i = 0; i < len; i++) {
      const dot = this._roiDotsMeshArr[i]
      const tempA = {
        x: dot.position.x,
        y: dot.position.y,
      }
      tempPoints.push(tempA)
      dot.geometry.dispose()
      if (Array.isArray(dot.material)) {
        dot.material.forEach((m) => m?.dispose())
      } else {
        dot.material?.dispose()
      }
      this.roiGroup.remove(dot)
    }
    this._roiDotsMeshArr = []

    this.updatePosArr(tempPoints)
    this.createZone()
    this.createVertices()
    // this.updateZoneBufAtr()
    const data = {
      points: this._roiDotsPosArr,
      roiId: this.roiAreaId,
    }
    emitt.emit('updateTableDataPos', data)
  }

  updateZoneAndDotsByInput(points: v2Point[]) {
    const len = this._roiDotsMeshArr.length
    this.roiZoneMesh.geometry.dispose()
    if (Array.isArray(this.roiZoneMesh.material)) {
      this.roiZoneMesh.material.forEach((m) => m?.dispose())
    } else {
      this.roiZoneMesh.material?.dispose()
    }
    this.roiGroup.remove(this.roiZoneMesh)
    for (let i = 0; i < len; i++) {
      const dot = this._roiDotsMeshArr[i]
      dot.geometry.dispose()
      // dot.material.dispose()
      if (Array.isArray(dot.material)) {
        dot.material.forEach((m) => m?.dispose())
      } else {
        dot.material?.dispose()
      }
      this.roiGroup.remove(dot)
    }
    this._roiDotsMeshArr = []
    this.updatePosArr(points)
    this.createZone()
    this.createVertices()
    // this.updateZoneBufAtr()
    const data = {
      points: this._roiDotsPosArr,
      roiId: this.roiAreaId,
    }
    emitt.emit('updateTableDataPos', data)
  }

  handleTransFormControlMouseUp(event: THREE.Event) {
    controls.enabled = true
    this.updateTransformDetach()
    // setTimeout(() => {
    this.updateZoneAndDots()
    // }, 500);
  }

  updateTransformDetach() {
    if (!this._rotTransFomrControl || !this.hasCreatedTransformControl) return
    this._rotTransFomrControl.detach()
    // this.clearCurrentData()
  }

  updateTransformAttach(threeObj: THREE.Object3D<THREE.Event>) {
    // 如果不存在控制器
    if (!this._rotTransFomrControl) return
    // 如果未绑定过物体
    if (!this.hasCreatedTransformControl) {
      this._rotTransFomrControl.attach(threeObj)
      this.add(this._rotTransFomrControl)
      this.hasCreatedTransformControl = true
    } else {
      // 控制器首先移除某个物体
      this._rotTransFomrControl.detach()
      this._rotTransFomrControl.attach(threeObj)
    }
    this._rotTransFomrControl.showX = true
    this._rotTransFomrControl.showY = true
    this._rotTransFomrControl.showZ = false
  }

  private distoryObject(object: THREE.Object3D, parent: THREE.Object3D) {
    parent.remove(object)
    const children = object?.children as THREE.Mesh[]
    if (!children) return
    children.forEach(({ geometry, material, children }) => {
      geometry?.dispose()
      if (Array.isArray(material)) {
        material.forEach((m) => m?.dispose())
      } else material?.dispose()
      if (children.length) children.forEach((item) => this.distoryObject(item, object))
    })
  }

  getAllVerticesPoints() {
    const verticesPoints = [] as any[]
    for (let i = 0; i < this._roiDotsPosArr.length; i++) {
      const item = this._roiDotsPosArr[i]
      verticesPoints.push([item.x, item.y])
    }
    return {
      quad: verticesPoints,
      color: this._roiAreaColor,
    }
  }

  getAllCoventHullResPoints() {
    const verticesPoints = [] as any[]
    for (let i = 0; i < this._conventHullRes.length; i++) {
      const item = this._roiDotsPosArr[i]
      verticesPoints.push([item.x, item.y])
    }
    return {
      quad: verticesPoints,
      color: this._roiAreaColor,
    }
  }

  destroyedAll() {
    this.distoryObject(this.roiGroup, this)
    // emitt.off('updateTableDataPos')
    // this.distoryObject(this._threePc, this)
  }

  get roiDotsPosArr() {
    return this._roiDotsPosArr
  }
  set roiDotsPosArr(arr: v2Point[]) {
    // console.log('arr', arr)
    this.updateZoneAndDotsByInput(arr)
  }

  get roiIncluded() {
    return this._roiIncluded
  }
  set roiIncluded(val: boolean) {
    this._roiIncluded = val
  }

  get roiAreaOpc() {
    return this._roiAreaOpc
  }
  set roiAreaOpc(val: number) {
    this._roiAreaOpc = val
    // @ts-expect-error
    this.roiZoneMesh.material.opacity = val
  }

  get roiAreaColor() {
    return this._roiAreaColor
  }
  set roiAreaColor(val: string) {
    this._roiAreaColor = val
    // @ts-expect-error
    this.roiZoneMesh.material.color.set(new THREE.Color(val))
  }

  get roiDotColor() {
    return this._roiDotColor
  }
  set roiDotColor(val: string) {
    this._roiDotColor = val
    this._roiDotsMeshArr.forEach((item) => {
      // @ts-expect-error
      item.material.color.set(new THREE.Color(val))
    })
  }

  get roiDotOpc() {
    return this._roiDotOpc
  }

  set roiDotOpc(val: number) {
    this._roiDotOpc = val
    this._roiDotsMeshArr.forEach((item) => {
      // @ts-expect-error
      item.material.opacity = val
    })
  }

  get roiDotRad() {
    return this._roiDotRadius
  }
  set roiDotRad(val: number) {
    this._roiDotRadius = val
    this.updateRadius()
  }
}
