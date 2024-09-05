import {
  Scene,
  WebGLRenderer,
  PerspectiveCamera,
  Vector3,
  Matrix4,
  PlaneGeometry,
  SphereGeometry,
  Mesh,
  Group,
  Quaternion,
  MeshBasicMaterial,
  DoubleSide,
  Color,
} from 'three'
// import { Axes, MyGrid } from '@/three_controls/basic_three'
import { Axes, MyGrid, TargetArrow } from 'basic-three'
import SelectionHelper from '@/three_controls/point_select/selection_helper'
import PolygonHelper from '@/three_controls/polygonHelper'
import { radToDeg, degToRad } from 'three/src/math/MathUtils'
import OrbitControls from '@/three_controls/orbit_controls'
import Stats from 'three/examples/jsm/libs/stats.module'
import { PCDLoader } from 'three/examples/jsm/loaders/PCDLoader'
import { PointCloudSelector } from '@/three_controls/point_select/point_selector'
import { debounce } from '@/utils'
import { setSelectPoints } from './point_cloud'
import { usePcControlStore } from '@/store/modules/pc_control'

import type { UploadFile } from 'element-plus'

// 保存全局共享但非相应式的对象
const scene: Scene = new Scene() // 创建场景
scene.background = new Color('rgb(5,24,38)')

// 添加坐标轴
const sysAxes = new Axes(50)
scene.add(sysAxes)

const renderer: WebGLRenderer | null = new WebGLRenderer() // 渲染器

let camera: PerspectiveCamera | null = null // 相机

let controls: any = null // 轨道控制器

let pcSelector: PointCloudSelector | null = null // 点云框选类

let selectorHelper: SelectionHelper | null = null // 点云选择辅助类

const pcdLoader = new PCDLoader() // pcdLoader

let sysGridHelper: MyGrid | null = null // 网格

let polygonHelper: any = null // 鼠标绘制多边形辅助工具

// 添加状态监视,显示画面渲染时间和帧数
const stats = new (Stats as any)()
stats.domElement.style.cssText = 'position: absolute;top:0px;left:0px'

//new_ 构造用来显示的地面
let groundPlane: any = null
//new_ 边面
let targetGroupSide: any = null
//new_ 上传目标
let uploadTarget: Array<any> = []
// 添加观察点指示器
const targetArrow = new TargetArrow()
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
export { scene, renderer, camera, controls, stats, pcSelector, polygonHelper }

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

  // let range = 1
  // 发送方位角和极角更新事件
  controls.addEventListener(
    'change',
    debounce(() => {
      const pcControlStore = usePcControlStore()
      const polar = radToDeg(controls.getPolarAngle())
      const azimuthal = radToDeg(controls.getAzimuthalAngle())
      pcControlStore.azimuthal = azimuthal
      pcControlStore.polar = polar
      targetArrow.setOrigin(controls.target)
    }, 200)
  )
  return controls
}

// 设置控制器方位角和极角
export const setControlAngle = (type: string, angle: number) => {
  if (type === 'azimuthal') controls.setAzimuthalAngle(degToRad(angle))
  if (type === 'polar') controls.setPolarAngle(degToRad(angle))
}

// 添加网格和字体
export const setSceneGrid = (params: any) => {
  sysGridHelper = new MyGrid(params)
  scene.add(sysGridHelper)
  if (!params.xyzAxisVible) {
    sysAxes.visible = false
  }
}

// 设置框选辅助类
export const setSelectionHelper = (canvasBox: HTMLElement) => {
  if (!camera) return
  pcSelector = new PointCloudSelector(camera, canvasBox, null)
  pcSelector.setEnable(false)

  // 监听选择内容改变
  pcSelector.addListener('selectChange', () => {
    // 获得选择的点
    if (!pcSelector) return
    setSelectPoints(pcSelector.selIdx)
  })
}

export const setPolygonHelper = (canvasBox: HTMLElement) => {
  polygonHelper = new PolygonHelper(canvasBox, camera, renderer?.domElement)
  scene.add(polygonHelper)
  polygonHelper.setEnable(false)
}

