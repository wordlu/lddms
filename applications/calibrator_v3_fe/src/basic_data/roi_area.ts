import { scene } from '@/basic_data/scene_data'
import { VizConfigType, RoiArea } from '@/three_controls/basic_three/roi_setting_zone'
import { Point as v2Point } from '@/utils/algo'

export interface RoiAreaParamType {
  area_name: string
  points: v2Point[]
  vizConfig: VizConfigType
}

export let roiAreaList: RoiArea[] = []

export const createRoiAreaItem: (params: RoiAreaParamType) => {
  roiId: string
  points: v2Point[]
} = (params: RoiAreaParamType) => {
  const roiId = `${roiAreaList.length}_roi_area`
  const zone = new RoiArea(roiId, params.area_name, params.points, params.vizConfig)
  roiAreaList.push(zone)
  scene.add(zone)
  return {
    roiId,
    points: zone.roiDotsPosArr,
  }
}

export const removeAllRoiArea = () => {
  const len = roiAreaList.length
  if (!len) return
  for (let i = 0; i < len; i++) {
    const item = roiAreaList[i]
    scene.remove(item)
  }
  roiAreaList = []
}

export const getIncludeRegions = () => {
  const inCludePoints = [] as any[]
  roiAreaList.forEach((item) => {
    if (item.roiIncluded) {
      // const res = item.getAllVerticesPoints()
      const res = item.getAllCoventHullResPoints()
      inCludePoints.push(res)
    }
  })
  return inCludePoints
}
export const getExcludeRegions = () => {
  const excludePoints = [] as any[]
  roiAreaList.forEach((item) => {
    if (!item.roiIncluded) {
      // const res = item.getAllVerticesPoints()
      const res = item.getAllCoventHullResPoints()
      excludePoints.push(res)
    }
  })
  return excludePoints
}
export const changeGroundProps = (
  prop: string,
  value: number | boolean | string,
  roiAreaId: string
) => {
  roiAreaList.forEach((item) => {
    if (item.roiAreaId === roiAreaId) {
      // @ts-expect-error
      item[prop] = value
    }
  })
}

export const changeAllGroundProps = (prop: string, value: number | boolean | string) => {
  roiAreaList.forEach((item) => {
    // @ts-expect-error
    item[prop] = value
  })
}

export const removeGround = (roiAreaId: string) => {
  const len = roiAreaList.length
  for (let i = 0; i < len; i++) {
    const item = roiAreaList[i]
    // scene.remove(item)
    if (item.roiAreaId === roiAreaId) {
      item.destroyedAll()
      scene.remove(item)
    }
  }
  roiAreaList = roiAreaList.filter((item) => item.roiAreaId !== roiAreaId)
}
