import * as THREE from 'three'
import SpriteText from 'three-spritetext'

export interface IsObject {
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
const defaultBoxParams: IsObject = {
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
/**
 * 矩形框.
 */
export class BoundingBoxObject extends THREE.Object3D {
  /**
   * 矩形框
   * @param {string} name 名称.
   * @param {object} boxParams 矩形框属性参数. 如果 id, label, velocity 对应的属性为 null, 则不进行显示.
   * @param {object} displayParams 矩形框显示参数.
   */
  public name: string
  private boxParams: IsObject
  private displayParams
  private sceneBoundingBox
  private objectGroup
  private xArrow
  private textLabelSprite
  constructor(
    IName = '',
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
    // 根据 https://stackoverflow.com/questions/40933735/three-js-cube-geometry-how-to-update-parameters
    // 矩形的长宽高是不能修改的, 因此需要借助 scale.
    super()
    // 默认参数
    // this.defaultBoxParams = boxParams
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
    this.name = IName
    this.boxParams = { ...defaultBoxParams, ...IBoxParams }
    this.displayParams = { ...defaultDisplayParams, ...IDisplayParams }
    // 构造 boundingbox
    const geometry = new THREE.BoxGeometry(1, 1, 1)
    const material = new THREE.MeshBasicMaterial({
      color: this.displayParams.boxColor,
      side: THREE.DoubleSide,
      opacity: this.displayParams.opacity,
      transparent: true,
    })
    this.sceneBoundingBox = new THREE.Mesh(geometry, material)
    // wireframe
    const lineGeo = new THREE.EdgesGeometry(this.sceneBoundingBox.geometry)
    const lineMat = new THREE.LineBasicMaterial({
      color: this.displayParams.lineColor,
      linewidth: this.displayParams.linewidth,
    })
    const wireFrame = new THREE.LineSegments(lineGeo, lineMat)
    wireFrame.renderOrder = 1 // make sure wireframes are rendered 2nd
    this.sceneBoundingBox.add(wireFrame)
    // x 轴方向箭头
    const dir = new THREE.Vector3(1, 0, 0)
    const origin = new THREE.Vector3(-0.5, 0, 0)
    const len = 1
    this.xArrow = new THREE.ArrowHelper(dir, origin, len, this.displayParams.xArrowColor)
    // if (this.displayParams.showXArrow) {
    //   this.sceneBoundingBox.add(this.xArrow)
    // }
    // 将 boundingbox 添加到组中
    this.objectGroup = new THREE.Group()
    this.objectGroup.add(this.sceneBoundingBox)

    // 创建文字精灵
    this.textLabelSprite = new SpriteText(
      '',
      this.displayParams.textHeight,
      this.displayParams.textColor
    )
    // 将文字精灵添加到组中
    this.objectGroup.add(this.textLabelSprite)

    this.updateDisplay()

    // 将组添加到本对象中
    this.add(this.objectGroup)
  }

  updateDisplay() {
    // 调整矩形框大小
    this.sceneBoundingBox.scale.set(this.boxParams.dimX, this.boxParams.dimY, this.boxParams.dimZ)
    // 根据位置参数调整组的位置和旋转参数

    this.objectGroup.setRotationFromQuaternion(
      new THREE.Quaternion(
        this.boxParams.quaX,
        this.boxParams.quaY,
        this.boxParams.quaZ,
        this.boxParams.quaW
      )
    )
    this.objectGroup.position.copy(
      new THREE.Vector3(this.boxParams.x, this.boxParams.y, this.boxParams.z)
    )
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
      this.objectGroup.add(this.textLabelSprite)
      this.textLabelSprite.text = `(${text})`
      // 将文字精灵放到框的上方
      this.textLabelSprite.position.set(
        0,
        0,
        (this.boxParams.dimZ * 2) / 3 + this.displayParams.textHeight
      )
    }
    // 如果需要显示 x arrow, 重新调整 arrow 的头部比例
    if (this.displayParams.showXArrow) {
      this.sceneBoundingBox.add(this.xArrow)
      // 第三个参数需要按比例调整, 前两个参数自动根据 group 参数修改
      this.xArrow.setLength(1, 0.3, this.boxParams.dimY * 0.1)
    } else {
      this.sceneBoundingBox.remove(this.xArrow)
    }
  }
}
/**
 * 矩形框列表.
 *
 */
export class BoundingBoxList extends THREE.Object3D {
  private displayParams
  private boxParamsList
  private sceneBoxList: any
  private objectGroup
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
    // 保存场景中 BoundingBox 列表
    this.sceneBoxList = []
    // 创建物体组
    this.objectGroup = new THREE.Group()
    // 更新场景
    this.updateDisplay()
    // 将组添加到本对象中
    this.add(this.objectGroup)
  }

  /**
   * 根据设定参数更新场景.
   */
  updateDisplay() {
    const numDiff = this.sceneBoxList.length - this.boxParamsList.length
    if (numDiff > 0) {
      // 如果当前场景中的物体数比需要显示的多, 删除多余物体
      for (let i = 0; i < numDiff; ++i) {
        this.objectGroup.remove(this.sceneBoxList[i])
      }
      this.sceneBoxList.splice(0, numDiff)
    } else if (numDiff < 0) {
      // 如果场景中物体数少, 则补充物体
      for (let i = 0; i < -numDiff; ++i) {
        const curBoundingBox = new BoundingBoxObject()
        this.sceneBoxList.push(curBoundingBox)
        this.objectGroup.add(curBoundingBox)
      }
    }
    // 更新场景中物体的参数
    for (let i = 0; i < this.sceneBoxList.length; ++i) {
      this.sceneBoxList[i].boxParams = this.boxParamsList[i]
      this.sceneBoxList[i].displayParams = this.displayParams
      this.sceneBoxList[i].updateDisplay()
    }
  }
}
