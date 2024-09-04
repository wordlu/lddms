import * as THREE from 'three'
import type { DisplayParamsType, Curve3dObjType, ModelLoadResType, PointType } from './types'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader'
import SpriteText from 'three-spritetext'
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial'
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry'
import { Line2 } from 'three/examples/jsm/lines/Line2'
// 判断该物体是机动车，是行人的方法
import { isMotorVehicleItems, isNonVehicleItems } from '@/utils/moveingTarget'

const defaultDisplayParams: DisplayParamsType = {
  boxColor: '#0f0',
  opacity: 0.3,
  //
  wireLineColor: '#f00',
  wireLineWidth: 4,
  //
  textHeight: 1,
  textColor: '#ff0',
  showArrow: false,
  arrowColor: '#ff0',
  //
  curveLineColor: '#ff0000',
  curveLineWidth: 4,
  curveLineLenLimit: 20,
  curveLineVisible: false,
  //
  playMethods: 1,
  textDisplayMethod: [1, 2, 3],
}

const defaultTargetParams: Curve3dObjType = {
  id: null,
  x: 0,
  y: 0,
  z: 0,
  dimX: 1,
  dimY: 1,
  dimZ: 1,
  quaX: 0,
  quaY: 0,
  quaZ: 0,
  quaW: 0,
  label: null,
  velocity: null,
}

interface TargetItemType {
  id: any
  target: MovingObject
  needRemove: boolean
}

export class MovingObject extends THREE.Object3D {
  private targetParams: Curve3dObjType
  private displayParams: DisplayParamsType
  private renderSign: number // 1,采用模型加载， 2,使用了盒子渲染
  private identifySign: any
  private group: THREE.Group
  //
  private lineMaterial: LineMaterial
  private lineGeometry: LineGeometry
  private movingLine: Line2
  //
  private movingTarget: THREE.Object3D
  // 文字精灵
  private textLabelSprite: SpriteText
  //
  private xArrow: THREE.ArrowHelper
  //
  private drawPoints: PointType[]
  private movingBox: THREE.Mesh
  private _info: Curve3dObjType
  private _lineVisible: boolean
  //
  // private historyVector: THREE.Vector3
  // private historyQuar: THREE.Quaternion

  constructor(idName: any, targetParams: Curve3dObjType, displayParams: DisplayParamsType) {
    super()
    this.identifySign = idName
    // 收集物料信息和位置信息
    this.targetParams = targetParams
    this.displayParams = displayParams
    // this.historyVector = new THREE.Vector3(1, 1, 1)
    // this.historyQuar = new THREE.Quaternion(0, 0, 0, 0)
    //
    /**
     * @desc 动态创建模型
     */
    const typeDesc =
      this.targetParams?.label === null ? '' : String(this?.targetParams?.label).toLowerCase()
    this.group = new THREE.Group()
    const boxGeometry = new THREE.BoxGeometry(1, 1, 1)
    const boxMaterial = new THREE.MeshBasicMaterial({
      color: this.displayParams.boxColor,
      side: THREE.DoubleSide,
      opacity: this.displayParams.opacity,
      transparent: true,
    })
    this.movingBox = new THREE.Mesh(boxGeometry, boxMaterial)
    // 默认是2
    this.renderSign = 0
    // 分析物料
    if (isMotorVehicleItems(typeDesc)) {
      if (carModel.status !== 200 || !carModel.mesh) {
        // this.movingTarget = new THREE.Mesh(boxGeometry, boxMaterial);
      } else {
        this.renderSign = 1
        this.movingTarget = carModel.mesh.clone()
      }
    } else if (isNonVehicleItems(typeDesc)) {
      if (manModel.status !== 200 || !manModel.mesh) {
        // this.movingTarget = new THREE.Mesh(boxGeometry, boxMaterial);
      } else {
        this.renderSign = 2
        this.movingTarget = manModel.mesh.clone()
      }
    }
    // 箭头
    const dir = new THREE.Vector3(1, 0, 0)
    const origin = new THREE.Vector3(-0.5, 0, 0)
    const len = 1
    this.xArrow = new THREE.ArrowHelper(dir, origin, len, this.displayParams.arrowColor)
    // 轨迹线
    this._lineVisible = this.displayParams.curveLineVisible
    this.lineMaterial = new LineMaterial({
      color: this.displayParams.curveLineColor,
      linewidth: this.displayParams.curveLineWidth,
      visible: this._lineVisible,
    })
    this.lineMaterial.resolution.set(window.innerWidth, window.innerHeight)
    this.lineGeometry = new LineGeometry()
    this.lineGeometry.setPositions(new Array(30000).fill(0))
    this.movingLine = new Line2(this.lineGeometry, this.lineMaterial)
    // @ts-ignore
    // this.movingLine.computeLineDistances()

    // 文字精灵
    this.textLabelSprite = new SpriteText(
      '',
      this.displayParams.textHeight,
      this.displayParams.textColor
    )
    //
    this.group.add(this.textLabelSprite, this.movingBox)
    this.add(this.movingLine)
    if (this.renderSign !== 0) {
      this.group.add(this.movingTarget)
    }
    //
    this.add(this.group)
    this.drawPoints = []
    //
    this.updateDisplayMethods(this.displayParams.playMethods)
  }

