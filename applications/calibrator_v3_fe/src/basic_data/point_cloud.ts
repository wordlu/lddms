// import { Result } from TfParamType'./../utils/http/axios'
import { getLocalStorage } from '@/utils'
import { PointCloud } from '@/three_controls/basic_three/point_cloud'
import { store } from '@/store'
import { scene, pcSelector, camera } from '@/basic_data/scene_data'
import { usePointCloudStore } from '@/store/modules/point_cloud'
import { Chessboard, TextDisplayParamsType } from '@/three_controls/basic_three/chess_board'
// import { GridParamType } from '@/store/types/cameraInParam_control'
import { TfParamType } from '@/components/camera_cali/@types'

const pointCloudStore = usePointCloudStore(store)

interface PointInfo {
  x: number
  y: number
  z: number
  [fieldName: string]: any
}

// 场景中的点云数组
export let scenePcs: any[] = []
interface ChessBoardArrItemType {
  name: string
  chessItem: Chessboard
}
//
export let chessBoardArr: ChessBoardArrItemType[] = []

// 场景中每个点云的属性数组,用作统计的列头
export const scenePcFieldInfos: any = []

// 选择的点的信息
export let selectPoints: Array<PointInfo> = []
/**
 * new_表格中的删除功能
 * @param name
 */
export const removeScenePcData = (name: string) => {
  const curPointIdx = scenePcs.findIndex((item) => item.name === name)
  // scenePcs[curPointIdx].visible = false;
  if (curPointIdx !== -1) {
    scenePcs[curPointIdx].getDestroyed()
    scene.remove(scenePcs[curPointIdx])
    scenePcs.splice(curPointIdx, 1)
    scenePcs.map((item) => pcSelector?.setPc(item))
    pointCloudStore.curPointIdx = scenePcs.length - 1
  }
}
/**
 * new_删除已选择/未选择
 * @param curPcName 当前操作的图像
 * @param delNoSel 是否删除未选中点云,默认删除选择
 * @param hiddenFlag 是否有隐藏数据（用于隐藏显示功能缓存的原始数据）
 * @returns
 */
export const delPointsAction = (curPcName: string, delNoSel = false, hiddenFlag?: boolean) => {
  if (curPcName === '') {
    return
  }

  const selIdx = pcSelector.selIdx
  const curPointIdx = scenePcs.findIndex((item) => item.name === curPcName)
  const oldPoints = scenePcs[curPointIdx].points
  const newPoints = []
  for (let i = 0; i < oldPoints.length; ++i) {
    if ((!delNoSel && !selIdx.has(i)) || (delNoSel && selIdx.has(i))) {
      newPoints.push(oldPoints[i])
    }
  }
  scenePcs[curPointIdx].setPointCloudObj(newPoints)
  pcSelector?.clearSelection()
}
/**
 * new_删除已选择/未选择
 * @param pointIds 框选的数据/未框选的数据
 * @param curPcName 当前操作的图像
 * @param hiddenFlag 是否有隐藏数据（用于隐藏显示功能缓存的原始数据）
 * @returns
 */
export const AlignDelPointsAction = (
  pointIds: Set<any>,
  curPcName: string,
  hiddenFlag?: boolean
) => {
  if (curPcName === '') {
    return
  }
  const curPointIdx = scenePcs.findIndex((item) => item.name === curPcName)
  const oldPointsData = scenePcs[curPointIdx]
  const newPoints = JSON.parse(JSON.stringify(oldPointsData._rawProto))
  newPoints.data = []
  newPoints.tf = oldPointsData.tf
  if (hiddenFlag) {
    newPoints._userData = oldPointsData.getUserData()
  }
  const oldArray = scenePcs[curPointIdx]._threePc.geometry.attributes.position
  const result: any = []
  for (let index = 0; index < oldArray.count; index++) {
    const x = oldArray.getX(index)
    const y = oldArray.getY(index)
    const z = oldArray.getZ(index)
    result.push({ x, y, z, i: 0 })
  }
  pointIds.forEach((item: number) => {
    result.splice(item, 1)
  })
  newPoints.data = result
  scene.remove(scenePcs[curPointIdx])
  scenePcs.splice(curPointIdx, 1)
  setScenePcDataByProto(newPoints)
  return newPoints.data
}
//选择的信息给画地面点
export const getSelectData = (pointIds: Set<any>, curPcName: string): any => {
  if (curPcName === '') {
    return
  }
  const curPointIdx = scenePcs.findIndex((item) => item.name === curPcName)
  const oldPointsData = scenePcs[curPointIdx]
  const newPoints = JSON.parse(JSON.stringify(oldPointsData._rawProto))
  newPoints.data = []
  const oldArray = scenePcs[curPointIdx]._threePc.geometry.attributes.position
  const result: any = []
  for (let index = 0; index < oldArray.count; index++) {
    const x = oldArray.getX(index)
    const y = oldArray.getY(index)
    const z = oldArray.getZ(index)
    result.push([x, y, z])
  }
  pointIds.forEach((item: number) => {
    newPoints.data.push(result[item])
  })
  return newPoints.data
}

