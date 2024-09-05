import { TfParamType } from '@/components/camera_cali/@types'
import { MeshLine, MeshLineMaterial } from 'three.meshline'
import * as THREE from 'three'
import SpriteText from 'three-spritetext'

/**
 * 返回有多条线组成的 MeshLine 组.
 * @param {array} points 二维数组, 每一个元素都是一条线. 如 [[l1p1,l1p2,l1p3], [l2p1,l2p2]], 其中 lnpm 表示第 n 条线上第 m 的点, 一条线应至少两个点, 每个点包含 x,y,z 三个元素, 一条线上所有点的 x,y,z 坐标在同一维数组中. 如 [x1,y1,z1,x2,y2,z2] 表示一条直线.
 * @param {number} width 线宽.
 * @param {number} color 颜色. 16 进制数, 如黄色 0xffff00.
 */
export function getMeshLines(points: any[][], width: number, color: number) {
  const group = new THREE.Group()

  points.forEach((item) => {
    const line = new MeshLine()
    line.setPoints(item, (p: any) => width)
    const material = new MeshLineMaterial({ color: new THREE.Color(color) })
    const mesh = new THREE.Mesh(line, material)
    group.add(mesh)
  })

  return group
}

export type TextDisplayParamsType = {
  textShow: boolean
  textHeight: number
  textColor: string
  textLabel: string
}
export class Chessboard extends THREE.Object3D {
  /**
   * 根据指定参数, 生成棋盘格. 棋盘格用一个较大的圆平面包围
   * @param {number} rowNum 行数.
   * @param {number} colNum 列数.
   * @param {number} gridLen 每个格子宽度.
   */