  updateItemLineVisible(val: boolean) {
    this._lineVisible = val
    this.movingLine.visible = val
  }
  updateMovingTargetInfo(info: Curve3dObjType, diffPlayNum: number) {
    this._info = info
    // 调整矩形框
    // if (this.renderSign === 2) {
    // this.group.scale.set(info.dimX, info.dimY, info.dimZ)
    this.movingBox.scale.set(info.dimX, info.dimY, info.dimZ)
    // }
    // 调整
    this.group.setRotationFromQuaternion(
      new THREE.Quaternion(info.quaX, info.quaY, info.quaZ, info.quaW)
    )
    // 调整位置
    this.group.position.copy(new THREE.Vector3(info.x, info.y, info.z))
    if (this.renderSign === 1) {
      // 汽车的
      this.movingTarget.scale.set(info.dimX / 5, info.dimY / 5, info.dimZ / 5)
      this.movingTarget.position.z = -info.dimZ / 5
    }
    if (this.renderSign === 2) {
      // 人
      this.movingTarget.scale.set(info.dimX / 10, info.dimY / 10, info.dimZ / 10)
      this.movingTarget.position.z = -info.dimZ / 4
    }
    // // 设置文字精灵的内容
    this.updateTextDisplayMethod(this.displayParams.textDisplayMethod)
    // 如果需要显示 x arrow, 重新调整 arrow 的头部比例
    if (this.displayParams.showArrow) {
      this.group.add(this.xArrow)
      // 第三个参数需要按比例调整, 前两个参数自动根据 group 参数修改
      this.xArrow.setLength(1, 0.3, info.dimY * 0.1)
    } else {
      this.group.remove(this.xArrow)
    }
    if (diffPlayNum === 0 || diffPlayNum === 1) {
      this.drawPoints.push({
        x: info.x,
        y: info.y,
        z: (info.dimZ * 2) / 3,
      })
    } else {
      this.drawPoints = []
      this.movingLine.geometry.setPositions(new Array(30000).fill(0))
    }

    this.updateRenderLine(this.drawPoints)
    // this.updateRenderLine2();
  }

  updateTextDisplayMethod(settings: number[]) {
    if (!this._info || this._info === null) return
    const displayText: any = []
    const needDisplayElements = [
      {
        label: this._info.id,
        value: 1,
      },
      {
        label: this._info.label,
        value: 2,
      },
      {
        label: this._info.velocity,
        value: 3,
      },
      {
        label: this._info.x,
        value: 4,
      },
      {
        label: this._info.y,
        value: 5,
      },
      {
        label: this._info.z,
        value: 6,
      },
    ]
    needDisplayElements.forEach((element) => {
      if (element.label !== null && settings.includes(element.value)) {
        if (typeof element.label === 'number' && !Number.isInteger(element.label)) {
          displayText.push(element.label.toFixed(2))
        } else {
          displayText.push(element.label)
        }
      }
    })
    if (displayText.length !== 0) {
      const text = displayText.join(',')
      // 如果不重新创建文字精灵显示有一定概率出问题, 将来优化直接自己使用精灵, 不用第三方库
      this.textLabelSprite.removeFromParent()
      this.textLabelSprite = new SpriteText(
        '',
        this.displayParams.textHeight,
        this.displayParams.textColor
      )
      // 将文字精灵添加到组中
      this.group.add(this.textLabelSprite)
      this.textLabelSprite.text = `(${text})`
      // 将文字精灵放到框的上方
      this.textLabelSprite.position.set(
        0,
        0,
        (this._info.dimZ * 2) / 3 + this.displayParams.textHeight
      )
    } else {
      this.textLabelSprite.removeFromParent()
    }
  }

