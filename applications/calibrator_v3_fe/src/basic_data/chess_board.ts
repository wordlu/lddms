import { TfParamType } from '@/components/camera_cali/@types'
import { scene } from '@/basic_data/scene_data'
import { loadModels, loadPlane, LittleCameraModel } from '@/three_controls/basic_three/camera_model'
import { ChessBoardGroup } from '@/three_controls/basic_three/intrinsic_chess_board_group'
import { TextDisplayParamsType } from '@/three_controls/basic_three/chess_board'

let cameraModel: any = false
type littleCameraModelItemType = {
  idx: string
  mesh: LittleCameraModel
}

let plane: any = false

let littleCameraModelArr: littleCameraModelItemType[] = []

let chessBoardGroupList: ChessBoardGroup[] = []

// 加载相机3d模型
export const loadSomeModel = async () => {
  const res = await loadModels()
  if (!res === false) {
    cameraModel = res.clone()
    scene.add(cameraModel)
  }
}

// 删除3d模型
export const removeLoadModel = () => {
  if (cameraModel !== false) {
    scene.remove(cameraModel)
    cameraModel = false
  }
}

// 创建相机3d模型
export const paramLoadModel = (idName: string, tf?: TfParamType, mat4?: THREE.Matrix4) => {
  const findItem = littleCameraModelArr.find((item) => item.idx === idName)
  if (findItem) {
    scene.remove(findItem.mesh)
    findItem.mesh = new LittleCameraModel(idName)
    if (tf !== undefined) {
      findItem.mesh.applyTf(tf)
    } else if (mat4 !== undefined) {
      findItem.mesh.applyMatrix4(mat4)
    }

    scene.add(findItem.mesh)
  } else {
    const item: littleCameraModelItemType = {
      idx: idName,
      mesh: new LittleCameraModel(idName),
    }
    if (tf !== undefined) {
      item.mesh.applyTf(tf)
    } else if (mat4 !== undefined) {
      item.mesh.applyMatrix4(mat4)
    }
    littleCameraModelArr.push(item)
    scene.add(item.mesh)
  }
}

// 移除所有相机模型
export const removeAllParamsLoadModel = () => {
  littleCameraModelArr.forEach((item) => {
    scene.remove(item.mesh)
  })
  littleCameraModelArr = []
}

// 移除指定相机模型
export const removeParamsLoadModel = (idName: string) => {
  const findItem = littleCameraModelArr.find((item) => item.idx === idName)
  if (findItem) {
    scene.remove(findItem.mesh)
    littleCameraModelArr = littleCameraModelArr.filter((item) => item.idx !== findItem.idx)
  }
}

// 创建长宽高为x,y,z且位于(0,0,0)的棋盘格物体
export const createParamsPlane = (x: number, y: number, z: number) => {
  if (plane === false) {
    plane = loadPlane(x, y, z)
    scene.add(plane)
  }
}

// 移除位于(0,0,0)的棋盘格物体
export const removeParamsPlane = () => {
  if (plane !== false) {
    scene.remove(plane)
    plane = false
  }
}

// 创建 棋盘格列表
export const createChessBoardGroupList = (listName: string) => {
  const findItem = chessBoardGroupList.find((item) => item.name === listName)
  if (!findItem) {
    const cbGroup = new ChessBoardGroup(listName)
    chessBoardGroupList.push(cbGroup)
    scene.add(cbGroup)
  }
}

// 在指定棋盘格列表中添加 棋盘格
export const addCBToCurCBGroup = (
  listName: string,
  idx: string,
  row: number,
  col: number,
  size: number,
  tf?: TfParamType,
  matrix?: THREE.Matrix4,
  textParams?: TextDisplayParamsType,
  isInsDisplay?: boolean,
  vis?: boolean
) => {
  const findItem = chessBoardGroupList.find((item) => item.name === listName)
  if (findItem) {
    findItem.updateChessBoardItem(idx, row, col, size, tf, matrix, textParams, isInsDisplay, vis)
    // return true
  } else {
    const cbGroup = new ChessBoardGroup(listName)
    chessBoardGroupList.push(cbGroup)
    cbGroup.updateChessBoardItem(idx, row, col, size, tf, matrix, textParams, isInsDisplay, vis)
    scene.add(cbGroup)
  }
  // return false
}

// 在指定棋盘格列表中删除 棋盘格
export const removeCBFromCurCBGroup = (
  method: number, // 1:删除棋盘格列表中的指定棋盘格; 2: 删除指定棋盘格中的所有棋盘格
  listName: string,
  idx?: string
) => {
  let value = false
  const findItem = chessBoardGroupList.find((item) => item.name === listName)
  if (findItem) {
    if (method === 1 && idx !== undefined) {
      findItem.deleteChessBoardItem(idx)
      value = true
    } else if (method === 2) {
      findItem.deleteAllItems()
      value = true
    }
  }
  return value
}

// 在指定棋盘格列表中修改 棋盘格的显示隐藏
export const setCBVisInCurCBGroup = (
  method: number, // 1:删除棋盘格列表中的指定棋盘格; 2: 删除指定棋盘格中的所有棋盘格
  listName: string,
  idx?: string,
  vis?: boolean
) => {
  let value = false
  const findItem = chessBoardGroupList.find((item) => item.name === listName)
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

// 删除指定棋盘格列表
export const deleteCurCBGroup = (listName: string) => {
  const findItem = chessBoardGroupList.find((item) => item.name === listName)
  if (findItem) {
    findItem.deleteAllItems()
    scene.remove(findItem)
    chessBoardGroupList = chessBoardGroupList.filter((item) => item.name !== findItem.name)
  }
}

// 移除所有棋盘格列表
export const clearCBGroupList = () => {
  chessBoardGroupList.forEach((item) => {
    item.deleteAllItems()
    scene.remove(item)
  })
  chessBoardGroupList = []
}

// 高亮指定列表的棋盘格
export const highLightCBToCurCBGroup = (listName: string, cbName: string) => {
  const findItem = chessBoardGroupList.find((item) => item.name === listName)
  if (findItem) {
    findItem.highlightCBMesh(cbName)
  }
}
