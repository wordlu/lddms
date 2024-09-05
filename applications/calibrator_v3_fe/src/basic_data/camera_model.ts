import { ModelGroup } from '@/three_controls/basic_three/camera_model_group'
import { scene } from '@/basic_data/scene_data'
import { TfParamType } from '@/components/camera_cali/@types'

let modelGroupList: ModelGroup[] = []

// 创建 模型列表
export const createModelGroupList = (listName: string) => {
  const findItem = modelGroupList.find((item) => item.name === listName)
  if (!findItem) {
    const cbGroup = new ModelGroup(listName)
    modelGroupList.push(cbGroup)
    scene.add(cbGroup)
  }
}

// 在指定的模型列表中添加模型
export const addCBToCurCMGroup = (
  listName: string,
  idx: string,
  tf?: TfParamType,
  matrix?: THREE.Matrix4,
  visible?: boolean
) => {
  const findItem = modelGroupList.find((item) => item.name === listName)
  if (findItem) {
    findItem.updateModelItem(idx, tf, matrix, visible)
  } else {
    const cbGroup = new ModelGroup(listName)
    modelGroupList.push(cbGroup)
    cbGroup.updateModelItem(idx, tf, matrix, visible)
    scene.add(cbGroup)
  }
}

// 在指定棋盘格列表中删除 棋盘格
export const removeCBFromCurCMGroup = (
  method: number, // 1:删除棋盘格列表中的指定棋盘格; 2: 删除指定棋盘格中的所有棋盘格
  listName: string,
  idx?: string
) => {
  let value = false
  const findItem = modelGroupList.find((item) => item.name === listName)
  if (findItem) {
    if (method === 1 && idx !== undefined) {
      findItem.deleteModelItem(idx)
      value = true
    } else if (method === 2) {
      findItem.deleteAllItems()
      value = true
    }
  }
  return value
}

// 在指定列表中修改 模型的显示隐藏
export const setCBVisInCurCMGroup = (
  method: number, // 1:删除棋盘格列表中的指定棋盘格; 2: 删除指定棋盘格中的所有棋盘格
  listName: string,
  idx?: string,
  vis?: boolean
) => {
  let value = false
  const findItem = modelGroupList.find((item) => item.name === listName)
  if (findItem && vis !== undefined) {
    if (method === 1 && idx !== undefined) {
      findItem.setSingleItemVisible(idx, vis)
      value = true
    } else if (method === 2) {
      findItem.setAllItemsVisible(vis)
      value = true
    }
  }
  return value
}

// 删除指定模型列表
export const deleteCurCMGroup = (listName: string) => {
  const findItem = modelGroupList.find((item) => item.name === listName)
  if (findItem) {
    findItem.deleteAllItems()
    scene.remove(findItem)
    modelGroupList = modelGroupList.filter((item) => item.name !== findItem.name)
  }
}

// 移除所有棋盘格列表
export const clearCMGroupList = () => {
  modelGroupList.forEach((item) => {
    item.deleteAllItems()
    scene.remove(item)
  })
  modelGroupList = []
}

// 高亮指定列表的棋盘格
export const highLightCMToCurCBGroup = (listName: string, cbName: string) => {
  const findItem = modelGroupList.find((item) => item.name === listName)
  if (findItem) {
    findItem.highlightCMMesh(cbName)
  }
}