  checkParamsLegal(text: any) {
    return typeof text === 'number' && !Number.isInteger(text) && text !== undefined
  }
  updateRenderLine(testPoints: any[]) {
    const points =
      testPoints.length < this.displayParams.curveLineLenLimit
        ? testPoints
        : testPoints.slice(-this.displayParams.curveLineLenLimit)
    const updatePoints = points.reduce((arr, item) => {
      return arr.concat(item.x, item.y, item.z)
    }, [] as number[])
    if (updatePoints.length <= 3) return
    // @ts-ignore
    this.movingLine.geometry = new LineGeometry()
    this.movingLine.geometry.setPositions(updatePoints)
  }

  // 更新线条的颜色
  updateLineColor(color: any) {
    this.movingLine.material.color.set(color)
  }
  // 更新线条的宽度
  updateLineWith(width: any) {
    this.movingLine.material.linewidth = width
  }
  // 更新框选的透明度
  updateMovingBoxOpcacity(opc: any) {
    // @ts-expect-error
    this.movingBox.material.opacity = opc
  }
  updateMovingBoxColor(color: any) {
    // @ts-expect-error
    this.movingBox.material.color.set(color)
  }
  updateCurveLineLimit(num: number) {
    this.displayParams.curveLineLenLimit = num
  }
  //
  updateTextColor(val: any) {
    this.textLabelSprite.color = val
  }
  updateTextHeight(val: any) {
    this.textLabelSprite.textHeight = val
  }

  destrory() {
    this.drawPoints = []
    // this.remove(this.movingLine)
    this._dispose(this.movingLine, this)
    this._dispose(this.group, this)
  }

  private _dispose(obj: THREE.Object3D, parent: THREE.Object3D) {
    parent.remove(obj)
    const child = obj.children
    if (!child) return
    // @ts-expect-error
    child.forEach(({ geometry, material, children }) => {
      geometry?.dispose()
      if (Array.isArray(material)) {
        material.forEach((m) => m.dispose())
      } else {
        material?.dispose()
      }
      material?.dispose()
      if (children.length) {
        children.forEach((c) => {
          this._dispose(c, obj)
        })
      }
    })
    // console.log("完成dispose");
  }

  updateDisplayMethods(playMethods: number) {
    switch (playMethods) {
      case 1:
        // 仅展示目标框
        if (this.renderSign) {
          this.movingTarget.visible = false
        }
        this.movingBox.visible = true

        break
      case 2:
        // 仅展示汽车模型
        if (this.renderSign) {
          this.movingTarget.visible = true
        }
        this.movingBox.visible = false
        break
      default:
        if (this.renderSign) {
          this.movingTarget.visible = true
        }
        this.movingBox.visible = true
        break
    }
  }
}

//
export class MovingObjectList extends THREE.Object3D {
  private objectGroup: THREE.Group
  private displayParams: DisplayParamsType
  private obj3dObjList: Curve3dObjType[]
  private targetList: TargetItemType[]
  private _curPlayIdx: number
  private playDiff: number
  constructor(
    // 物体群落名称
    objListName: string,
    IDisplayParams?: DisplayParamsType
  ) {
    super()
    // 首先声明3D类的名称
    this.name = objListName
    // 创建目标物属性数组
    this.obj3dObjList = []
    //
    this.targetList = []
    // 创建物体组
    this.objectGroup = new THREE.Group()
    // 将组添加到本对象中
    this.add(this.objectGroup)
    //
    this.displayParams = { ...defaultDisplayParams, ...IDisplayParams }
    this._curPlayIdx = 0
    this.playDiff = 0
  }

  initCurPlayIdx(val: number) {
    this.playDiff = Math.abs(val - this._curPlayIdx)
    this._curPlayIdx = val
  }

  // 初始化
  initList(objList: Curve3dObjType[]) {
    const resList = objList.filter((item) => item.id !== null)
    if (!this.obj3dObjList.length) {
      this.obj3dObjList = ([] as Curve3dObjType[]).concat(...resList)
    } else {
      this.obj3dObjList.push(...resList)
    }
    this.createCurve3dObjByList(this.obj3dObjList)
  }
  //
  createCurve3dObjByList(objList: Curve3dObjType[]) {
    for (let i = 0; i < objList.length; i++) {
      const item = objList[i]
      if (item.id !== null) {
        this.createCurveItem(item)
      }
    }
  }

