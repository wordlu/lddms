import * as THREE from 'three'
import { Chessboard, TextDisplayParamsType } from '@/three_controls/basic_three/chess_board'
import { TfParamType } from '@/components/camera_cali/@types'
import { camera, renderer } from '@/basic_data/scene_data'
import emitt from '@/utils/eventBus'

export interface IdxItemType {
  id: string
  mesh: Chessboard
}

export class ChessBoardGroup extends THREE.Object3D {
  // 射线控制器
  // 射线
  _roiRayCaster: THREE.Raycaster
  // 射线回调函数
  private _rayCasterClick: (event: MouseEvent) => void
  // 控制器鼠标点击回调函数
  private _transFormControlMouseDown: (event: THREE.Event) => void
  // 控制器鼠标移出回调函数
  private _transFormControlMouseUp: (event: THREE.Event) => void
  // group 用来收容内参棋盘格
  private _group: THREE.Group
  // 相机
  private _camera: any
  // 渲染器
  private _renderer: any

  // 存储的id集合:
  private _idxList: IdxItemType[]
  constructor(groupName: string) {
    super()
    this.name = groupName
    this._camera = camera
    this._renderer = renderer
    this._group = new THREE.Group()
    this._idxList = []
    this.add(this._group)
    this._rayCasterClick = (event: MouseEvent) => this.handleRayCasterClick(event)
    this._roiRayCaster = new THREE.Raycaster()
    this._renderer.domElement.addEventListener('click', this._rayCasterClick)
  }
  // create or update
  updateChessBoardItem(
    idx: string,
    row: number,
    col: number,
    size: number,
    tf?: TfParamType,
    matrix?: THREE.Matrix4,
    textParams?: TextDisplayParamsType,
    isInsDisplay?: boolean,
    vis?: boolean
  ) {
    const findItem = this._idxList.find((item) => item.id === idx)
    if (!findItem) {
      const newOne = new Chessboard(row, col, size, textParams, isInsDisplay, idx)
      // newOne.traverse
      this._idxList.push({
        id: idx,
        mesh: newOne,
      })
      // newOne.applyTf(tf)
      if (tf !== undefined) {
        newOne.applyTf(tf)
      } else if (matrix !== undefined) {
        newOne.applyMatrix4(matrix)
      }
      newOne.visible = vis === undefined ? true : vis
      this._group.add(newOne)
    }
    // else {
    //   this._group.remove(findItem.mesh)
    //   findItem.mesh = new Chessboard(row, col, size, textParams)
    //   // findItem.mesh.applyTf(tf)
    //   if (tf !== undefined) {
    //     findItem.mesh.applyTf(tf)
    //   } else if (matrix !== undefined) {
    //     findItem.mesh.applyMatrix4(matrix)
    //   }
    //   this._group.add(findItem.mesh)
    // }
  }
  // delete
  deleteChessBoardItem(idx: string) {
    const findItem = this._idxList.find((item) => item.id === idx)
    if (findItem) {
      this._group.remove(findItem.mesh)
      this._idxList = this._idxList.filter((item) => item.id !== idx)
    }
  }
  // delete
  deleteAllItems() {
    this._idxList.forEach((item) => {
      this._group.remove(item.mesh)
    })
    this._idxList = []
  }
  // set all visble
  setAllItemsVisible(vis: boolean) {
    this._idxList.forEach((item) => {
      item.mesh.visible = vis
    })
  }
  // set only one visible
  setSingleItemVisible(idx: string, vis: boolean) {
    this._idxList.forEach((item) => {
      if (item.id === idx) {
        item.mesh.visible = vis
      } else {
        item.mesh.visible = !vis
      }
    })
  }
  // raycaster handler
  handleRayCasterClick(event: MouseEvent) {
    event.preventDefault()
    // 设置射线射出的位置
    const rect = this._renderer.domElement.getBoundingClientRect()
    const x: number = ((event.clientX - rect.left) / rect.width) * 2 - 1
    const y: number = (-(event.clientY - rect.top) / rect.height) * 2 + 1
    this._roiRayCaster.setFromCamera(new THREE.Vector2(x, y), this._camera)
    // const meshs = this._idxList.map(item=>item.mesh)
    const intersects: THREE.Intersection<THREE.Object3D<THREE.Event>>[] =
      this._roiRayCaster.intersectObjects(this._group.children)
    const findMeshIdx =
      intersects.map((item) => item.object).find((item) => item.type === 'Mesh')?.name || ''
    // console.log('findMeshIdx', findMeshIdx)
    if (findMeshIdx && findMeshIdx.includes('intrinsic')) {
      // this.highlightCBMesh(findMeshIdx)
      emitt.emit('intrinsic_highlight', findMeshIdx)
    }
    // console.log('intersects', intersects.map(item=>item.object))
    // console.log('this._group.children', this._group.children)
    // if (intersects.length) {
    //   console.log('intersects[0]', intersects[0])
    //   //   const interMesh = intersects[0]
    //   //   const verticeName = interMesh.object.name
    // }
  }
  highlightCBMesh(idx: string) {
    this._idxList.forEach((item) => {
      if (item.id === idx) {
        item.mesh.setCircleColor(0xff6a6a)
      } else {
        item.mesh.setCircleColor(0x00ff00)
      }
    })
  }
}