export const checkDataEmpty = (param: any) => {
  return param === null || param === undefined || Object.is(param, NaN)
}

export const getCsvPosArr = (curPcName: string) => {
  if (curPcName === '') {
    return
  }
  const curPointIdx = scenePcs.findIndex((item) => item.name === curPcName)
  if (curPointIdx === -1) return
  const oldArray = scenePcs[curPointIdx]._threePc.geometry.attributes.position
  const result: any = []
  for (let index = 0; index < oldArray.count; index++) {
    const x = oldArray.getX(index)
    const y = oldArray.getY(index)
    const z = oldArray.getZ(index)
    if (!checkDataEmpty(x) && !checkDataEmpty(y) && !checkDataEmpty(z)) {
      result.push([x, y, z])
    }
  }
  return result
}

/**
 * 设置地面点  目标检测 边显示隐藏
 * @param pointIds [[x,y,z]]
 * @param curPcName 当前图像名字
 * @param flag 切换隐藏展示 false隐藏 true展示
 * @returns
 */
export const groundSideHind = (
  pointData: Set<any>,
  curPcName: string,
  flag: boolean,
  pointIds: Set<any>
): any => {
  if (curPcName === '') {
    return
  }
  const curPointIdx = scenePcs.findIndex((item) => item.name === curPcName)
  const oldPointsData = scenePcs[curPointIdx]
  const newPoints = JSON.parse(JSON.stringify(oldPointsData._rawProto))
  newPoints.data = []
  newPoints.tf = oldPointsData.tf
  const oldArray = scenePcs[curPointIdx]._threePc.geometry.attributes.position
  const result2: any = []
  if (oldPointsData.getUserData.length === 0) {
    newPoints._userData = oldPointsData.getUserData()
  }
  for (let index = 0; index < oldArray.count; index++) {
    const x = oldArray.getX(index)
    const y = oldArray.getY(index)
    const z = oldArray.getZ(index)
    result2.push({ x, y, z, i: 0 })
  }
  if (flag) {
    const handle = [...pointData]
    Array.from(pointIds).forEach((item, index: number) => {
      result2[item] = {
        x: handle[index][0],
        y: handle[index][1],
        z: handle[index][2],
        i: 0,
      }
    })
    newPoints.data = result2
  } else {
    pointIds.forEach((item: any) => {
      result2[item] = { x: 0, y: 0, z: 0, i: 0 }
    })
    newPoints.data = result2
  }
  scene.remove(scenePcs[curPointIdx])
  scenePcs.splice(curPointIdx, 1)
  setScenePcDataByProto(newPoints)
}
/**
 * new_可见性---显示
 * @param curPcName
 * @returns 利用暂存的原始数据直接重新渲染
 */
export const ShowHiddenAction = (curPcName: string) => {
  if (curPcName === '') {
    return
  }
  const curPointIdx = scenePcs.findIndex((item) => item.name === curPcName)
  const protoPc = { ...scenePcs[curPointIdx]._rawProto }
  protoPc.data = scenePcs[curPointIdx].getUserData()
  protoPc.tf = scenePcs[curPointIdx].tf
  if (curPointIdx) {
    scene.remove(scenePcs[curPointIdx])
    scenePcs.splice(curPointIdx, 1)
  }
  setScenePcDataByProto(protoPc)
}
/**
 * new_数据源选择，
 * 要求：只存在一个场景可框选
 * @param name
 */
export const changeScenePc = (name: string) => {
  let curPointIdx = 0
  scenePcs.forEach((item, index) => {
    if (item.name == name) {
      curPointIdx = index
      item.visible = true
      pcSelector?.setPc(item)
    } else {
      item.visible = false
    }
  })
  pointCloudStore.curPointIdx = curPointIdx
}

// 判断是否有指定的点云
export const hasPc = (name: string) => {
  return scenePcs.findIndex((i) => i.name === name) > -1 ? true : false
}
export const changeScenePcSelected = (name: string) => {
  let curPointIdx = 0
  scenePcs.forEach((item, index) => {
    if (item.name == name) {
      curPointIdx = index
      pcSelector?.setPc(item)
    }
  })
  pointCloudStore.curPointIdx = curPointIdx
}

export const changeSomeScenePcS = (names: string[], status: boolean) => {
  scenePcs.forEach((item) => {
    if (names.includes(item.name)) {
      item.visible = status
    }
  })
}

