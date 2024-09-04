import { getLocalStorage } from '@/utils'
import { PointCloud } from '@/three_controls/basic_three/point_cloud'
import { scene, pcSelector } from '@/basic_data/scene_data'
import { usePointCloudStore } from '@/store/modules/point_cloud'

const pointCloudStore = usePointCloudStore()

interface PointInfo {
  x: number
  y: number
  z: number
  [fieldName: string]: any
}

// 场景中的点云数组
export const scenePcs: any[] = []

// 场景中每个点云的属性数组,用作统计的列头
export const scenePcFieldInfos: any = []

// 选择的点的信息
export let selectPoints: Array<PointInfo> = []

// 接收到数据,
export const setScenePcDataByProto = (protoPc: any) => {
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
  curPc.setProtoPoints(protoPc)
}

// 设置选择点的信息
export const setSelectPoints = (idx?: Set<any>) => {
  // 如果参数不存在,则为清空选择点数组
  if (!idx || !idx.size) {
    selectPoints = []
    pointCloudStore.resetSelInfo()
    pointCloudStore.updateSelectPoints = -1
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
  if (num === 0) {
    pointCloudStore.resetSelInfo()
  } else {
    const curPcFieldList = pointCloudStore.curPcFieldList
    let distance = 0
    const sum = newSelPoints.reduce((pre: any, cur: any) => {
      const propSum: any = {}
      curPcFieldList.map((prop: string) => {
        propSum[prop] = pre[prop] + cur[prop]
      })
      distance += Math.sqrt(cur.x ** 2 + cur.y ** 2 + cur.z ** 2)
      return propSum
    })
    const distance2 = (distance / num).toFixed(3)
    const averageIntensity = (sum['intensity'] / num).toFixed(3)
    pointCloudStore.average = [
      { key: 'Distance', value: distance2 },
      { key: 'Intensity', value: Number(averageIntensity) },
    ]
    const newSelInfo = []
    for (const prop in sum) {
      if (Object.prototype.hasOwnProperty.call(sum, prop)) {
        newSelInfo.push({
          prop,
          value: (sum[prop] / num).toFixed(3),
        })
      }
    }
    pointCloudStore.selPointsInfo = newSelInfo
  }
}

// 创建点云对象
const genePointCloud = (protoPc: any) => {
  const pcParams = getPcParams()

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

// 从localStorage里获取点云的默认参数
const getPcParams = () => {
  const settings = getLocalStorage('system_settings')
  if (settings === null) return {}
  const pcParams: any = {}
  if (settings.pointSize !== undefined) pcParams.pointSize = settings.pointSize
  if (!settings.colorProp) {
    pcParams.isFixColor = true
    pcParams.color = settings.color || '#f00'
  } else {
    pcParams.isFixColor = false
    pcParams.colorProp = settings.colorProp
  }
  if (settings.minColorPropVal !== undefined) pcParams.minColorPropVal = settings.minColorPropVal
  if (settings.maxColorPropVal !== undefined) pcParams.maxColorPropVal = settings.maxColorPropVal
  if (settings.tf !== undefined) pcParams.tf = settings.tf
  if (settings.autoColorRange !== undefined) pcParams.autoColorRange = settings.autoColorRange
  return pcParams
}
