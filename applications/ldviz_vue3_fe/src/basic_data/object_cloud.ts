// import { BoundingBoxList } from "@/three_controls/basic_three/bounding_list";

import { loadModels, MovingObjectList } from '@/three_controls/basic_three/moving_object'

import { scene } from '@/basic_data/scene_data'
loadModels()

// 场景中的目标列表数组
export const sceneObjectListArray: MovingObjectList[] = []

// 场景中每个点云的属性数组,用作统计的列头
export const scenePcFieldInfos: any = []

// 接收到数据,
export const setScenePcObjDataByProto = (
  objectList: any,
  curPlayIdx: number,
  playSpeed: number
) => {
  // 找到同名
  let curObjectList = sceneObjectListArray.find((item) => item.name === objectList.name)
  if (curObjectList === undefined) {
    // 新的
    curObjectList = new MovingObjectList(objectList.name, getMovingParams())
    curObjectList.initCurPlayIdx(curPlayIdx)
    curObjectList.initList(objectList.objects)
    sceneObjectListArray.push(curObjectList)
    scene.add(curObjectList)
  } else {
    curObjectList.curPlayIdx = curPlayIdx
    curObjectList.updateList(objectList.objects, playSpeed)
  }
}

export const setMovingObjectListsCurveLineVisible = (value: boolean) => {
  if (!sceneObjectListArray.length) return
  sceneObjectListArray.forEach((item) => {
    item.curveLineVisible = value
  })
}

export const setMovingObjectListsDisplayMethods = (value: any) => {
  if (!sceneObjectListArray.length) return
  sceneObjectListArray.forEach((item) => {
    item.playMethods = value
  })
}

export const setMovingObjectListsTextColor = (value: any) => {
  if (!sceneObjectListArray.length) return
  sceneObjectListArray.forEach((item) => {
    item.textColor = value
  })
}

export const setMovingObjectListsTextHeight = (value: any) => {
  if (!sceneObjectListArray.length) return
  sceneObjectListArray.forEach((item) => {
    item.textHeight = value
  })
}

export const setMovingObjectListsObjBoxOpc = (value: any) => {
  if (!sceneObjectListArray.length) return
  sceneObjectListArray.forEach((item) => {
    item.boxOpc = value
  })
}

export const setMovingObjectListsObjBoxColor = (value: any) => {
  if (!sceneObjectListArray.length) return
  sceneObjectListArray.forEach((item) => {
    item.boxColor = value
  })
}

export const setMovingObjectListsCurveLineColor = (value: any) => {
  if (!sceneObjectListArray.length) return
  sceneObjectListArray.forEach((item) => {
    item.curveLineColor = value
  })
}

export const setMovingObjectListsCurveLineWidth = (value: any) => {
  if (!sceneObjectListArray.length) return
  sceneObjectListArray.forEach((item) => {
    item.curveLineWidth = value
  })
}

export const setMovingObjectListsCurveFrame = (value: any) => {
  if (!sceneObjectListArray.length) return
  sceneObjectListArray.forEach((item) => {
    item.maxFrameLen = value
  })
}

export const setMovingObjectListsTextDisplayMethod = (value: any) => {
  if (!sceneObjectListArray.length) return
  sceneObjectListArray.forEach((item) => {
    item.textDisplayMethod = value
  })
}

function getMovingParams() {
  const _storage = JSON.parse(localStorage.getItem('movings') || '{}')
  return _storage
}
