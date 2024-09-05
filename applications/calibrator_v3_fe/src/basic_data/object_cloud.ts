import { BoundingBoxList } from '@/three_controls/basic_three/bounding_list'
import { scene } from '@/basic_data/scene_data'

// 场景中的目标列表数组
export const sceneObjectListArray: any[] = []

// 场景中每个点云的属性数组,用作统计的列头
export const scenePcFieldInfos: any = []

// 接收到数据,
export const setScenePcObjDataByProto = (objectList: any) => {
  // 找到同名
  let curObjectList = sceneObjectListArray.find((item) => item.name === objectList.name)
  if (curObjectList === undefined) {
    curObjectList = new BoundingBoxList(objectList.name, [], { textHeight: 1 })
    sceneObjectListArray.push(curObjectList)
    scene.add(curObjectList)
  }
  curObjectList.boxParamsList = []
  curObjectList.boxParamsList = objectList.objects
  curObjectList.updateDisplay()
}