  createCurveItem(item: Curve3dObjType) {
    const obj = new MovingObject(item.id, item, this.displayParams)
    obj.updateMovingTargetInfo(item, this.playDiff)
    this.objectGroup.add(obj)
    // 后续维护 targetList
    this.targetList.push({
      id: item.id,
      target: obj,
      needRemove: true,
    })
  }

  //
  updateList(objList: Curve3dObjType[], playSpeed = 1) {
    const needRemoveIds = [] as any[]
    for (let i = 0; i < this.targetList.length; i++) {
      const findIndex = objList.findIndex(
        (item) => item.id === this.targetList[i].id && item.id !== null
      )
      if (findIndex !== -1) {
        this.targetList[i].target.updateMovingTargetInfo(
          objList[findIndex],
          this.playDiff - playSpeed + 1
        )
        this.targetList[i].needRemove = false
      } else {
        this.targetList[i].target.destrory()
        this.objectGroup.remove(this.targetList[i].target)
        needRemoveIds.push(this.targetList[i].id)
      }
    }
    objList.forEach((item) => {
      const findIndex = this.targetList.findIndex((temp) => temp.id === item.id && temp.id !== null)
      if (findIndex === -1) {
        this.createCurveItem(item)
      }
    })

    this.targetList = this.targetList.filter((item) => {
      return !needRemoveIds.includes(item.id)
    })
  }
  //
  get curPlayIdx() {
    return this._curPlayIdx
  }
  set curPlayIdx(val: number) {
    this.playDiff = Math.abs(val - this._curPlayIdx)
    this._curPlayIdx = val
  }

  get maxFrameLen() {
    return this.displayParams.curveLineLenLimit
  }
  set maxFrameLen(newVal: any) {
    this.displayParams.curveLineLenLimit = newVal
    this.targetList.forEach((item) => {
      item.target.updateCurveLineLimit(newVal)
    })
  }

  get curveLineVisible() {
    return this.displayParams.curveLineVisible
  }

  set curveLineVisible(newVal: boolean) {
    this.displayParams.curveLineVisible = newVal
    this.targetList.forEach((item) => {
      item.target.updateItemLineVisible(newVal)
    })
  }

  get curveLineColor() {
    return this.displayParams.curveLineColor
  }
  set curveLineColor(newVal: any) {
    this.displayParams.curveLineColor = newVal
    this.targetList.forEach((item) => {
      item.target.updateLineColor(newVal)
    })
  }

  get curveLineWidth() {
    return this.displayParams.curveLineWidth
  }
  set curveLineWidth(newVal: any) {
    this.displayParams.curveLineWidth = newVal
    this.targetList.forEach((item) => {
      item.target.updateLineWith(newVal)
    })
  }

  get boxColor() {
    return this.displayParams.boxColor
  }
  set boxColor(newVal: any) {
    this.displayParams.boxColor = newVal
    this.targetList.forEach((item) => {
      item.target.updateMovingBoxColor(newVal)
    })
  }

  get boxOpc() {
    return this.displayParams.opacity
  }
  set boxOpc(newVal: any) {
    this.displayParams.opacity = newVal
    this.targetList.forEach((item) => {
      item.target.updateMovingBoxOpcacity(newVal)
    })
  }

  get textHeight() {
    return this.displayParams.textHeight
  }

  set textHeight(newVal: any) {
    this.displayParams.textHeight = newVal
    this.targetList.forEach((item) => {
      item.target.updateTextHeight(newVal)
    })
  }

  get textColor() {
    return this.displayParams.textColor
  }

  set textColor(newVal: any) {
    this.displayParams.textColor = newVal
    this.targetList.forEach((item) => {
      item.target.updateTextColor(newVal)
    })
  }

  get playMethods() {
    return this.displayParams.playMethods
  }
  set playMethods(newVal: number) {
    this.displayParams.playMethods = newVal
    this.targetList.forEach((item) => {
      item.target.updateDisplayMethods(newVal)
    })
  }
  get textDisplayMethod() {
    return this.displayParams.textDisplayMethod
  }
  set textDisplayMethod(newVal: number[]) {
    this.displayParams.textDisplayMethod = newVal
    this.targetList.forEach((item) => {
      item.target.updateTextDisplayMethod(newVal)
    })
  }
}

