import { AxisAlignedBoundingBox } from '@/three_controls/basic_three'
import { scene } from './scene_data'
import { getRandomColor } from '@/utils'
import { RegionBoxType } from '@/store/types/region_stat'

let boundingBoxList: Array<AxisAlignedBoundingBox | any> = [] // 存储生成的boundingBox的threejs原对象

// 为创建的矩形框设置id
let count = 0

// 区域矩形框
let regionBoxSize: RegionBoxType = {
  x: 8,
  y: 8,
  z: 8,
  lx: 8,
  ly: 8,
  lz: 8,
  // 上面六个值已经能够唯一确定一个 AABB, 下面的六个值只是为了方便进行计算
  xMin: 0,
  xMax: 0,
  yMin: 0,
  yMax: 0,
  zMin: 0,
  zMax: 0,
}

// 创建boundingBox
const genBoundBox = (aabb?: RegionBoxType) => {
  if (aabb) {
    regionBoxSize = { ...regionBoxSize, ...aabb }
  }

  const newRegion = {
    ...regionBoxSize,
    name: `Data${boundingBoxList.length + 1}`,
    id: `${count}`,
    visible: true,
    statistics: true,
    color: getRandomColor(),
    isUpdata: false,
  }
  const regionBox = new AxisAlignedBoundingBox(
    newRegion.name,
    { boxColor: newRegion.color },
    regionBoxSize
  )
  boundingBoxList.push(regionBox)
  scene.add(regionBox)
  count++
  return newRegion
}

// 从场景中删除指定的box
const delBoundingBox = (boxIndex?: number) => {
  if (boxIndex === undefined) {
    // 不存在index时,清空所有boundingBox
    boundingBoxList.forEach((item) => {
      scene.remove(item)
    })
    boundingBoxList = []
    return
  }
  scene.remove(boundingBoxList[boxIndex])
  boundingBoxList.splice(boxIndex, 1)
}

// 切换box的可见性
const togBoxVisible = (boxIndex: number, visible: boolean) => {
  if (visible) {
    scene.add(boundingBoxList[boxIndex])
  } else {
    scene.remove(boundingBoxList[boxIndex])
  }
}

// 设置box尺寸和位置
const setBoxParams = (boxIdx: number, key: string, value: number) => {
  if (!boundingBoxList[boxIdx]) return
  boundingBoxList[boxIdx].boxParams[key] = value
}
export { boundingBoxList, genBoundBox, delBoundingBox, togBoxVisible, setBoxParams }
