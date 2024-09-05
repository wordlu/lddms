/**
 * 可控制顶点位置的四边形
 *  
  
 */

import * as THREE from 'three'
import emitt from '@/utils/eventBus'
import { TransformControls } from 'three/examples/jsm/controls/TransformControls'
// import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'
import { convexHull, Point as v2Point } from '@/utils/algo'
import { camera, renderer, controls } from '@/basic_data/scene_data'
interface DotParamType {
  // 球体的x位置
  x: number
  // 球体的y位置
  y: number
  // 球体的z位置
  z: number
  // 球体的半径
  radiusLen: number
  // 球体的UUID，用于检索
  uuid: string
  // 球体的控制器展示轴=> 1: 显示x,y,z都能拖动
  axiesNames: string
  axieSign: number
  name: string
}

interface GroundAreaParamsType {
  posA: number[]
  posB: number[]
  posC: number[]
  posD: number[]
}

interface EventMap {
  sizeChange: (PointInfo: any) => void
}

const defaultDotParams: DotParamType[] =
  // 顺时针分析
  [
    {
      // 球体的x位置
      x: 5,
      // 球体的y位置
      y: 5,
      // 球体的z位置
      z: 0,
      radiusLen: 0.05,
      uuid: '',
      axiesNames: 'XY',
      axieSign: 2,
      name: 'A',
    },
    {
      // 球体的x位置
      x: 5,
      // 球体的y位置
      y: -5,
      // 球体的z位置
      z: 0,
      radiusLen: 0.05,
      uuid: '',
      axiesNames: 'XY',
      axieSign: 2,
      name: 'B',
    },
    {
      // 球体的x位置
      x: -5,
      // 球体的y位置
      y: -5,
      // 球体的z位置
      z: 0,
      radiusLen: 0.05,
      uuid: '',
      axiesNames: 'XY',
      axieSign: 2,
      name: 'C',
    },
    {
      // 球体的x位置
      x: -5,
      // 球体的y位置
      y: 5,
      // 球体的z位置
      z: 0,
      radiusLen: 0.05,
      uuid: '',
      axiesNames: 'XY',
      axieSign: 2,
      name: 'D',
    },
  ]

const defaultGroundAreaParams = {
  posA: [5, 5, 0],
  posB: [5, -5, 0],
  posC: [-5, -5, 0],
  posD: [-5, 5, 0],
}

const defaultGroundMaterialParam = {
  color: 0x00ff00,
}
interface posType {
  x: number
  y: number
}
export class ControlGroundArea extends THREE.Object3D {
  // 1, 四边形顶点
  dotParams: DotParamType[]
  groundAreaParams: GroundAreaParamsType[]
  groundVertices: number[]
  scene: THREE.Scene
  geometry: THREE.BufferGeometry
  positionAttribute: THREE.BufferAttribute
  material: THREE.MeshBasicMaterial
  mesh: THREE.Mesh
  _myGroup: THREE.Group
  groundColor: any
  name: string
  v2PointArr: v2Point[]
  dotA: THREE.Mesh
  dotB: THREE.Mesh
  dotC: THREE.Mesh
  dotD: THREE.Mesh
  _includedEnabled: boolean
  pos: posType
  renderer: any
  camera: any
  hasCreatedTransformControl: boolean
  rayCaster: THREE.Raycaster
  transFomrControl: undefined | TransformControls
  dotUUID: string
  dotName: string
  _rayCasterClick: (event: MouseEvent) => void
  _transFormControlMouseDown: (event: THREE.Event) => void
  _transFormControlMouseUp: (event: THREE.Event) => void

