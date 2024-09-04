// import { gridHelper } from './scene_data'
// import { scene } from '@/basic_data/scene_data'
import { Scene, WebGLRenderer, PerspectiveCamera } from 'three'
import { radToDeg, degToRad } from 'three/src/math/MathUtils'
import OrbitControls from '@/three_controls/orbit_controls'
import Stats from 'three/examples/jsm/libs/stats.module'
import { TargetArrow } from '@/three_controls/basic_three'
import { PointCloudSelector } from '@/three_controls/point_select/point_selector'
import { debounce } from '@/utils'

import { usePcControlStore } from '@/store/modules/pc_control'
import { setSelectPoints } from './point_cloud'

const pcControlStore = usePcControlStore()

const scene: Scene = new Scene() // 创建场景

const renderer: WebGLRenderer | null = new WebGLRenderer() // 渲染器

let camera: PerspectiveCamera | null = null // 相机

let controls: any = null // 轨道控制器

let pcSelector: PointCloudSelector | null = null // 点云框选类

let targetArrow: TargetArrow | null = null // 观察点指示器

//TODO 隐藏
// 保存全局共享但非相应式的对象
let gridHelper: any = null
let centerGridHelper: any = null
let axes: any = null

// 添加状态监视,显示画面渲染时间和帧数
const stats = new (Stats as any)()
stats.domElement.style.cssText = 'position: absolute;top:0px;left:0px'

// 添加观察点指示器
targetArrow = new TargetArrow()
scene.add(targetArrow)

// 渲染动画
const animate = () => {
  requestAnimationFrame(animate)
  if (!scene || !camera) return
  renderer?.render(scene, camera)
  controls?.update()
  stats?.update()
}
animate()

// 导出共享场景对象
export { scene, renderer, camera, controls, stats, pcSelector, targetArrow }

//棋盘格隐藏箭头
export const hiddenArrow = () => {
  targetArrow && scene.remove(targetArrow)
}
export const showArrow = () => {
  targetArrow && scene.add(targetArrow)
}
//声明赋值
export const setSceneHelperData = (
  gridHelperLoad: any,
  centerGridHelperLoad: any,
  axesLoad: any
) => {
  gridHelper = gridHelperLoad
  centerGridHelper = centerGridHelperLoad
  axes = axesLoad
  const gridShow = localStorage.getItem('gridShow')
  const axisShow = localStorage.getItem('axisShow')
  if (gridShow !== '1') {
    switchSceneGrid(true)
  }
  if (axisShow !== '1') {
    switchSceneAxis(true)
  }
}
// 切换坐标轴显示: true-隐藏，false-显示
export const switchSceneAxis = (payload: boolean) => {
  localStorage.setItem('axisShow', payload ? '0' : '1')
  if (payload) {
    gridHelper.hideGridAxes()
    centerGridHelper.hideGridAxes()
    scene.remove(axes)
    targetArrow && scene.remove(targetArrow)
  } else {
    gridHelper.showGridAxes()
    centerGridHelper.showGridAxes()
    scene.add(axes)
    targetArrow && scene.add(targetArrow)
  }
}
// 切换网格显示: true-隐藏，false-显示
export const switchSceneGrid = (payload: boolean) => {
  localStorage.setItem('gridShow', payload ? '0' : '1')
  if (payload) {
    scene.remove(gridHelper)
    scene.remove(centerGridHelper)
    // targetArrow && scene.remove(targetArrow)
  } else {
    scene.add(gridHelper)
    scene.add(centerGridHelper)
    // targetArrow && scene.add(targetArrow)
  }
}
export const setCamera = (width: number, height: number) => {
  camera = new PerspectiveCamera(75, width / height, 0.1, 1000)
  camera.position.set(0, 0, 30)
  camera.lookAt(0, 0, 0)
  camera.up.set(0, 0, 1)
  // 在大多数属性发生改变之后，你将需要调用.updateProjectionMatrix来使得这些改变生效
  camera.updateProjectionMatrix()
  return camera
}

export const setControls = (camera: PerspectiveCamera) => {
  controls = new (OrbitControls as any)(camera, renderer?.domElement)
  controls.rotateSpeed = 1.0
  controls.zoomSpeed = 1.2
  controls.panSpeed = 0.8
  controls.target.set(0, 0, 0)
  controls.enabled = false
  controls.enableDamping = true
  controls.setAzimuthalAngle(-Math.PI / 2)
  controls.enabled = true

  // 发送方位角和极角更新事件
  controls.addEventListener(
    'change',
    debounce(() => {
      const polar = radToDeg(controls.getPolarAngle())
      const azimuthal = radToDeg(controls.getAzimuthalAngle())
      pcControlStore.azimuthal = azimuthal
      pcControlStore.polar = polar
      targetArrow && targetArrow.setOrigin(controls.target)
    }, 200)
  )
  return controls
}

// 设置控制器方位角和极角
export const setControlAngle = (type: string, angle: number) => {
  if (type === 'azimuthal') controls.setAzimuthalAngle(degToRad(angle))
  if (type === 'polar') controls.setPolarAngle(degToRad(angle))
}

// 设置框选辅助类
export const setSelectionHelper = (canvasBox: HTMLElement, cssText: string) => {
  if (!camera) return
  pcSelector = new PointCloudSelector(camera, renderer, canvasBox, null, cssText)
  pcSelector.setEnable(false)

  // 监听选择内容改变
  pcSelector.addListener('selectChange', () => {
    // 获得选择的点
    if (!pcSelector) return
    setSelectPoints(pcSelector.selIdx)
  })
}