export const setDivSelectionHelper = () => {
  // selectorHelper = null
  const selectCss =
    'border: 1px solid #55aaff; background-color: rgba(75, 160, 255, 0.3); position: fixed;'
  selectorHelper = new SelectionHelper(renderer, selectCss, false)
}
setDivSelectionHelper()

export const getSelectedPointAve = () => {
  const res: any = pcSelector?.selIdxPoint()
  if (!res) return 0
  const avePointInfo = {
    totalLen: 0,
    x: 0,
    y: 0,
    z: 0,
  }
  if (Array.isArray(res)) {
    if (!res.length) {
      return avePointInfo
    } else {
      let xAve = 0
      let yAve = 0
      let zAve = 0
      const len = res.length
      res.forEach((item) => {
        xAve = item.x + xAve
        yAve = item.y + yAve
        zAve = item.z + zAve
      })
      avePointInfo.totalLen = len
      avePointInfo.x = xAve / len
      avePointInfo.y = yAve / len
      avePointInfo.z = zAve / len
      return avePointInfo
    }
  } else {
    return avePointInfo
  }
}

export const setDivSelectionHelperAbled = (abled: boolean) => {
  if (selectorHelper !== null) {
    selectorHelper.updateEnabeld(abled)
  }
}

export const pcdLoadFunc = (file: UploadFile) => {
  if (!file || !file.raw) return
  const filePath = URL.createObjectURL(file.raw)
  return new Promise((resolve) => {
    pcdLoader.load(
      filePath,
      (pc) => {
        const pointsNum = pc.geometry.attributes.position.count
        const pointInfoArr = [] as any[]
        for (let i = 0; i < pointsNum; i++) {
          const tempV3 = new Vector3()
          // @ts-expect-error
          tempV3.fromBufferAttribute(pc.geometry.attributes.position, i)
          pointInfoArr.push({ x: tempV3.x, y: tempV3.y, z: tempV3.z })
        }
        resolve({
          status: 200,
          points: pointInfoArr,
        })
      },
      () => {
        console.log('progress')
      },
      () => {
        resolve({
          status: 400,
        })
      }
    )
  })
}

//棋盘格隐藏箭头
export const hiddenArrow = () => {
  scene.remove(targetArrow)
}
export const showArrow = () => {
  scene.add(targetArrow)
}

// new_设置拟合后地平面参数
export const setFittedGround = (newVal: any) => {
  const caliMat4 = newVal.matrix4
  // 构建原始地面
  const groundQuat = newVal.quaternion.clone().invert()
  const centroid = new Vector3(newVal.xyzMean[0], newVal.xyzMean[1], newVal.xyzMean[2])
  const groundMatrix = new Matrix4().compose(centroid, groundQuat, new Vector3(1, 1, 1))
  const geometry = new PlaneGeometry(
    newVal.xyzMax[0] - newVal.xyzMin[0] + 2,
    newVal.xyzMax[1] - newVal.xyzMin[1] + 2,
    32
  )
  const material = new MeshBasicMaterial({
    color: 0xff0000,
    side: DoubleSide,
    opacity: 0.5,
    transparent: true,
  })
  const gp = new Mesh(geometry, material)
  gp.applyMatrix4(groundMatrix)
  gp.name = 'originGround'
  // 构造用来显示的地面
  removePlane(true)
  groundPlane = gp.clone()
  groundPlane.name = 'ground'
  groundPlane.applyMatrix4(caliMat4)
  scene.add(groundPlane)
}
/**
 * new_隐藏切换地面
 * @param flag true移除 false 删除
 */
export const removePlane = (flag: boolean) => {
  if (groundPlane == null) return
  if (flag) {
    scene.remove(groundPlane)
  } else {
    scene.add(groundPlane)
  }
}

/**
 * new_隐藏切换地面
 * @param flag true显示 false 隐藏
 */
export const togglePlaneVisible = (flag: boolean) => {
  if (groundPlane == null) return
  groundPlane.visible = flag
}

/**
 * new_清除地面点
 */
export const clearPlane = () => {
  if (groundPlane !== null) {
    scene.remove(groundPlane)
    groundPlane = null
  }
}
/**
 * 根据平面的点法式参数和其他参数构造一个可以显示的平面.
 * @param {THREE.Vector3} centroid 平面中心点.
 * @param {THREE.Vector3} norm 平面法向量.
 * @param {Number} xLen x 方向长度(未经过仿射变换前).
 * @param {Number} yLen y 方向长度(未经过仿射变换前).
 * @param {THREE.MeshBasicMaterialParameters} meshParam Mesh 参数.
 *
 * @returns {THREE.Mesh} 构造的可显示平面
 */