  constructor(
    groundName: string,
    _includedEnabled: boolean,
    groundColor: any,
    pos: posType,
    IDotParams: DotParamType[]
  ) {
    super()
    // this.scene = scene
    this._includedEnabled = _includedEnabled
    // 默认更新顶点的位置
    this.dotParams = IDotParams
    this.pos = pos
    this.name = groundName
    this.groundColor = groundColor === undefined ? '#ff0000' : groundColor
    this.v2PointArr = []
    this.groundAreaParams = []
    this.renderer = renderer
    this.camera = camera
    this.dotUUID = ''
    this.dotName = ''
    this.transFomrControl = new TransformControls(this.camera, this.renderer.domElement)

    this.rayCaster = new THREE.Raycaster()
    // 生成四边形依赖的坐标
    // 创建一个BufferGeometry对象
    this.geometry = new THREE.BufferGeometry()
    const indices = [0, 1, 2, 0, 2, 3]
    const indexAttribute = new THREE.BufferAttribute(new Uint16Array(indices), 1)
    this.geometry.setIndex(indexAttribute)
    this.material = new THREE.MeshBasicMaterial({
      color: this.groundColor,
      opacity: 0.3,
      side: THREE.DoubleSide,
      transparent: true,
    })
    this._myGroup = new THREE.Group()

    this.mesh = new THREE.Mesh(this.geometry, this.material)
    // 创建myGroup进行更新3D物体
    this._myGroup.add(this.mesh)
    this.createVertices()
    this.updatePoistion()
    // this.updateVerticesPosition()
    this.add(this._myGroup)
    // this._myGroup.position.set(this.pos.x,this.pos.y,0)
    //
    this.hasCreatedTransformControl = false
    this._rayCasterClick = (event: MouseEvent) => this.handleRayCasterClick(event)

    // 设置控制器的点击事件
    this._transFormControlMouseDown = (event: THREE.Event) =>
      this.handleTransFormControlMouseDown(event)
    // 设置控制器的抬手事件
    this._transFormControlMouseUp = (event: THREE.Event) =>
      this.handleTransFormControlMouseUp(event)

    this.renderer.domElement.addEventListener('click', this._rayCasterClick)
    this.transFomrControl.addEventListener('mouseDown', this._transFormControlMouseDown)
    this.transFomrControl.addEventListener('mouseUp', this._transFormControlMouseUp)
  }
  getVerticePosData(uuid: string) {
    return this._myGroup.children.find((item) => {
      return item.uuid === uuid
    })?.position
  }
  updateCubeAndDot() {
    if (!this.dotUUID || !this.dotName) return
    const res = this.getVerticePosData(this.dotUUID)
    if (!res) return
    this.dotParams.forEach((item) => {
      if (item.name === this.dotName) {
        item.x = res.x
        item.y = res.y
      }
    })
    this.updatePoistion()
    this.sendUpdateDotsMsg()
  }

  sendUpdateDotsMsg() {
    const tempA = {
      x: this.dotA.position.x,
      y: this.dotA.position.y,
    }
    const tempB = {
      x: this.dotB.position.x,
      y: this.dotB.position.y,
    }
    const tempC = {
      x: this.dotC.position.x,
      y: this.dotC.position.y,
    }
    const tempD = {
      x: this.dotD.position.x,
      y: this.dotD.position.y,
    }
    const sendData = {
      name: this.name,
      tempA,
      tempB,
      tempC,
      tempD,
    }
    emitt.emit('updateTableDataPos', sendData)
  }

  handleTransFormControlMouseUp(event: THREE.Event) {
    controls.enabled = true
    this.updateCubeAndDot()
  }
  handleTransFormControlMouseDown(event: THREE.Event) {
    controls.enabled = false
  }

  updateTransformAttach(threeObj: THREE.Object3D<THREE.Event>) {
    // 如果不存在控制器
    if (!this.transFomrControl) return
    // 如果未绑定过物体
    if (!this.hasCreatedTransformControl) {
      this.transFomrControl.attach(threeObj)
      this.add(this.transFomrControl)
      this.hasCreatedTransformControl = true
    } else {
      // 控制器首先移除某个物体
      this.transFomrControl.detach()
      this.transFomrControl.attach(threeObj)
    }
    this.transFomrControl.showX = true
    this.transFomrControl.showY = true
    this.transFomrControl.showZ = false
  }
  handleRayCasterClick(event: MouseEvent) {
    // console.log("handleRayCasterClick");
    event.preventDefault()
    // 设置射线射出的位置
    const rect = this.renderer.domElement.getBoundingClientRect()
    const x: number = ((event.clientX - rect.left) / rect.width) * 2 - 1
    const y: number = (-(event.clientY - rect.top) / rect.height) * 2 + 1
    this.rayCaster.setFromCamera(new THREE.Vector2(x, y), this.camera)
    const intersects: THREE.Intersection<THREE.Object3D<THREE.Event>>[] =
      this.rayCaster.intersectObjects(this._myGroup.children)
    if (intersects.length) {
      // console.log('intersects', intersects)
      const interMesh = intersects[0]
      const verticeName = interMesh.object.name
      if (['dotD', 'dotC', 'dotB', 'dotA'].includes(verticeName)) {
        this.dotUUID = interMesh.object.uuid
        this.dotName = verticeName
        this.updateTransformAttach(interMesh.object)
      }
    } else {
      this.updateTransformDetach()
    }
  }

