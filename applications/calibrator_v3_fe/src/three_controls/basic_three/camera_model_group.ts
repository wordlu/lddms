import * as THREE from 'three'
import { TfParamType } from '@/components/camera_cali/@types'
import { camera, renderer } from '@/basic_data/scene_data'
import emitt from '@/utils/eventBus'
import { LittleCameraModel } from '@/three_controls/basic_three/camera_model'

export interface IdxItemType {
  id: string
  mesh: LittleCameraModel
}

export class ModelGroup extends THREE.Object3D {
  // 射线
  _roiRayCaster: THREE.Raycaster
  // 射线回调函数
  private _rayCasterClick: (event: MouseEvent) => void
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
  updateModelItem(idx: string, tf?: TfParamType, matrix?: THREE.Matrix4, vis?: boolean) {
    const findItem = this._idxList.find((item) => item.id === idx)
    if (!findItem) {
      const newOne = new LittleCameraModel(idx)
      newOne.visible = vis === undefined ? false : vis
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
      this._group.add(newOne)
    }
  }
  // delete
  deleteModelItem(idx: string) {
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
    // console.log('intersects', intersects.map(item=>item.object))
    // const findMeshIdx =
    //   intersects.map((item) => item.object).find((item) => item.type === 'Mesh')?.name || ''
    // // console.log('findMeshIdx', findMeshIdx)
    // if (this._idxList.find(item=>item.id === findMeshIdx)) {
    //   this.highlightCMMesh(findMeshIdx)
    //   emitt.emit('intrinsic_highlight', findMeshIdx)
    // }
    // console.log('intersects', intersects.map(item=>item.object))
    // console.log('this._group.children', this._group.children)
    if (intersects.length) {
      let res = intersects[0].object

      let findMeshIdx = ''
      // if(res.type)
      while (res instanceof THREE.Object3D) {
        // @ts-expect-error
        if (res?.idName !== undefined) {
          // @ts-expect-error
          findMeshIdx = res?.idName
          break
        }

        // @ts-expect-error
        res = res.parent
      }
      if (findMeshIdx) {
        // this.highlightCMMesh(findMeshIdx)
        emitt.emit('intrinsic_highlight', findMeshIdx)
      }
    }
  }

  highlightCMMesh(idx: string) {
    this._idxList.forEach((item) => {
      if (item.id === idx) {
        item.mesh.setCircleColor(0xff6a6a)
      } else {
        item.mesh.setCircleColor(0x00ff00)
      }
    })
  }
}