/**
 * @func loadCarModel
 * @desc 加载汽车模型的方法
 * @param {GLTFLoader} 加载器
 * @return {Promise} 返回加载结果
 */
const loadCarModel: (loader: GLTFLoader) => Promise<ModelLoadResType> | undefined = (
  loader: GLTFLoader
) => {
  if (!loader) return
  return new Promise((resolve) => {
    loader.load(
      '/ld_viz/models/hatchbackSports.glb',
      (gltf) => {
        // gltf.scene.rotation.x = 0.5 * Math.PI;
        // gltf.scene.scale.set(0.1, 0.1, 0.1);
        // console.log("gltf.scene", gltf.scene);
        gltf.scene.rotation.set(0.5 * Math.PI, -0.5 * Math.PI, 0)
        gltf.scene.castShadow = true
        gltf.scene.traverse(function (child) {
          // @ts-ignore
          if (child.isMesh) {
            child.frustumCulled = false
            //模型阴影
            child.castShadow = true
            //模型自发光
            // @ts-ignore
            child.material.emissive = child.material.color
            // @ts-ignore
            child.material.emissiveMap = child.material.map
          }
        })
        resolve({
          status: 200,
          mesh: gltf.scene,
        })
      },
      (xhr) => {
        console.log('xhr', xhr.loaded)
      },
      () => {
        resolve({
          status: 400,
        })
      }
    )
  })
}

const carModel: ModelLoadResType = {
  status: 401,
}
const manModel: ModelLoadResType = {
  status: 401,
}

/**
 * @func loadManModel
 * @desc 加载人物模型的方法
 * @param {GLTFLoader} 加载器
 * @return {Promise} 返回加载结果
 */
const loadManModel: (loader: GLTFLoader) => Promise<ModelLoadResType> | undefined = (
  loader: GLTFLoader
) => {
  if (!loader) return
  const textureNormal = new THREE.TextureLoader().load('/ld_viz/models/skin_adventurer.png')
  textureNormal.encoding = THREE.sRGBEncoding
  textureNormal.flipY = false
  textureNormal.needsUpdate = true
  textureNormal.wrapS = THREE.ClampToEdgeWrapping
  textureNormal.wrapT = THREE.ClampToEdgeWrapping
  textureNormal.repeat.set(1, 1)
  const tmaterial = new THREE.MeshStandardMaterial({ map: textureNormal })
  return new Promise((resolve) => {
    loader.load(
      '/ld_viz/models/basicCharacter.gltf',
      (gltf) => {
        // gltf.scene.rotation.x = 0.5 * Math.PI;
        gltf.scene.rotation.set(0.5 * Math.PI, 0.5 * Math.PI, 0)
        // gltf.scene.scale.set(0.1, 0.1, 0.1);
        // gltf.scene.scale.set(0.1, 0.1, 0.1);
        gltf.scene.castShadow = true
        gltf.scene.traverse(function (child) {
          // @ts-ignore
          child.material = tmaterial
          // @ts-ignore
          child.material.needsUpdate = true
          // @ts-ignore
          if (child.isMesh) {
            child.frustumCulled = false
            //模型阴影
            child.castShadow = true
            //模型自发光
            // @ts-ignore
            child.material.emissive = child.material.color
            // @ts-ignore
            child.material.emissiveMap = child.material.map
          }
        })
        resolve({
          status: 200,
          mesh: gltf.scene,
        })
      },
      (xhr) => {
        console.log('xhr', xhr.loaded)
      },
      () => {
        resolve({
          status: 401,
        })
      }
    )
  })
}

/**
 * @func loadModels
 * @desc 加载汽车模型和人物模型
 */
export const loadModels: () => Promise<void> = async () => {
  // 定义加载器
  const gltfLoader = new GLTFLoader()
  // 定义加载结果
  const carMeshRes = await loadCarModel(gltfLoader)
  const manMeshRes = await loadManModel(gltfLoader)
  // 处理加载结果
  if (carMeshRes?.status === 200) {
    carModel.status = 200
    carModel.mesh = carMeshRes.mesh?.clone()
  }
  if (manMeshRes?.status === 200) {
    manModel.status = 200
    manModel.mesh = manMeshRes.mesh?.clone()
  }
}