export const switchData = (name: string) => {
  scenePcs.forEach((item) => {
    if (item.name !== name) {
      item.visible = true
      scene.add(item)
    }
  })
  const curPointIdx = scenePcs.length - 1
  pcSelector?.setPc(scenePcs[curPointIdx])
}
// 接收到数据,
export const setScenePcDataByProto = (protoPc: any, colorPolicy?: string) => {
  // 找到场景中和当前显示点云同名的点云
  const curPointIdx = scenePcs.findIndex((item) => item.name === protoPc.name)
  let curPc
  if (curPointIdx < 0) {
    // 没找到说明是新的点云类型, 创建点云
    curPc = genePointCloud(protoPc)
    pointCloudStore.curPointIdx = scenePcs.length - 1
  } else {
    pointCloudStore.curPointIdx = curPointIdx
    curPc = scenePcs[curPointIdx]
  }
  curPc.setProtoPoints(protoPc, colorPolicy)
}
// 设置选择点的信息
export const setSelectPoints = (idx?: Set<any>) => {
  // 如果参数不存在,则为清空选择点数组
  if (!idx || !idx.size) {
    selectPoints = []
    pointCloudStore.updateSelectPoints = -1
    // 清空其他表格信息
    pointCloudStore.resetSelInfo()
    return
  }
  // 设置选择的点数组
  const curPc = pointCloudStore.curPointCloud
  const newSelPoints = curPc.getPointsByIds(idx)
  selectPoints = newSelPoints
  // 更新table数据
  pointCloudStore.updateSelectPoints++

  // 更新选择的点的信息
  const selAabb = pcSelector?.getSelectedAabb()
  if (selAabb) {
    const selAabbInfo = [
      {
        key: 'center',
        value: `(${selAabb.x.toFixed(3)},${selAabb.y.toFixed(3)},${selAabb.z.toFixed(3)})`,
      },
      {
        key: 'length',
        value: `(${selAabb.lx.toFixed(3)},${selAabb.ly.toFixed(3)},${selAabb.lz.toFixed(3)})`,
      },
      {
        key: 'minVal',
        value: `(${selAabb.xMin.toFixed(3)},${selAabb.yMin.toFixed(3)},${selAabb.zMin.toFixed(3)})`,
      },
      {
        key: 'maxVal',
        value: `(${selAabb.xMax.toFixed(3)},${selAabb.yMax.toFixed(3)},${selAabb.zMax.toFixed(3)})`,
      },
    ]
    pointCloudStore.selAabbInfo = selAabbInfo
  }
  const num = newSelPoints.length
  const numInt = BigInt(num)
  if (num === 0) {
    pointCloudStore.resetSelInfo()
  } else {
    const curPcFieldList = pointCloudStore.curPcFieldList
    const sum = newSelPoints.reduce((pre: any, cur: any) => {
      const propSum: any = {}
      curPcFieldList.map((prop: string) => {
        propSum[prop] = pre[prop] + cur[prop]
      })
      return propSum
    })
    const newSelInfo = []
    for (const prop in sum) {
      if (Object.prototype.hasOwnProperty.call(sum, prop)) {
        let res
        const temp = sum[prop]
        if (typeof temp === 'bigint') {
          res = String(temp / numInt)
        } else {
          res = (sum[prop] / num).toFixed(3)
        }
        newSelInfo.push({
          prop,
          value: res,
        })
      }
    }
    pointCloudStore.selPointsInfo = newSelInfo
  }
}

// 创建点云对象
const genePointCloud = (protoPc: any) => {
  const pcParams = getPcParams(protoPc)
  const curPc = new PointCloud(protoPc.name, pcParams)
  // 监听fieldsInfo更新事件
  curPc.addListener('pcFieldsInfoUpdated', (fields: any) => {
    scenePcFieldInfos.push({
      name: protoPc.name,
      fieldList: getFieldsInfo(fields.fieldsInfo),
    })
  })
  // 点云添加到点云数组&场景中,并设置点云选择器
  scenePcs.push(curPc)
  scene.add(curPc)
  pcSelector?.setPc(curPc)
  return curPc
}

// 获取点云对象的属性
const getFieldsInfo = (fields: any) => {
  const fieldList: string[] = []
  for (const key in fields) {
    if (Object.prototype.hasOwnProperty.call(fields, key)) {
      fieldList.push(key)
    }
  }
  return fieldList
}

/**
 * 用作接受数据创建图像方法---整理参数
 * @param params
 * @returns
 */