  public rowNum: number
  public colNum: number
  public girdLen: number
  private textVisible: boolean
  private group: THREE.Group
  private x: THREE.ArrowHelper
  private y: THREE.ArrowHelper
  private z: THREE.ArrowHelper
  private textLabelSprite: SpriteText
  private _circle: THREE.Mesh
  private _isInsDisplay: boolean
  private _allMeshName: string
  constructor(
    rowNum: number,
    colNum: number,
    gridLen: number,
    textDisplayParams?: TextDisplayParamsType,
    isInsDisplay?: boolean,
    allMeshName?: string
  ) {
    super()

    // 注意这里的 ronLen 不是一行的长度, 而是所有行的长度, 及通常所说的列长度(沿 y 方向的长度)
    const rowLen = (rowNum - 1) * gridLen
    const colLen = (colNum - 1) * gridLen
    //
    this._isInsDisplay = isInsDisplay === undefined ? false : isInsDisplay
    this._allMeshName = allMeshName === undefined ? '' : allMeshName
    // 创建组
    this.group = new THREE.Group()
    this.group.name = `chessboard`
    // 创建圆形平面
    const circleRadius = Math.max(rowLen, colLen) * 0.7
    const circleGeometry = new THREE.CircleGeometry(circleRadius, 32)
    const circleMaterial = new THREE.MeshBasicMaterial({
      color: 0x00ff00,
      side: THREE.DoubleSide,
      opacity: 0.3,
      transparent: true,
    })
    this._circle = new THREE.Mesh(circleGeometry, circleMaterial)
    this.textVisible = textDisplayParams === undefined ? false : textDisplayParams.textShow
    this.group.add(this._circle)
    // 创建网格
    const lines = []
    const rowStart = -rowLen / 2
    const rowEnd = rowLen / 2
    const colStart = -colLen / 2
    const colEnd = colLen / 2
    for (let i = 0; i < rowNum; ++i) {
      const line = []
      const startX = colStart
      const endX = colEnd
      const startY = rowStart + gridLen * i
      const endY = rowStart + gridLen * i
      line.push(startX, startY, 0, endX, endY, 0)
      lines.push(line)
    }
    for (let i = 0; i < colNum; ++i) {
      const line = []
      const startX = colStart + gridLen * i
      const endX = colStart + gridLen * i
      const startY = rowStart
      const endY = rowEnd
      line.push(startX, startY, 0, endX, endY, 0)
      lines.push(line)
    }
    const meshLines = getMeshLines(lines, 0.02, 0x0000ff)
    this.group.add(meshLines)
    // 创建法向量指示器
    this.x = new THREE.ArrowHelper(
      new THREE.Vector3(1, 0, 0),
      new THREE.Vector3(0, 0, 0),
      circleRadius * 1.1,
      0xff0000
    )
    this.y = new THREE.ArrowHelper(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(0, 0, 0),
      circleRadius * 1.1,
      0x00ff00
    )
    this.z = new THREE.ArrowHelper(
      new THREE.Vector3(0, 0, 1),
      new THREE.Vector3(0, 0, 0),
      circleRadius * 1.1,
      0x0000ff
    )
    this.group.add(this.x)
    this.group.add(this.y)
    this.group.add(this.z)
    // 标出0,1的位置
    const point0 = new THREE.Mesh(
      new THREE.SphereGeometry(0.02),
      new THREE.MeshBasicMaterial({
        color: 0xff0000,
        opacity: 0.5,
        transparent: true,
      })
    )

    const point1 = new THREE.Mesh(
      new THREE.SphereGeometry(0.02),
      new THREE.MeshBasicMaterial({
        color: 0xff0000,
        opacity: 0.5,
        transparent: true,
      })
    )
    if (this._isInsDisplay) {
      point0.position.copy(new THREE.Vector3(colStart, -rowStart, 0))
      point1.position.copy(new THREE.Vector3(colStart, -rowStart + gridLen, 0))
    } else {
      point0.position.copy(new THREE.Vector3(colStart, rowStart, 0))
      point1.position.copy(new THREE.Vector3(colStart, rowStart + gridLen, 0))
    }
    this.group.add(point0)
    this.group.add(point1)
    if (this.textVisible) {
      this.textLabelSprite = new SpriteText(
        textDisplayParams?.textLabel,
        textDisplayParams?.textHeight,
        textDisplayParams?.textColor
      )
      this.textLabelSprite.position.set(
        point1.position.x - 0.2 * circleRadius,
        point1.position.y - 0.2 * circleRadius,
        point1.position.z
      )
      this.group.add(this.textLabelSprite)
    }
    this.add(this.group)
    //
    this.updateNames()
  }
  updateNames() {
    this.group.traverse((item) => {
      // if(item.type==='')
      // console.log('item', item)
      if (item.type === 'Mesh') {
        item.name = this._allMeshName
      }
    })
  }
  applyMatrix4(mat: THREE.Matrix4) {
    this.group.applyMatrix4(mat)
    // const result:number[] = []
    // const threePos = new THREE.Vector3()
    // const quaternion = new THREE.Quaternion()
    // const threeScale = new THREE.Vector3()
    // mat.decompose(threePos, quaternion, threeScale)
    // const euler = new THREE.Euler().setFromQuaternion(quaternion)
    // this.applyTf ({
    //   x: threePos.x,
    //   y: threePos.y,
    //   z: threePos.z,
    //   roll: THREE.MathUtils.radToDeg(euler.x),
    //   pitch: THREE.MathUtils.radToDeg(euler.y),
    //   yaw: THREE.MathUtils.radToDeg(euler.z),
    // })
  }

  /**
   * 根据指定的 tf 参数设置棋盘格的位置. 角度为角度制.
   * @param {TfParamType} tf tf 参数.
   * @param {number} tf.x x.
   * @param {number} tf.y y.
   * @param {number} tf.z z.
   * @param {number} tf.roll rool.
   * @param {number} tf.pitch pitch.
   * @param {number} tf.yaw yaw.
   */
  applyTf(tf: TfParamType) {
    this.group.setRotationFromEuler(
      new THREE.Euler(
        THREE.MathUtils.degToRad(tf.roll),
        THREE.MathUtils.degToRad(tf.pitch),
        THREE.MathUtils.degToRad(tf.yaw)
      )
    )
    this.group.position.copy(new THREE.Vector3(tf.x, tf.y, tf.z))
  }

  setCircleColor(val: any) {
    // @ts-expect-error
    this._circle.material.color.set(val)
  }
}