const createPlane = (centroid: any, norm: any, xLen: any, yLen: any, meshParam: any): any => {
  const geometry = new PlaneGeometry(xLen, yLen, 32)
  const material = new MeshBasicMaterial(meshParam)
  const plane = new Mesh(geometry, material)
  const matrix4 = new Matrix4().compose(
    centroid,
    new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), norm.normalize()),
    new Vector3(1, 1, 1)
  )
  plane.applyMatrix4(matrix4)
  return plane
}
// 设置拟合后的物体参数
export const setSceneFittedTarget = (newVal: any) => {
  const fittedTarget = newVal
  const caliMat4 = fittedTarget.matrix4
  // 构造原始目标1
  // 第一个平面
  const side11 = newVal.side11
  const side11Plane = createPlane(
    new Vector3(...side11.xyzMean),
    new Vector3(side11.param[0], side11.param[1], side11.param[2]).normalize(),
    side11.xyzMax[0] - side11.xyzMin[0] + 1,
    side11.xyzMax[1] - side11.xyzMin[1] + 1,
    {
      color: 0x00ff00,
      side: DoubleSide,
      opacity: 0.5,
      transparent: true,
    }
  )
  // 第二个平面
  const side12 = newVal.side12
  const side12Plane = createPlane(
    new Vector3(...side12.xyzMean),
    new Vector3(side12.param[0], side12.param[1], side12.param[2]).normalize(),
    side12.xyzMax[0] - side12.xyzMin[0] + 1,
    side12.xyzMax[1] - side12.xyzMin[1] + 1,
    {
      color: 0x00ff00,
      side: DoubleSide,
      opacity: 0.5,
      transparent: true,
    }
  )
  // 三个平面交点
  const sphere = new Mesh(
    new SphereGeometry(0.15),
    new MeshBasicMaterial({
      color: 0x0000ff,
      opacity: 0.5,
      transparent: true,
    })
  )
  sphere.position.copy(newVal.crossPoint1)
  // 构造原始目标2
  // 第一个平面
  const side21 = newVal.side21
  const side21Plane = createPlane(
    new Vector3(...side21.xyzMean),
    new Vector3(side21.param[0], side21.param[1], side21.param[2]).normalize(),
    side21.xyzMax[0] - side21.xyzMin[0] + 1,
    side21.xyzMax[1] - side21.xyzMin[1] + 1,
    {
      color: 0x00ff00,
      side: DoubleSide,
      opacity: 0.5,
      transparent: true,
    }
  )
  // 第二个平面
  const side22 = newVal.side22
  const side22Plane = createPlane(
    new Vector3(...side22.xyzMean),
    new Vector3(side22.param[0], side22.param[1], side22.param[2]).normalize(),
    side22.xyzMax[0] - side22.xyzMin[0] + 1,
    side22.xyzMax[1] - side22.xyzMin[1] + 1,
    {
      color: 0x00ff00,
      side: DoubleSide,
      opacity: 0.5,
      transparent: true,
    }
  )
  // 三个平面交点
  const sphere2 = new Mesh(
    new SphereGeometry(0.15),
    new MeshBasicMaterial({
      color: 0x0000ff,
      opacity: 0.5,
      transparent: true,
    })
  )
  sphere2.position.copy(newVal.crossPoint2)

  const targetGroup = new Group()
  targetGroup.name = 'targetGroup'
  targetGroup.add(side11Plane)
  targetGroup.add(side12Plane)
  targetGroup.add(sphere)
  targetGroup.add(side21Plane)
  targetGroup.add(side22Plane)
  targetGroup.add(sphere2)
  // 添加到场景中
  targetGroup.applyMatrix4(caliMat4)
  scene.remove(targetGroupSide)
  targetGroupSide = targetGroup
  scene.add(targetGroup)
}
// 重置物体参数
export const resetTarget = () => {
  scene.remove(targetGroupSide)
  targetGroupSide = null
}
/**
 * 配准---设置地面点
 * @param payload 接口请求回来的数据{centroid, norm, xLen, yLen}
 */