const getPcParams = (params: any) => {
  const propsArr = params?.propsArr === undefined ? ['x', 'y', 'z', 'intensity'] : params.propsArr
  if (params === null) return {}
  const pcParams: any = {}
  if (params.tf !== undefined) pcParams.tf = params.tf
  if (params.minColorPropVal !== undefined) pcParams.minColorPropVal = params.minColorPropVal
  if (params.maxColorPropVal !== undefined) pcParams.maxColorPropVal = params.maxColorPropVal
  if (params.autoColorRange !== undefined) pcParams.autoColorRange = params.autoColorRange

  const settings = getLocalStorage('display_settings') || {}
  if (params.pointSize !== undefined) {
    pcParams.pointSize = params.pointSize
  } else if (settings.pointSize !== undefined) {
    pcParams.pointSize = settings.pointSize
  }

  if (!propsArr.includes(params.colorProp)) {
    pcParams.isFixColor = true
    pcParams.color = params.color || '#f00'
  } else {
    pcParams.isFixColor = false
    pcParams.color = params.color
    pcParams.colorProp = params.colorProp
  }
  return pcParams
}

export const removeAllPc = () => {
  scenePcs.forEach((item, index) => {
    scenePcs[index]?.getDestroyed()
    scene.remove(item)
  })
  setSelectPoints()
  pcSelector?.clearSelection()
  pointCloudStore.curPointIdx = -1
  scenePcs = []
}

export const setCameraUp = (x: number, y: number, z: number) => {
  if (camera === null) return
  camera.up.set(x, y, z)
  camera.updateProjectionMatrix()
}

export const setCameraPos = (x: number, y: number, z: number) => {
  if (camera === null) return
  camera.position.set(x, y, z)
  camera.updateProjectionMatrix()
}

export const setCameraView = (x: number, y: number, z: number) => {
  if (camera === null) return
  camera.lookAt(x, y, z)
  camera.updateProjectionMatrix()
}

export const setAllPcDataNotVisible = () => {
  scenePcs.forEach((item) => {
    item.visible = false
  })
  setSelectPoints()
  pcSelector?.clearSelection()
  pointCloudStore.curPointIdx = -1
}

export const setAllPlaneDataNotVisible = () => {
  chessBoardArr.forEach((item) => {
    item.chessItem.visible = false
  })
}
//

export function createChessBoardObject(
  curPcName: string,
  gridParam: any,
  tfParam?: TfParamType,
  matrix4?: THREE.Matrix4,
  TextDisplayParams?: TextDisplayParamsType,
  isInsDisplay?: boolean
) {
  const curPointIdx = chessBoardArr.findIndex((item) => item.name === curPcName)
  if (curPointIdx === -1) {
    const chessBoardOrg = new Chessboard(
      gridParam.rowNum,
      gridParam.colNum,
      gridParam.gridLength / 100,
      TextDisplayParams,
      isInsDisplay
    )
    // chessBoardOrg.applyTf(tfParam)
    if (tfParam !== undefined) {
      chessBoardOrg.applyTf(tfParam)
    } else if (matrix4 !== undefined) {
      console.log('2233?')
      chessBoardOrg.applyMatrix4(matrix4)
    }
    scene.add(chessBoardOrg)
    chessBoardArr.push({
      name: curPcName,
      chessItem: chessBoardOrg,
    })
  }
}

export function updateChessBoardTfParam(curPcName: string, tfParam: TfParamType) {
  chessBoardArr.forEach((item) => {
    if (item.name === curPcName) {
      item.chessItem.applyTf(tfParam)
    }
  })
}

export function setCurChessBoardVisible(curPcName: string, visible: boolean) {
  chessBoardArr.forEach((item) => {
    if (item.name === curPcName) {
      item.chessItem.visible = visible
    }
  })
}
export function showCurChessBoardVisible(curPcName: string, visible: boolean) {
  chessBoardArr.forEach((item) => {
    if (item.name === curPcName) {
      item.chessItem.visible = visible
    } else {
      item.chessItem.visible = !visible
    }
  })
}

export function removeAllChessBoard() {
  chessBoardArr.forEach((child) => {
    scene.remove(child.chessItem)
  })
  chessBoardArr = []
}

export function deleteCurChessBoard(curPcName: string) {
  const curPointIdx = chessBoardArr.findIndex((item) => item.name === curPcName)
  if (curPointIdx !== -1) {
    scene.remove(chessBoardArr[curPointIdx].chessItem)
    chessBoardArr.splice(curPointIdx, 1)
  }
}

export function getCurPcProtoData(curPcName: string) {
  if (curPcName === '') {
    return
  }
  const curPointIdx = scenePcs.findIndex((item) => item.name === curPcName)
  if (curPointIdx < 0) return
  return scenePcs[curPointIdx]._rawProto.data
}

// 改变点云相关属性的处理事件
export function changePcProp(key: string, value: any) {
  switch (key) {
    case 'pointSize':
      scenePcs.forEach((item) => {
        item[key] = value
      })
      break
    default:
      console.log(key, value)
  }
}
