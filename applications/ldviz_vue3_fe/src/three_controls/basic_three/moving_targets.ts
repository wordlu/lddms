import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader'
import SpriteText from 'three-spritetext'
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial'
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry'
import { Line2 } from 'three/examples/jsm/lines/Line2'
import { isMotorVehicleItems, isNonVehicleItems } from '@/utils/moveingTarget'

const defaultTargetMaterial = new THREE.MeshBasicMaterial({
  side: THREE.DoubleSide,
  opacity: 0,
  transparent: true,
})

interface TargetParamsType {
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

const defaultTargetParams: TargetParamsType = {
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
interface boxParamType {
  x: number
  y: number
  z: number
  lx: number
  ly: number
  lz: number
  xMin: number
  xMax: number
  yMin: number
  yMax: number
  zMin: number
  zMax: number
}
const defaultBoxParams: boxParamType = {
  x: 2,
  y: 2,
  z: 2,
  lx: 2,
  ly: 2,
  lz: 2,
  // 上面六个值已经能够唯一确定一个 AABB, 下面的六个值只是为了方便进行计算
  xMin: 0,
  xMax: 0,
  yMin: 0,
  yMax: 0,
  zMin: 0,
  zMax: 0,
}

interface PointType {
  x: number
  y: number
  z: number
}

interface curveParamsType {
  maxFrameLength: number
  drawPoints: Array<PointType>
  drawPointsNum: number
}
const defaultDisplayParams = {
  boxColor: '#0f0',
  opacity: 0.3,
  lineColor: '#f00',
  linewidth: 4,
  textHeight: 1.5,
  textColor: '#ff0',
  showXArrow: true,
  xArrowColor: '#ff0',
}

const boxGeometry = new THREE.BoxGeometry(5, 4, 3)
const manGeometry = new THREE.BoxGeometry(3, 3, 3)

const boxMesh = new THREE.Mesh(boxGeometry, defaultTargetMaterial)
const manMesh = new THREE.Mesh(manGeometry, defaultTargetMaterial)

interface ModelLoadResType {
  status: number
  mesh?: THREE.Object3D | THREE.Mesh | THREE.Group
}
const carModel: ModelLoadResType = {
  status: 401,
}
const manModel: ModelLoadResType = {
  status: 401,
}
interface MaterialParamType {
  color?: any
  lineColor?: any
  linewidth?: number
  isAboutX?: boolean
  range_min?: number
  range_max?: number
  step?: number
  dashed?: boolean
}

/**
 * @class MovingTarget
 * @classdesc 携带运动轨迹的目标物类
 * @desc 携带运动轨迹的目标物
 */

class MovingTarget extends THREE.Object3D {
  /**
   * @member {string}
   * @desc 目标物的名称
   */
  public targetName: string
  /**
   * @member {number}
   * @desc 目标物的类别，1:汽车，2:人
   */
  public targetKind: number
  public curveParams: curveParamsType
  public materialParams: MaterialParamType
  /**
   * @member {THREE.Object3D}
   * @desc 目标物模型
   */
  private boxParams: TargetParamsType
  private displayParams: any
  private movingTarget: THREE.Object3D
  /**
   * @member {THREE.Group}
   * @desc 模型集合
   */
  private targetGroup: THREE.Group
  // 文字精灵
  private textLabelSprite: SpriteText
  //
  private xArrow: THREE.ArrowHelper

  // 参数轨迹内部定义颜色
  private _lineColor: any
  //
  private _lineWidth: number
  private lineMaterial: LineMaterial
  private lineGeometry: LineGeometry
  private movingLine: Line2
  public boxColor: string
  public opacity: number
  //
  constructor(
    targetName: string,
    targetKind: number,
    curveParams: curveParamsType,
    materialParams: MaterialParamType,
    displayParams?: {
      boxColor?: string
      opacity?: number
    },
    IBoxParams?: {
      id?: number | string | null
      x?: number
      y?: number
      z?: number
      dimX?: number
      dimY?: number
      dimZ?: number
      quaX?: number
      quaY?: number
      quaZ?: number
      quaW?: number
      label?: number | string | null
      velocity?: number | string | null
    },
    IDisplayParams?: {
      boxColor?: string
      opacity?: number
      lineColor?: string
      linewidth?: number
      textHeight?: number
      textColor?: string
      showXArrow?: boolean
      xArrowColor?: string
    }
  ) {
    super()
    this.targetName = targetName
    this.targetKind = targetKind
    this.curveParams = curveParams
    //
    this.boxParams = { ...defaultTargetParams, ...IBoxParams }
    this.displayParams = { ...defaultDisplayParams, ...IDisplayParams }
    this.boxColor = displayParams?.boxColor || '#0f0'
    this.opacity = displayParams?.opacity || 0.3
    const boxParams = { ...defaultBoxParams, ...IBoxParams }
    const boxGeometry = new THREE.BoxGeometry(1, 1, 1)
    const boxMaterial = new THREE.MeshBasicMaterial({
      color: this.boxColor,
      side: THREE.DoubleSide,
      opacity: this.opacity,
      transparent: true,
    })

    //
    const dir = new THREE.Vector3(1, 0, 0)
    const origin = new THREE.Vector3(-0.5, 0, 0)
    const len = 1
    this.xArrow = new THREE.ArrowHelper(dir, origin, len, this.displayParams.xArrowColor)
    /**
     * @desc 动态创建模型
     */
    const typeDesc = this.boxParams?.label === null ? '' : String(this?.boxParams?.label)
    // console.log('typeDesc', typeDesc)
    if (isMotorVehicleItems(typeDesc)) {
      if (carModel.status !== 200 || !carModel.mesh) {
        // this.movingTarget = boxMesh.clone();
        this.movingTarget = new THREE.Mesh(boxGeometry, boxMaterial)
      } else {
        this.movingTarget = carModel.mesh.clone()
      }
    } else if (isNonVehicleItems(typeDesc)) {
      if (manModel.status !== 200 || !manModel.mesh) {
        // this.movingTarget = manMesh.clone();
        this.movingTarget = new THREE.Mesh(boxGeometry, boxMaterial)
      } else {
        this.movingTarget = manModel.mesh.clone()
      }
    } else {
      this.movingTarget = new THREE.Mesh(boxGeometry, boxMaterial)
    }
    // console.log("boxParams", this.boxParams, boxParams);
    // this.movingTarget.scale.set(boxParams.lx, boxParams.ly, boxParams.lz);
    // this.movingTarget.position.copy(
    //   new THREE.Vector3(this.boxParams.x, this.boxParams.y, this.boxParams.z)
    // );
    // this.movingTarget.scale.set(1, 1, 1).normalize();
    // this.movingTarget.scale.set(boxParams.lx, boxParams.ly, boxParams.lz);

    /**
     * @desc 添加模型组
     */
    // const points =
    // this.curveParams.drawPoints.length < this.curveParams.maxFrameLength
    //   ? this.curveParams.drawPoints.reduce((arr, item) => {
    //       return arr.concat((item.x, item.y, item.z))
    //     }, [] as Array<number>)
    //   : this.curveParams.drawPoints
    //       .slice(-this.curveParams.maxFrameLength)
    //       .reduce((arr, item) => {
    //         return arr.concat((item.x, item.y, item.z))
    //       }, [] as Array<number>)
    // 轨迹物料的宽度
    this.materialParams = materialParams
    this._lineColor = materialParams.color !== undefined ? materialParams.color : '#ff0000'
    this._lineWidth = materialParams.linewidth !== undefined ? materialParams.linewidth : 1
    this.lineMaterial = new LineMaterial({
      color: this._lineColor,
      linewidth: this._lineWidth,
    })
    this.lineMaterial.resolution.set(window.innerWidth, window.innerHeight)
    this.movingLine = new Line2(this.lineGeometry, this.lineMaterial)
    this.lineGeometry = new LineGeometry()
    this.lineGeometry.setPositions(new Array(30000).fill(0))

    this.targetGroup = new THREE.Group()
    this.targetGroup.add(this.movingTarget)
    this.targetGroup.add(this.movingLine)
    this.textLabelSprite = new SpriteText(
      '',
      this.displayParams.textHeight,
      this.displayParams.textColor
    )
    // 将文字精灵添加到组中
    this.targetGroup.add(this.textLabelSprite)
    this.add(this.targetGroup)
  }

  updateDisplay() {
    // 调整矩形框大小
    // this.targetGroup.scale.set(
    //   this.boxParams.dimX,
    //   this.boxParams.dimY,
    //   this.boxParams.dimZ
    // );
    // 根据位置参数调整组的位置和旋转参数
    this.targetGroup.setRotationFromQuaternion(
      new THREE.Quaternion(
        this.boxParams.quaX,
        this.boxParams.quaY,
        this.boxParams.quaZ,
        this.boxParams.quaW
      )
    )
    // this.movingTarget.setRotationFromQuaternion(
    //   new THREE.Quaternion(
    //     this.boxParams.quaX,
    //     this.boxParams.quaY,
    //     this.boxParams.quaZ,
    //     this.boxParams.quaW
    //   )
    // );
    // this.movingTarget.rotation.x = 0.5 * Math.PI;
    this.targetGroup.position.copy(new THREE.Vector3(this.boxParams.x, this.boxParams.y, 0))
    // 设置文字精灵的内容
    const displayText: any = []
    const needDisplayElements = [this.boxParams.id, this.boxParams.label, this.boxParams.velocity]
    needDisplayElements.forEach((element) => {
      if (element !== null) {
        if (typeof element === 'number' && !Number.isInteger(element)) {
          displayText.push(element.toFixed(2))
        } else {
          displayText.push(element)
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
      this.targetGroup.add(this.textLabelSprite)
      this.textLabelSprite.text = `(${text})`
      // 将文字精灵放到框的上方
      this.textLabelSprite.position.set(
        0,
        0,
        (this.boxParams.dimZ * 2) / 3 + this.displayParams.textHeight
      )
      this.xArrow.position.setZ(this.displayParams.textHeight)
    }
    // 如果需要显示 x arrow, 重新调整 arrow 的头部比例
    if (this.displayParams.showXArrow) {
      this.targetGroup.add(this.xArrow)
      // 第三个参数需要按比例调整, 前两个参数自动根据 group 参数修改
      this.xArrow.setLength(3, 0.3, this.boxParams.dimY * 0.1)
    } else {
      this.targetGroup.remove(this.xArrow)
    }
  }
  concatPosInfo(pointInfo: PointType) {
    this.curveParams.drawPoints.push(pointInfo)
    this.updateRenderLine(this.curveParams.drawPoints)
  }

  updateRenderLine(testPoints: any[]) {
    const points =
      testPoints.length < this.curveParams.maxFrameLength
        ? testPoints
        : testPoints.slice(-this.curveParams.maxFrameLength)

    const updatePoints = points.reduce((arr, item) => {
      return arr.concat(item.x, item.y, item.z)
    }, [] as number[])
    const len = points.length
    this.movingTarget.position.set(points[len - 1].x, points[len - 1].y, points[len - 1].z)
    // @ts-ignore

    this.movingLine.geometry.setPositions(updatePoints)
    // @ts-ignore
    this.movingLine.computeLineDistances()
  }
}
/**
 * @class MovingTargetList
 * @desc  目标物数组
 * @constructor
 */

export class MovingTargeList extends THREE.Object3D {
  private displayParams
  private boxParamsList: TargetParamsType[]
  private sceneBoxList: any
  private objectGroup
  private signList: string[]
  constructor(
    name: string,
    IBoxParamsList = [],
    IDisplayParams?: {
      boxColor?: string
      opacity?: number
      lineColor?: string
      linewidth?: number
      textHeight?: number
      textColor?: string
      showXArrow?: boolean
      xArrowColor?: string
    }
  ) {
    super()
    const defaultDisplayParams = {
      boxColor: '#0f0',
      opacity: 0.3,
      lineColor: '#f00',
      linewidth: 4,
      textHeight: 1.5,
      textColor: '#ff0',
      showXArrow: true,
      xArrowColor: '#ff0',
    }
    // 保存参数
    this.name = name
    this.boxParamsList = IBoxParamsList
    this.displayParams = { ...defaultDisplayParams, ...IDisplayParams }
    // 存储场景中 ID列表
    this.signList = []
    // 保存场景中 BoundingBox 列表
    this.sceneBoxList = []
    // 创建物体组
    this.objectGroup = new THREE.Group()
    // 更新场景
    // this.updateDisplay();
    this.updateDisplay(this.boxParamsList)
    // 将组添加到本对象中
    this.add(this.objectGroup)
  }
  updateDisplay(arr: TargetParamsType[]) {
    const len = arr.length
    if (!len || len < 0) return
    for (let i = 0; i < len; i++) {
      if (arr[i].id !== null) {
        this.signList.push(String(arr[i].id))
        const curBoundingBox = new MovingTarget(
          `test${arr[i].id}`,
          1,
          {
            maxFrameLength: 5,
            drawPoints: [
              {
                x: arr[i].x,
                y: arr[i].y,
                z: arr[i].z,
              },
            ],
            drawPointsNum: 1,
          },
          {},
          {},
          { ...arr[i] }
        )
        this.sceneBoxList.push(curBoundingBox)
        this.objectGroup.add(curBoundingBox)
      }
    }
  }
  updateBoxList(arr: TargetParamsType[]) {
    const needUpdateArr: TargetParamsType[] = []
    this.signList.forEach((sign: string, signNum: number) => {
      //
      let pos = 0
      const findIndex = arr.findIndex((arrItem, arrIdx) => {
        pos = arrIdx
        return arrItem.id === sign
      })
      if (findIndex !== -1) {
        this.sceneBoxList[signNum].updateCurveParams(arr[findIndex])
        //
      } else {
        needUpdateArr.push(arr[pos])
      }
    })
  }

  /**
   * 根据设定参数更新场景.
   */
  // updateDisplay() {
  //   const numDiff = this.sceneBoxList.length - this.boxParamsList.length;
  //   if (numDiff > 0) {
  //     // 如果当前场景中的物体数比需要显示的多, 删除多余物体
  //     for (let i = 0; i < numDiff; ++i) {
  //       this.objectGroup.remove(this.sceneBoxList[i]);
  //     }
  //     this.sceneBoxList.splice(0, numDiff);
  //   } else if (numDiff < 0) {
  //     // 如果场景中物体数少, 则补充物体
  //     for (let i = 0; i < -numDiff; ++i) {
  //       const curBoundingBox = new MovingTarget(
  //         "test",
  //         1,
  //         {
  //           maxFrameLength: 5,
  //           drawPoints: [{ x: 1, y: 1, z: 1 }],
  //           drawPointsNum: 1,
  //         },
  //         {},
  //         {},
  //         { ...this.boxParamsList[i] }
  //       );
  //       this.sceneBoxList.push(curBoundingBox);
  //       this.objectGroup.add(curBoundingBox);
  //     }
  //   }
  //   // 更新场景中物体的参数
  //   for (let i = 0; i < this.sceneBoxList.length; ++i) {
  //     this.sceneBoxList[i].boxParams = this.boxParamsList[i];
  //     this.sceneBoxList[i].displayParams = this.displayParams;
  //     this.sceneBoxList[i].updateDisplay();
  //   }
  // }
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
        gltf.scene.scale.set(0.1, 0.1, 0.1)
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

// loadModels();
