import { Object3D, GridHelper, Group, Color, Float32BufferAttribute } from 'three'
import SpriteText from 'three-spritetext'

/**
 * x-y 平面网格.
 */
export default class MyGrid extends Object3D {
  size: number
  gridSize: number
  cellSize: number
  gridHelper: GridHelper
  grid: Group
  gridText: Group
  color1: any
  color2: any
  divisions: number
  /**
   * 生成 x-y 平面网格.
   * @param gridSize 网格总长宽.
   * @param cellSize 单个网格长宽.
   */
  constructor(gridSize = 1000, cellSize = 50) {
    super()
    this.size = gridSize
    this.gridSize = gridSize
    this.cellSize = cellSize
    this.color1 = 0xff0000
    this.color2 = 0x550000
    this.divisions = gridSize / cellSize
    // 添加网格
    const size = gridSize
    const divisions = gridSize / cellSize
    this.gridHelper = new GridHelper(size, divisions, this.color1, 0x550000)
    this.gridHelper.rotation.x = Math.PI / 2

    this.grid = new Group()
    this.grid.name = 'myGrid'
    this.grid.add(this.gridHelper)
    this.gridText = new Group()
    for (let i = -gridSize / 2; i <= gridSize / 2; i += cellSize) {
      let xLabel = null
      if (i === cellSize) {
        // xLabel = new SpriteText('x', 1.5, '#f00')
        xLabel = gridSize === 50 ? new SpriteText(i, 1) : new SpriteText('x', 1.5, '#f00')
      } else {
        xLabel = new SpriteText(i.toString(), 1)
      }
      xLabel.position.set(i, -1, 0)
      this.gridText.add(xLabel)
    }
    for (let i = -gridSize / 2; i <= gridSize / 2; i += cellSize) {
      if (i === 0) {
        continue
      }
      let yLabel = null
      if (i === cellSize) {
        // yLabel = new SpriteText('y', 1.5, '#0f0')
        yLabel = gridSize === 50 ? new SpriteText(i, 1) : new SpriteText('y', 1.5, '#0f0')
      } else {
        yLabel = new SpriteText(i.toString(), 1)
      }
      yLabel.position.set(-1, i, 0)
      this.gridText.add(yLabel)
    }
    this.grid.add(this.gridText)
    this.add(this.grid)
  }

  // 展示棋盘格的刻度和中心线
  showGridAxes() {
    this.grid.add(this.gridText)
    this.__updateCenterColor__(this.color1)
  }

  // 隐藏棋盘格的刻度和中心线
  hideGridAxes() {
    this.grid.remove(this.gridText)
    this.__updateCenterColor__(this.color2)
  }

  // 显示或隐藏棋盘格的中心线: 原理是改变棋盘格中心线的颜色
  __updateCenterColor__(color: any) {
    const color1 = new Color(color)
    const color2 = new Color(this.color2)
    const center = this.divisions / 2
    const step = this.size / this.divisions
    const halfSize = this.size / 2
    const colors = []

    for (let i = 0, j = 0, k = -halfSize; i <= this.divisions; i++, k += step) {
      const color = i === center ? color1 : color2
      color.toArray(colors, j)
      j += 3
      color.toArray(colors, j)
      j += 3
      color.toArray(colors, j)
      j += 3
      color.toArray(colors, j)
      j += 3
    }
    this.gridHelper.geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
    this.gridHelper.geometry.needsUpdate = true
  }
}