  /**
   * @func updateTransformDetach
   * @desc 没点击到物体，直接移除transform控制器
   */
  updateTransformDetach() {
    if (!this.transFomrControl || !this.hasCreatedTransformControl) return
    this.transFomrControl.detach()
    // this.clearCurrentData()
  }
  createVertices() {
    const dotGeometry: THREE.SphereGeometry = new THREE.SphereGeometry(0.5, 32, 16)
    const blueDotMaterial: THREE.MeshBasicMaterial = new THREE.MeshBasicMaterial({
      color: this.groundColor,
      opacity: 1,
      transparent: true,
    })
    this.dotA = new THREE.Mesh(dotGeometry, blueDotMaterial)
    this.dotA.name = 'dotA'
    this.dotB = new THREE.Mesh(dotGeometry, blueDotMaterial)
    this.dotB.name = 'dotB'
    this.dotC = new THREE.Mesh(dotGeometry, blueDotMaterial)
    this.dotC.name = 'dotC'
    this.dotD = new THREE.Mesh(dotGeometry, blueDotMaterial)
    this.dotD.name = 'dotD'
    this._myGroup.add(this.dotA, this.dotB, this.dotC, this.dotD)
  }
  updateVerticesPosition() {
    this.dotA.position.set(this.dotParams[0].x, this.dotParams[0].y, 0)
    this.dotB.position.set(this.dotParams[1].x, this.dotParams[1].y, 0)
    this.dotC.position.set(this.dotParams[2].x, this.dotParams[2].y, 0)
    this.dotD.position.set(this.dotParams[3].x, this.dotParams[3].y, 0)
  }
  // 更新位置
  updatePoistion() {
    this.groundVertices = this.updateGroundVerticesByDotParams()
    this.positionAttribute = new THREE.BufferAttribute(new Float32Array(this.groundVertices), 3)
    this.geometry.setAttribute('position', this.positionAttribute)
    this.updateVerticesPosition()
  }
  // 按照一定顺序排列的算法
  updateGroundVerticesByDotParams() {
    const vertices: number[] = []
    const points = this.dotParams.map((item) => {
      return {
        x: item.x,
        y: item.y,
      }
    })
    const result = convexHull(points)
    this.v2PointArr = result
    result.forEach((item) => {
      vertices.push(item.x)
      vertices.push(item.y)
      vertices.push(0)
    })
    return vertices
  }
  getAllVerticesPoints() {
    const verticesPoints = [] as any[]
    verticesPoints.push([this.dotA.position.x, this.dotA.position.y])
    verticesPoints.push([this.dotB.position.x, this.dotB.position.y])
    verticesPoints.push([this.dotC.position.x, this.dotC.position.y])
    verticesPoints.push([this.dotD.position.x, this.dotD.position.y])
    return verticesPoints
  }
  // 顶点A的 x和y
  get VerticeA_posX() {
    return this.dotParams[0].x
  }
  set VerticeA_posX(len: number) {
    this.dotParams[0].x = len
    this.updatePoistion()
  }
  get VerticeA_posY() {
    return this.dotParams[0].y
  }
  set VerticeA_posY(len: number) {
    this.dotParams[0].y = len
    this.updatePoistion()
  }
  // 顶点B的 x和y
  get VerticeB_posX() {
    return this.dotParams[1].x
  }
  set VerticeB_posX(len: number) {
    this.dotParams[1].x = len
    this.updatePoistion()
  }
  get VerticeB_posY() {
    return this.dotParams[1].y
  }
  set VerticeB_posY(len: number) {
    this.dotParams[1].y = len
    this.updatePoistion()
  }
  // 顶点C 的 x和y
  get VerticeC_posX() {
    return this.dotParams[2].x
  }
  set VerticeC_posX(len: number) {
    this.dotParams[2].x = len
    this.updatePoistion()
  }
  get VerticeC_posY() {
    return this.dotParams[2].y
  }
  set VerticeC_posY(len: number) {
    this.dotParams[2].y = len
    this.updatePoistion()
  }
  // 顶点D 的 x和y
  get VerticeD_posX() {
    return this.dotParams[3].x
  }
  set VerticeD_posX(len: number) {
    this.dotParams[3].x = len
    this.updatePoistion()
  }
  get VerticeD_posY() {
    return this.dotParams[3].y
  }
  set VerticeD_posY(len: number) {
    this.dotParams[3].y = len
    this.updatePoistion()
  }

  get color() {
    return this.groundColor
  }
  set color(val: any) {
    // @ts-expect-error
    this.mesh.material.color.set(new THREE.Color(val))
  }

  get posX() {
    return this._myGroup.position.x
  }
  set posX(val: number) {
    this._myGroup.position.x = val
  }

  get posY() {
    return this._myGroup.position.y
  }
  set posY(val: number) {
    this._myGroup.position.y = val
  }

  get posZ() {
    return this._myGroup.position.y
  }
  set posZ(val: number) {
    this._myGroup.position.z = val
  }
  get includedEnabled() {
    return this._includedEnabled
  }
  set includedEnabled(val: boolean) {
    this._includedEnabled = val
  }
}
