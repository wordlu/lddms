import { scene } from '@/basic_data/scene_data'
import { ControlGroundArea } from '@/three_controls/basic_three/control_area_ground'
// 场景中的目标列表数组
export let areaListArray: ControlGroundArea[] = []
export const createAreaGround = (form: any) => {
  const { name: groundName, _includedEnabled, color: groundColor, pos, IDotParams } = form
  const ground = new ControlGroundArea(groundName, _includedEnabled, groundColor, pos, IDotParams)
  scene.add(ground)
  areaListArray.push(ground)
}
//
export const testUpdateA = () => {
  areaListArray[0].VerticeD_posX = 10
}

// 改变pointCloud类的属性
export const changeGroundProps = (prop: string, value: number | boolean, name: string) => {
  areaListArray.forEach((item) => {
    // console.log('item', item.name)
    if (item.name === name) {
      // @ts-expect-error
      item[prop] = value
    }
  })
}

export const getIncludeRegions = () => {
  const inCludePoints = [] as any[]
  areaListArray.forEach((item) => {
    if (item.includedEnabled) {
      const res = item.getAllVerticesPoints()
      inCludePoints.push(res)
    }
  })
  return inCludePoints
}

export const getExcludeRegions = () => {
  const excludePoints = [] as any[]
  areaListArray.forEach((item) => {
    // console.log('item', item.name)
    if (!item.includedEnabled) {
      const res = item.getAllVerticesPoints()
      excludePoints.push(res)
    }
  })
  return excludePoints
}

// 移除所有
export const removeGround = (groundName?: string) => {
  if (groundName) {
    const findItem = areaListArray.find((item) => item.name === groundName)
    if (findItem) {
      scene.remove(findItem)
      areaListArray = areaListArray.filter((item) => item.name !== groundName)
    }
  } else {
    areaListArray.forEach((item) => {
      scene.remove(item)
    })
    areaListArray = []
  }
}