export const setSceneGround = (payload: any) => {
  if (groundPlane !== null) {
    // 如果之前有地面, 则先删除
    scene.remove(groundPlane)
  }
  groundPlane = createPlane(
    new Vector3(...payload.centroid),
    new Vector3(...payload.norm),
    payload.xLen,
    payload.yLen,
    {
      color: 0xff0000,
      side: DoubleSide,
      opacity: 0.5,
      transparent: true,
    }
  )
  scene.add(groundPlane)
}
/**
 * 配准 添加场景中的 target
 * @param payload [{centroid, norm},{centroid, norm}]
 */
export const addSceneTarget = (payload: Array<any>) => {
  const defaultXLen = 3
  const defaultYlen = 3
  // 第一个平面
  const side1 = createPlane(
    new Vector3(...payload[0].centroid),
    new Vector3(...payload[0].norm),
    defaultXLen,
    defaultYlen,
    {
      color: 0x00ff00,
      side: DoubleSide,
      opacity: 0.5,
      transparent: true,
    }
  )
  const side2 = createPlane(
    new Vector3(...payload[1].centroid),
    new Vector3(...payload[1].norm),
    defaultXLen,
    defaultYlen,
    {
      color: 0x00ff00,
      side: DoubleSide,
      opacity: 0.5,
      transparent: true,
    }
  )
  scene.add(side1)
  scene.add(side2)
  //方便删除时找位置
  uploadTarget.push([side1, side2])
}
/**
 * 配准-删除目标
 * @param index 有参数说明删除的是单个，没有参数删除全部
 */

export const removeTarget = (index?: number) => {
  if (index !== undefined) {
    scene.remove(uploadTarget[index][0])
    scene.remove(uploadTarget[index][1])
    uploadTarget.splice(index, 1)
  } else {
    uploadTarget.map((item) => {
      scene.remove(item[0])
      scene.remove(item[1])
    })
    uploadTarget = []
  }
}

export const setTargetVisible = (index: number, vis: boolean) => {
  if (vis) {
    scene.add(uploadTarget[index][0])
    scene.add(uploadTarget[index][1])
  } else {
    scene.remove(uploadTarget[index][0])
    scene.remove(uploadTarget[index][1])
  }
}

export const setXYZLabelAndGridVisible = (val: number[] | number) => {
  if (typeof val === 'number') {
    let arr: number[] = []
    if (val === 1) {
      arr = [1, 1, 0]
    } else if (val === 2) {
      arr = [0, 1, 1]
    } else if (val === 3) {
      arr = [1, 0, 1]
    }
    sysGridHelper.xyzLabelAndGridVisible = arr
  } else {
    sysGridHelper.xyzLabelAndGridVisible = val
  }
}

// 改变场景相关的可视化参数
export function changeSceneProp(key: string, val: any) {
  switch (key) {
    case 'axisFontSize':
      sysGridHelper.axisFontSize = val
      break
    case 'cellSize':
      sysGridHelper.cellSize = val
      break
    case 'gridSize':
      sysGridHelper.gridSize = val
      break
    case 'axisFontVisible':
      sysGridHelper.fontVisible = val
      break
    case 'gridVisible':
      sysGridHelper.gridVisible = val
      break
    case 'xyzAxisVible':
      sysAxes.visible = val
      break
    case 'xyzGridLableMethods':
      setXYZLabelAndGridVisible(val)
      break
    case 'indicatorSize':
      targetArrow.updateScale(val, val, val)
      break
    default:
      console.log(key, val)
  }
}

/**
 * 相机内参页面: 进入/离开页面设置场景视角
 * index: mound-进入页面; unmount-离开页面
 */
export function setCameraView(index: string) {
  if (index === 'mount') {
    setXYZLabelAndGridVisible(3)
    sysGridHelper.gridSize = 5
    sysGridHelper.cellSize = 0.5
    sysGridHelper.axisFontSize = 0.1
  } else {
    setXYZLabelAndGridVisible(1)
    sysGridHelper.gridSize = 500
    sysGridHelper.cellSize = 5
    sysGridHelper.axisFontSize = 1
  }
}
